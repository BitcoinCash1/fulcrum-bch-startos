import { StringDecoder } from 'string_decoder'
import { FileHelper, T, utils, z } from '@start9labs/start-sdk'
import { createHash } from 'node:crypto'
import { createConnection } from 'node:net'
import {
  rpcPlaintextHostId as bchdRpcHostId,
  rpcPlaintextPort as bchdRpcPort,
} from 'bitcoin-cash-daemon-startos/startos/utils'
import { networkPorts as bchnNetworkPorts } from 'bitcoin-cash-node-startos/startos/utils'
import {
  networkPorts as knuthNetworkPorts,
  rpcInterfaceId as knuthRpcHostId,
} from 'knuth-bch-startos/startos/utils'
import {
  rpcHostId as floweeRpcHostId,
  rpcPort as floweeRpcPort,
} from 'flowee-startos/startos/utils'
import { sdk } from './sdk'

export const electrumPort = 50001
export const electrumHostId = 'main'
export const electrumInterfaceId = 'electrum'

export const NODE_IDS = ['bitcoincashd', 'bchd', 'flowee', 'knuth-bch'] as const
export type NodeId = (typeof NODE_IDS)[number]

/** Where the selected node's `public` volume is mounted, read-only, in this package's own container. */
const nodePublicMountpoint = '/mnt/node-public'

const nodeRpcJson = FileHelper.json(
  `${nodePublicMountpoint}/rpc/rpc.json`,
  z.looseObject({
    network: z.string().optional().catch(undefined),
    rpcUser: z.string().optional().catch(undefined),
    rpcPassword: z.string().optional().catch(undefined),
  }),
)

/**
 * The chain the selected node is on and, on BCHN, BCHD and Knuth, its RPC login, as
 * the node publishes them on its `public` volume — or `null` while it is not
 * installed, predates `public`, or has not written them yet. Every read is
 * `.const()`, so `main` re-runs the moment any of that changes.
 */
export const readNodeRpc = async (effects: T.Effects, node: NodeId) => {
  const publishes = await sdk
    .getServiceManifest(effects, node, (m) => !!m?.volumes.includes('public'))
    .const()
  if (!publishes) return null
  const mountPublic = () =>
    sdk.mount(effects, {
      location: nodePublicMountpoint,
      // The node packages publish this volume but don't export its id.
      target: {
        packageId: node,
        volumeId: 'public',
        subpath: null,
        readonly: true,
        idmap: [],
      },
    })
  try {
    await mountPublic()
  } catch {
    // Subscribe before retrying, so a volume that appears in between still re-runs `main`.
    await utils.Watchable.combine(
      effects,
      [sdk.getStatus(effects, { packageId: node })],
      ([status]) =>
        status ? { desired: status.desired, started: status.started } : null,
    ).const()
    try {
      await mountPublic()
    } catch {
      return null
    }
  }
  const rpc = await nodeRpcJson
    .read(({ network, rpcUser, rpcPassword }) => ({
      network,
      rpcUser,
      rpcPassword,
    }))
    .const(effects)
  return rpc?.network ? { ...rpc, network: rpc.network } : null
}

/**
 * The chains a node can report. A Fulcrum database belongs to exactly one of
 * them — it refuses to open one built for another — so each gets its own
 * directory under the volume and switching chains never discards an index.
 */
export const NETWORKS = [
  'mainnet',
  'testnet3',
  'testnet4',
  'scalenet',
  'chipnet',
  'regtest',
] as const
export type Network = (typeof NETWORKS)[number]

/** Flowee spells testnet3 `testnet`; every other chain name agrees across the nodes. */
export const nodeNetwork = (reported: string): Network | null => {
  const name = reported === 'testnet' ? 'testnet3' : reported
  return NETWORKS.includes(name as Network) ? (name as Network) : null
}

/** Fulcrum's `datadir` for a chain, as seen inside the primary subcontainer. */
export const networkDir = (network: Network) => `/data/${network}`

/**
 * Which binding each node publishes the JSON-RPC Fulcrum dials on, and — where
 * the port moves with the chain — how to derive it.
 *
 * BCHN and Knuth remap RPC per chain, so their port is only knowable once the
 * node's own chain is known. BCHD's plaintext stunnel proxy and Flowee's RPC are both
 * pinned to one port on every chain. BCHD is dialed through that proxy rather
 * than its native TLS RPC so no certificate has to be trusted here.
 */
