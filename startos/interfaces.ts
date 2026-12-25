import { i18n } from './i18n'
import { sdk } from './sdk'
import { electrumHostId, electrumInterfaceId, electrumPort } from './utils'

export const setInterfaces = sdk.setupInterfaces(async ({ effects }) => {
  const multiHost = sdk.MultiHost.of(effects, electrumHostId)
  // The plain address stays beside the TLS one for the wallets that already use
  // it. A package that dials Fulcrum asks getBridgeAddress for `ssl: false`.
  const electrumOrigin = await multiHost.bindPort(electrumPort, {
    protocol: null,
    transport: 'tcp',
    preferredExternalPort: electrumPort,
    secure: { ssl: false },
    addSsl: { preferredExternalPort: 50002, alpn: null },
  })

  const electrum = sdk.createInterface(effects, {
    id: electrumInterfaceId,
    name: i18n('Electrum'),
    description: i18n(
      'Serves the Electrum protocol to Bitcoin Cash wallets and to BCH Explorer',
    ),
    type: 'api',
    masked: false,
    // Without a scheme nothing would tell the two addresses apart.
    schemeOverride: { ssl: 'ssl', noSsl: 'tcp' },
    username: null,
    path: '',
    query: {},
  })

  return [await electrumOrigin.export([electrum])]
})
