import { FileHelper, utils, z } from '@start9labs/start-sdk'
import { availableParallelism } from 'node:os'
import { sdk } from '../sdk'
import { electrumPort } from '../utils'

/** Omitted or invalid tunables use Fulcrum's defaults. */
const iniNumber = (accepted: (n: number) => boolean) =>
  z
    .union([z.string().trim().min(1).transform(Number), z.number()])
    .pipe(z.number().refine(accepted))
    .optional()
    .catch(undefined)

type Limits = { min: number; max: number; integer: boolean }

const inBounds = (n: number, { min, max, integer }: Limits) =>
  n >= min && n <= max && (!integer || Number.isInteger(n))

const iniNumberWithin = (limits: Limits) =>
  iniNumber((n) => inBounds(n, limits))

export const performanceLimits = {
  bitcoind_timeout: { min: 5, max: 600, integer: false },
  bitcoind_clients: { min: 1, max: 1024, integer: true },
  worker_threads: {
    min: 0,
    get max() {
      return availableParallelism()
    },
    integer: true,
  },
  // Fulcrum converts MiB to a 64-bit byte count.
  db_mem: { min: 50, max: 2 ** 44 - 1, integer: false },
  db_max_open_files: { min: 0, max: 2 ** 31 - 1, integer: true },
  max_history: { min: 1000, max: 25_000_000, integer: true },
} as const

/**
 * Database memory in MiB for a chain whose index is complete. Fulcrum's own
 * default, a quarter of the RAM between 512 and 2048 MiB, is for the build.
 */
export const indexedDbMem = 512

export const minimumFileLimit = 20
export const validOpenFileLimit = (n: number) =>
  inBounds(n, { ...performanceLimits.db_max_open_files, min: -(2 ** 31) }) &&
  (n <= 0 || n >= minimumFileLimit)

const performanceFields = {
  bitcoind_timeout: iniNumberWithin(performanceLimits.bitcoind_timeout),
  bitcoind_clients: iniNumberWithin(performanceLimits.bitcoind_clients),
  worker_threads: iniNumberWithin(performanceLimits.worker_threads),
  db_mem: iniNumberWithin(performanceLimits.db_mem),
  // Zero and below mean no limit.
  db_max_open_files: iniNumber(validOpenFileLimit).transform((n) =>
    n === undefined ? undefined : Math.max(n, 0),
  ),
  max_history: iniNumberWithin(performanceLimits.max_history),
}

type PerformanceKey = keyof typeof performanceFields
const performanceKeys = Object.keys(performanceFields) as PerformanceKey[]

export const pickPerformanceSettings = <A>(
  conf: Partial<Record<PerformanceKey, A>>,
) =>
  Object.fromEntries(performanceKeys.map((key) => [key, conf[key]])) as Record<
    PerformanceKey,
    A | undefined
  >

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
  // 10.0.3.1 is the host's bridge address, the source of every connection from
  // the server itself, another service or Tor. LAN clients keep their own.
  subnets_to_exclude_from_per_ip_limits: z
    .literal('127.0.0.1/32, ::1/128, 10.0.3.1/32')
    .catch('127.0.0.1/32, ::1/128, 10.0.3.1/32'),
  ...performanceFields,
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

const unsetPerformance = pickPerformanceSettings<number>({})

export const readPerformanceSettings = fulcrumConf.read(
  pickPerformanceSettings<number>,
  (left, right) =>
    utils.deepEqual(left ?? unsetPerformance, right ?? unsetPerformance),
)
