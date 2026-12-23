import { fulcrumConf } from './fileModels/fulcrum.conf'
import { storeJson } from './fileModels/store.json'
import { i18n } from './i18n'
import { sdk } from './sdk'
import {
  electrumPort,
  networkDir,
  nodeNetwork,
  nodeRpcBridge,
  nodeStillSyncing,
  readNodeRpc,
  stdoutLines,
} from './utils'

export const main = sdk.setupMain(async ({ effects }) => {
  console.info(i18n('Starting Fulcrum BCH'))

  // A `.const()` read, so choosing a different node backend re-runs main by
  // itself — the Select Node Backend action only has to write the store. Mapped
  // to what main uses, so its own `syncNotified` write doesn't restart Fulcrum.
  const store = await storeJson
    .read(({ nodePackageId, floweeRpcUser, floweeRpcPassword }) => ({
      nodePackageId,
      floweeRpcUser,
      floweeRpcPassword,
    }))
    .const(effects)
  const node = store?.nodePackageId ?? 'bitcoincashd'

  // Fulcrum reads these at its start only, so a saved change re-runs main. The
  // keys main writes itself are left out.
  await fulcrumConf
    .read((conf) => ({
      bitcoind_timeout: conf.bitcoind_timeout,
      bitcoind_clients: conf.bitcoind_clients,
      worker_threads: conf.worker_threads,
      db_mem: conf.db_mem,
      db_max_open_files: conf.db_max_open_files,
    }))
    .const(effects)

  // Fulcrum stays down with this check failing; the `.const()` reads behind it
  // re-run main once the node can be dialed.
  const nodeUnusable = (message: string) =>
    sdk.Daemons.of(effects).addHealthCheck('node', {
      ready: {
        display: i18n('Node'),
        gracePeriod: 0,
        trigger: sdk.trigger.onceTrigger,
        fn: async () => ({ result: 'failure', message }) as const,
      },
      requires: [],
    })

  const nodeRpc = await readNodeRpc(effects, node)
  if (!nodeRpc) {
    return nodeUnusable(
      i18n(
        'The ${node} node is not installed, or is too old to share its network and RPC login. Install or update it, then start it.',
        { node },
      ),
    )
  }
  const reported = nodeRpc.network
  const network = nodeNetwork(reported)
  if (!network) {
    // A chain Fulcrum cannot index, such as a test network only the node knows.
    // Throwing here would have StartOS retry main every few seconds for as long
    // as the node stays there.
    const message = i18n(
      'The selected node reports an unrecognized chain: ${chain}.',
      { chain: reported },
    )
    console.warn(message)
    return nodeUnusable(message)
  }

  const primarySub = await sdk.SubContainer.of(
    effects,
    { imageId: 'main' },
    sdk.Mounts.of().mountVolume({
      volume: sdk.volumes.main,
      subpath: null,
      mountpoint: '/data',
      readonly: false,
    }),
    'primary-sub',
  )

  // Flowee keeps only a hash of each RPC password, so the credential it is
  // dialed with is the one this package minted and registered on it.
  // Fulcrum reads these from its environment, which keeps them out of `fulcrum.conf` and the backup.
  const credentials =
    node === 'flowee'
      ? {
          RPCUSER: store?.floweeRpcUser ?? '',
          RPCPASSWORD: store?.floweeRpcPassword ?? '',
        }
      : {
          RPCUSER: nodeRpc.rpcUser ?? node,
          RPCPASSWORD: nodeRpc.rpcPassword ?? '',
        }

  // Daemons only takes primarySub over once main returns. A failed main is
  // retried and the subcontainer of the failed attempt is not torn down for
  // us, so each retry would leave one more behind until memory runs out.
  try {
    const bitcoind = await nodeRpcBridge(effects, node, network)
    if (!bitcoind) {
      console.warn(
        i18n(
          'The selected node is not reachable yet. Fulcrum will connect once it is installed and running.',
        ),
      )
    }

    const datadir = networkDir(network)
    await primarySub.exec(['mkdir', '-p', datadir])

    await fulcrumConf.merge(effects, {
      datadir,
      // An absent node is left absent rather than pointed at an address that
      // cannot answer; the bridge read heals when it returns.
      bitcoind: bitcoind ?? undefined,
    })
  } catch (e) {
    await primarySub.destroy()
    throw e
  }

  let lastSyncLog: string | null = null
  let syncNotified =
    (await storeJson.read((s) => s.syncNotified).once()) ?? false

  return sdk.Daemons.of(effects)
    .addDaemon('primary', {
      subcontainer: primarySub,
      exec: {
        // The SDK calls fn on every respawn, so a restarted Fulcrum reports no stale sync line.
        fn: async () => {
          lastSyncLog = null
          return {
            command: ['Fulcrum', '--ts-format', 'none', '/data/fulcrum.conf'],
            env: credentials,
            onStdout: stdoutLines((line) => {
              if (line.startsWith('<Controller>')) {
                lastSyncLog = line.slice('<Controller>'.length).trim()
              }
            }),
            // Until start-sdk 4.1.0, onStdout alone pipes stderr too, and unread it fills and blocks Fulcrum.
            onStderr: (chunk: Buffer | string) => process.stderr.write(chunk),
          }
        },
      },
      ready: {
        display: i18n('Electrum'),
        fn: async () => {
          const result = await sdk.healthCheck.checkPortListening(
            effects,
            electrumPort,
            {
              successMessage: i18n(
                'The Electrum interface is ready on ${chain}',
                { chain: network },
              ),
              errorMessage: i18n('The Electrum interface is not ready'),
            },
          )

          if (result.result === 'success') return result

          if (lastSyncLog) {
            return {
              result: 'loading',
              message: i18n('Electrum interface not ready while syncing...'),
            } as const
          }

          return result
        },
      },
      requires: [],
    })
    .addHealthCheck('sync-progress', {
      ready: {
        display: i18n('Sync Progress'),
        fn: async () => {
          const fulcrumReady = await sdk.healthCheck.checkPortListening(
            effects,
            electrumPort,
            {
              successMessage: i18n('Fulcrum is synced'),
              errorMessage: '',
            },
          )

          if (fulcrumReady.result === 'success') {
            if (await nodeStillSyncing()) {
              return {
                result: 'loading',
                message: i18n(
                  'Fulcrum has indexed every block the node has, but the node is still syncing.',
                ),
              } as const
            }
            return fulcrumReady
          }

          if (!lastSyncLog) {
            return {
              result: 'loading',
              message: i18n('Unknown status'),
            } as const
          }

          return { result: 'loading', message: lastSyncLog } as const
        },
      },
      requires: [],
    })
    .addOneshot('synced-true', {
      subcontainer: null,
      exec: {
        fn: async () => {
          if (!syncNotified) {
            await sdk.notification.create(effects, {
              level: 'success',
              title: i18n('Sync Complete'),
              message: i18n(
                'Fulcrum has finished building its address index. The Electrum server is ready.',
              ),
            })
            await storeJson.merge(effects, { syncNotified: true })
            // Keep the in-memory guard in sync so a sync-progress dip and
            // recovery within this run doesn't re-fire the notification.
            syncNotified = true
          }
          return null
        },
      },
      requires: ['sync-progress'],
    })
})
