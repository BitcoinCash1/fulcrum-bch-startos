import { FileHelper, z } from '@start9labs/start-sdk'
import { availableParallelism } from 'node:os'
import { sdk } from '../sdk'
import { electrumPort } from '../utils'

/**
 * Unset performance keys are omitted so Fulcrum applies its own defaults. So
 * are values it refuses, because one of them stops it at every start.
 */
const iniNumber = (accepted: (n: number) => boolean) =>
  z
    .union([z.string().trim().min(1).transform(Number), z.number()])
    .pipe(z.number().refine(accepted))
    .optional()
    .catch(undefined)

const intBetween = (min: number, max: number) => (n: number) =>
  Number.isInteger(n) && n >= min && n <= max

export const TIMEOUT_MAX = 600
export const CLIENTS_MAX = 1024
export const OPEN_FILES_MAX = 2 ** 31 - 1
/** Fulcrum refuses more threads than the CPU has, which a backup from a larger server can carry. */
export const workerThreadsMax = () => availableParallelism()

export const shape = z.looseObject({
  // Written by `main` on every run, from the chain the selected node reports.
  datadir: z.string().catch('/data/mainnet'),
  bitcoind: z.string().optional().catch(undefined),
  // `:::` not `[::]:`: the ini writer quotes a leading `[`, and Fulcrum splits the port at the last colon.
  tcp: z
    .tuple([
      z.literal(`0.0.0.0:${electrumPort}`),
      z.literal(`:::${electrumPort}`),
    ])
    .catch([`0.0.0.0:${electrumPort}`, `:::${electrumPort}`]),
  peering: z.literal(false).catch(false),
  announce: z.literal(false).catch(false),
  bitcoind_timeout: iniNumber((n) => n >= 5 && n <= TIMEOUT_MAX),
  bitcoind_clients: iniNumber(intBetween(1, CLIENTS_MAX)),
  worker_threads: iniNumber((n) => intBetween(0, workerThreadsMax())(n)),
  db_mem: iniNumber((n) => n >= 50),
  // Zero and below mean no limit.
  db_max_open_files: iniNumber(
    (n) =>
      intBetween(-OPEN_FILES_MAX, 0)(n) || intBetween(20, OPEN_FILES_MAX)(n),
  ),
  banner: z.literal('/data/banner.txt').catch('/data/banner.txt'),
  // Written by versions up to 2.1.1:16, when BCHD was dialed over its native
  // TLS RPC. A file model preserves keys it was never told about, so this has
  // to be named to be dropped: whatever is on disk parses to undefined and the
  // next write omits it.
  bitcoind_tls: z.undefined().optional().catch(undefined),
  // Written by versions up to 2.1.1:22; Fulcrum now takes its RPC login from
  // the environment, and a value here would override it.
  rpcuser: z.undefined().optional().catch(undefined),
  rpcpassword: z.undefined().optional().catch(undefined),
})

export const fulcrumConf = FileHelper.ini(
  {
    base: sdk.volumes.main,
    subpath: 'fulcrum.conf',
  },
  shape,
  { bracketedArray: false },
)