const RPC_BINDINGS: Record<
  NodeId,
  { hostId: string; port: (network: Network) => number; ssl?: boolean }
> = {
  bitcoincashd: {
    // Unlike BCHD and Flowee, the BCHN package does not export its host ids —
    // `interfaces.ts` there names this group with the same literal.
    hostId: 'rpc',
    port: (network) => bchnNetworkPorts[network].rpc,
    ssl: false,
  },
  bchd: { hostId: bchdRpcHostId, port: () => bchdRpcPort },
  flowee: { hostId: floweeRpcHostId, port: () => floweeRpcPort, ssl: false },
  // Knuth remaps RPC per chain like BCHN; its host group is named `rpc` too.
  'knuth-bch': {
    hostId: knuthRpcHostId,
    port: (network) => knuthNetworkPorts[network].rpc,
    ssl: false,
  },
}

/**
 * The selected node's JSON-RPC bridge address (`startos.internal:<assigned port>`).
 * `null` while the node is absent — `main` then omits Fulcrum's `bitcoind`
 * line rather than pointing it at an address that cannot answer, and the
 * `.const()` heals the moment the node appears.
 */
export const nodeRpcBridge = (
  effects: T.Effects,
  node: NodeId,
  network: Network,
) => {
  const { hostId, port, ssl } = RPC_BINDINGS[node]
  return sdk.host
    .getBridgeAddress(effects, {
      packageId: node,
      hostId,
      internalPort: port(network),
      ssl,
    })
    .const()
}

const readIndexedTipHash = async (signal: AbortSignal) => {
  const socket = createConnection({
    host: '127.0.0.1',
    port: electrumPort,
    signal,
  })
  try {
    socket.setEncoding('utf8')
    socket.write(
      '{"jsonrpc":"2.0","id":1,"method":"blockchain.headers.get_tip","params":[]}\n',
    )
    let response = ''
    for await (const chunk of socket) {
      response += String(chunk)
      if (response.length > 4096) return null
      const newline = response.indexOf('\n')
      if (newline === -1) continue
      const reply = JSON.parse(response.slice(0, newline)) as {
        result?: { hex?: unknown }
      } | null
      const header = reply?.result?.hex
      if (typeof header !== 'string' || !/^[0-9a-f]{160}$/i.test(header)) {
        return null
      }
      const digest = createHash('sha256').update(header, 'hex').digest()
      // Bitcoin Cash RPC represents block hashes in reverse byte order.
      return createHash('sha256')
        .update(digest)
        .digest()
        .reverse()
        .toString('hex')
    }
    return null
  } finally {
    socket.destroy()
  }
}

export const indexMatchesNodeTip = async (
  bitcoind: string,
  { RPCUSER, RPCPASSWORD }: { RPCUSER: string; RPCPASSWORD: string },
  abort: AbortSignal,
) => {
  const signal = AbortSignal.any([abort, AbortSignal.timeout(5000)])
  try {
    const indexedTip = await readIndexedTipHash(signal)
    if (indexedTip === null) return false
    const response = await fetch(`http://${bitcoind}`, {
      method: 'POST',
      redirect: 'error',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Basic ${Buffer.from(`${RPCUSER}:${RPCPASSWORD}`).toString('base64')}`,
      },
      body: JSON.stringify({
        jsonrpc: '1.0',
        id: 'fulcrum-sync',
        method: 'getblockchaininfo',
        params: [],
      }),
      signal,
    })
    const reply = (await response.json()) as {
      result?: { bestblockhash?: string }
    } | null
    return response.ok && reply?.result?.bestblockhash === indexedTip
  } catch {
    return false
  }
}

const ANSI_SGR = /\x1b\[[0-9;]*m/g
const MAX_PARTIAL_LINE = 64 * 1024

// A pipe chunk can end mid-line or mid-codepoint, so matches run on whole lines; make one per spawn.
export function stdoutLines(onLine: (line: string) => void) {
  const decoder = new StringDecoder('utf8')
  let partial = ''
  return (chunk: Buffer | string) => {
    process.stdout.write(chunk)
    const text = typeof chunk === 'string' ? chunk : decoder.write(chunk)
    const lines = (partial + text).split('\n')
    partial = lines.pop() ?? ''
    if (partial.length > MAX_PARTIAL_LINE) partial = ''
    for (const line of lines)
      onLine(line.replace(/\r$/, '').replace(ANSI_SGR, ''))
  }
}
