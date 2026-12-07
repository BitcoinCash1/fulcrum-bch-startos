import { T } from '@start9labs/start-sdk'
import { autoconfig as bchdAutoconfig } from 'bitcoin-cash-daemon-startos/startos/actions/config/autoconfig'
import { autoconfig as bchnAutoconfig } from 'bitcoin-cash-node-startos/startos/actions/config/autoconfig'
import { autoconfig as knuthAutoconfig } from 'knuth-bch-startos/startos/actions/config/autoconfig'
import { storeJson } from './fileModels/store.json'
import { i18n } from './i18n'
import {
  bchdDescription,
  bitcoincashdDescription,
  floweeDescription,
  knuthDescription,
} from './manifest/i18n'
import { sdk } from './sdk'
import { NodeId } from './utils'

const selected = async (effects: T.Effects, node: NodeId) =>
  ((await storeJson.read((s) => s.nodePackageId).const(effects)) ??
    'bitcoincashd') === node

const confirmed = async (effects: T.Effects) =>
  !!(await storeJson.read((s) => s.nodeConfirmed).const(effects))

// Only the binding Fulcrum dials has to be up: gating on the node's
// `sync-progress` would keep Fulcrum unstartable for the days a fresh chain
// takes to sync, while Fulcrum itself indexes to whatever height it has.
const bitcoincashd = sdk.Dependency.optional('bitcoincashd', {
  description: bitcoincashdDescription,
  metadata: {
    title: 'Bitcoin Cash Node',
    icon: 'https://raw.githubusercontent.com/Start9-Community/bitcoin-cash-node-startos/master/icon.png',
  },
  versionRange: '>=29.0.0:17',
  kind: 'running',
  healthChecks: ['primary'],
  enabled: async ({ effects }) => selected(effects, 'bitcoincashd'),
}).withInit(async (effects) => {
  if (!(await confirmed(effects))) return
  // ZeroMQ is upstream's recommendation rather than a requirement, so it is
  // set when the user runs the task but does not keep the task raised.
  // BCHN writes `prune` only when it is above 0, so an unpruned node never
  // reports it and `prune: 0` could never match: the task came back on every
  // init and kept Fulcrum from starting. BCHN also turns txindex off whenever
  // it prunes, so `txindex: true` alone proves an unpruned node.
  await sdk.action.createTask(
    effects,
    'bitcoincashd',
    bchnAutoconfig,
    'critical',
    {
      input: {
        kind: 'partial',
        accept: [{ txindex: true }],
        set: { prune: 0, txindex: true, zmqEnabled: true },
      },
      when: { condition: 'input-not-matches', once: false },
      reason: i18n(
        'Fulcrum indexes every transaction on the chain, which needs an unpruned node and the full transaction index',
      ),
    },
  )
})

const bchd = sdk.Dependency.optional('bchd', {
  description: bchdDescription,
  metadata: {
    title: 'Bitcoin Cash Daemon',
    icon: 'https://raw.githubusercontent.com/Start9-Community/bitcoin-cash-daemon-startos/master/icon.png',
  },
  versionRange: '>=0.22.2:8',
  kind: 'running',
  // BCHD is dialed through its plaintext proxy, not its native TLS RPC.
  healthChecks: ['rpc-plaintext'],
  enabled: async ({ effects }) => selected(effects, 'bchd'),
}).withInit(async (effects) => {
  if (!(await confirmed(effects))) return
  await sdk.action.createTask(effects, 'bchd', bchdAutoconfig, 'critical', {
    input: {
      kind: 'partial',
      accept: [{ prune: 0, txindex: true }],
      set: { prune: 0, txindex: true },
    },
    when: { condition: 'input-not-matches', once: false },
    reason: i18n(
      'Fulcrum indexes every transaction on the chain, which needs an unpruned node and the full transaction index',
    ),
  })
})

// Flowee's credential task is raised by Select Node Backend instead: Flowee
// keeps only a hash and reports no current input, so `input-not-matches` here
// would re-raise it on every init.
const flowee = sdk.Dependency.optional('flowee', {
  description: floweeDescription,
  metadata: {
    title: 'Flowee the Hub',
    icon: 'https://raw.githubusercontent.com/Start9-Community/flowee-the-hub-startos/master/icon.png',
  },
  versionRange: '>=2026.5.2:19',
  kind: 'running',
  healthChecks: ['primary'],
  enabled: async ({ effects }) => selected(effects, 'flowee'),
})

const knuth = sdk.Dependency.optional('knuth-bch', {
  description: knuthDescription,
  metadata: {
    title: 'Knuth',
    icon: 'https://raw.githubusercontent.com/Start9-Community/knuth-bch-startos/master/icon.svg',
  },
  versionRange: '>=1.10.0:1',
  kind: 'running',
  healthChecks: ['primary'],
  enabled: async ({ effects }) => selected(effects, 'knuth-bch'),
}).withInit(async (effects) => {
  if (!(await confirmed(effects))) return
  // Knuth serves JSON-RPC only when it is enabled, and only the full database
  // mode keeps the transaction data Fulcrum indexes.
  await sdk.action.createTask(
    effects,
    'knuth-bch',
    knuthAutoconfig,
    'critical',
    {
      input: {
        kind: 'partial',
        accept: [{ databaseMode: 'full', rpcEnabled: true }],
        set: { databaseMode: 'full', rpcEnabled: true },
      },
      when: { condition: 'input-not-matches', once: false },
      reason: i18n(
        'Fulcrum reads the chain from Knuth over JSON-RPC, which needs JSON-RPC enabled and the full database mode',
      ),
    },
  )
})

export const dependencies = sdk.Dependencies.of()
  .addDependency(bitcoincashd)
  .addDependency(bchd)
  .addDependency(flowee)
  .addDependency(knuth)
