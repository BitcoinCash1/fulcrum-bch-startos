import { storeJson } from './fileModels/store.json'
import { sdk } from './sdk'
import { NETWORKS } from './utils'

export const { createBackup, restoreInit } = sdk.setupBackups(async () =>
  sdk.Backups.ofVolumes('main')
    .setOptions({
      // Fulcrum's index is derived entirely from the node and is tens of
      // gigabytes on mainnet. Only the settings, banner and node selection at the
      // volume root are worth carrying; a restored install rebuilds the index.
      exclude: [
        ...NETWORKS.map((network) => `/${network}`),
        // Upgraded volumes can retain indexes at legacy paths.
        '/fulc2_db',
        '/fulc2_db.mainnet',
        '/testnet',
      ],
    })
    // store.json comes back without the index, so the rebuild has to be able to
    // announce itself again.
    .setPostRestore(async (effects) => {
      await storeJson.merge(effects, { syncNotified: false })
    }),
)
