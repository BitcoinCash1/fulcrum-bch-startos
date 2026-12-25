import { FileHelper, z } from '@start9labs/start-sdk'
import { sdk } from '../sdk'
import { NETWORKS, NODE_IDS } from '../utils'

export const shape = z.looseObject({
  nodePackageId: z.enum(NODE_IDS).catch('bitcoincashd'),
  nodeConfirmed: z.boolean().catch(false),
  // The chains whose index is complete. That was announced once, and since then
  // Fulcrum runs on them with less database memory.
  indexed: z.partialRecord(z.enum(NETWORKS), z.boolean()).catch({}),
  // Flowee authenticates against hashed `rpcauth` entries and cannot hand a
  // password back out, so the credential Fulcrum dials it with is minted here
  // and registered on Flowee by the Select Node Backend action. BCHN and BCHD
  // publish their own on their `public` volume — nothing to keep here for them.
  floweeRpcUser: z.string().catch(''),
  floweeRpcPassword: z.string().catch(''),
})

export const storeJson = FileHelper.json(
  {
    base: sdk.volumes.main,
    subpath: '/store.json',
  },
  shape,
)
