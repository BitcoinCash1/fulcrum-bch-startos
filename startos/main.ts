import {
  fulcrumConf,
  indexedDbMem,
  readPerformanceSettings,
} from './fileModels/fulcrum.conf'
import { storeJson } from './fileModels/store.json'
import { i18n } from './i18n'
import { sdk } from './sdk'
import {
  electrumPort,
  indexMatchesNodeTip,
  networkDir,
  nodeNetwork,
  nodeRpcBridge,
  readNodeRpc,
  stdoutLines,
} from './utils'

export const main = sdk.setupMain(async ({ effects }) => {
  console.info(i18n('Starting Fulcrum BCH'))

  // A `.const()` read, so choosing a different node backend re-runs main by
  // itself — the Select Node Backend action only has to write the store. Mapped
  // to what main uses, so its own `indexed` write doesn't restart Fulcrum.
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
  const settings = await readPerformanceSettings.const(effects)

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
  const datadir = networkDir(network)
  let bitcoind: string | null
  try {
    bitcoind = await nodeRpcBridge(effects, node, network)
    if (!bitcoind) {
      console.warn(
        i18n(
          'The selected node is not reachable yet. Fulcrum will connect once it is installed and running.',
        ),
      )
    }

    await primarySub.exec(['mkdir', '-p', datadir])
  } catch (e) {
    await primarySub.destroy()
    throw e
  }

  const nodeStatus = sdk.getStatus(effects, { packageId: node })
  let lastSyncLog: string | null = null
  let indexed =
    (await storeJson.read((s) => s.indexed[network]).once()) ?? false
  const automaticDbMem = settings?.db_mem === undefined

  return sdk.Daemons.of(effects)
    .addDaemon('primary', {
      subcontainer: primarySub,
      exec: {
        // The SDK calls fn on every respawn, so a restarted Fulcrum reports no stale sync line.
        fn: async () => {
          lastSyncLog = null
          await fulcrumConf.merge(effects, {
            datadir,
            // An absent node is left absent rather than pointed at an address that
            // cannot answer; the bridge read heals when it returns.
            bitcoind: bitcoind ?? undefined,
          })
          const dbMemArgs =
            automaticDbMem && indexed ? ['--db_mem', String(indexedDbMem)] : []
          return {
            command: [
              'Fulcrum',
              '--ts-format',
              'none',
              ...dbMemArgs,
              '/data/fulcrum.conf',
            ],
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
        fn: async (signal) => {
          const fulcrumReady = await sdk.healthCheck.checkPortListening(
            effects,
            electrumPort,
            {
              successMessage: i18n('Fulcrum is synced'),
              errorMessage: '',
            },
          )

          if (fulcrumReady.result !== 'success') {
            return {
              result: 'loading',
              message: lastSyncLog || i18n('Unknown status'),
            } as const
          }

          const nodeSync = (await nodeStatus.once())?.health['sync-progress']
          if (nodeSync?.result !== 'success') {
            return {
              result: 'loading',
              message: i18n(
                'Waiting for the node to report that it is synced.',
              ),
            } as const
          }
          if (indexed) return fulcrumReady

          // Fulcrum can open its port before BCHD finishes initial sync.
          if (
            bitcoind &&
            (await indexMatchesNodeTip(bitcoind, credentials, signal))
          ) {
            return fulcrumReady
          }

          return {
            result: 'loading',
            message: i18n('Waiting for Fulcrum to catch up with the node.'),
          } as const
        },
      },
      requires: [],
    })
    .addOneshot('synced-true', {
      subcontainer: null,
      exec: {
        fn: async () => {
          if (!indexed) {
            await sdk.notification.create(effects, {
              level: 'success',
              title: i18n('Sync Complete'),
              message: automaticDbMem
                ? i18n(
                    'Fulcrum has finished building its address index. It is restarting once to apply a lower database memory setting, after which the Electrum server is ready.',
                  )
                : i18n(
                    'Fulcrum has finished building its address index. The Electrum server is ready.',
                  ),
            })
            await storeJson.merge(effects, { indexed: { [network]: true } })
            // Keep the in-memory guard in sync so a sync-progress dip and
            // recovery within this run doesn't re-fire the notification.
            indexed = true
            if (automaticDbMem) await sdk.restart(effects)
          }
          return null
        },
      },
      requires: ['sync-progress'],
    })
})
