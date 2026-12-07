import { createDependentCredential } from 'flowee-startos/startos/actions/credentials/dependentCredential'
import { storeJson } from '../fileModels/store.json'
import { i18n } from '../i18n'
import { sdk } from '../sdk'

const { InputSpec, Value } = sdk

export const selectNode = sdk.Action.withInput(
  'select-node',

  async () => ({
    name: i18n('Select Node Backend'),
    description: i18n(
      'Choose which Bitcoin Cash node Fulcrum indexes the chain from.',
    ),
    warning: i18n(
      'Fulcrum restarts against the new node. If it is on a different chain, the index for that chain is built from scratch, which takes a while.',
    ),
    allowedStatuses: 'any',
    group: null,
    visibility: 'enabled',
  }),

  InputSpec.of({
    nodePackageId: Value.select({
      name: i18n('Node Backend'),
      description: i18n(
        'Choose the node you have installed. Fulcrum then raises a task on it:\n- Bitcoin Cash Node: turn pruning off and the transaction index and ZeroMQ on\n- Bitcoin Cash Daemon: turn pruning off and the transaction index on\n- Flowee the Hub: register the login Fulcrum uses\n- Knuth: turn JSON-RPC on and set the full database mode',
      ),
      default: null,
      values: {
        bitcoincashd: i18n('Bitcoin Cash Node'),
        bchd: i18n('Bitcoin Cash Daemon'),
        flowee: i18n('Flowee the Hub'),
        'knuth-bch': i18n('Knuth'),
      },
    }),
  }),

  async () => {
    const store = await storeJson.read().once()
    return store?.nodeConfirmed ? { nodePackageId: store.nodePackageId } : null
  },

  async ({ effects, input }) => {
    // `main` reads this selection through a `.const()`, so writing it here is
    // what restarts Fulcrum against the new node.
    await storeJson.merge(effects, {
      nodePackageId: input.nodePackageId,
      nodeConfirmed: true,
    })

    if (input.nodePackageId !== 'flowee') return

    // Flowee keeps only a hash of each RPC password and cannot hand one back,
    // so the credential Fulcrum dials it with is minted here and has to be
    // registered there. Raised on selection rather than from the dependency's
    // init, which re-runs on every init and would keep asking.
    const store = await storeJson.read().once()
    await sdk.action.createTask(
      effects,
      'flowee',
      createDependentCredential,
      'critical',
      {
        input: {
          kind: 'partial',
          accept: [
            {
              username: store?.floweeRpcUser,
              password: store?.floweeRpcPassword,
            },
          ],
          set: {
            username: store?.floweeRpcUser,
            password: store?.floweeRpcPassword,
          },
        },
        reason: i18n(
          'Flowee needs an RPC credential registered for Fulcrum to log in with',
        ),
      },
    )
  },
)
