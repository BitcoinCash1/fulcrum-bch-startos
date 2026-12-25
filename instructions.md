# Fulcrum BCH

Fulcrum indexes a Bitcoin Cash chain from a full node. Fulcrum asks you to choose that node as soon as it installs. Switching later to a node on another chain means building the index for that chain.

## Documentation

- [Fulcrum upstream repository](https://github.com/cculianu/Fulcrum) — the README and configuration reference for the server this package runs.

## What you get on StartOS

- **An Electrum server for your own wallets.** Point Electron Cash, or any other Electrum-protocol wallet, at it and your addresses are queried against hardware you own instead of a stranger's server.
- **The backend BCH Explorer reads from.** If you run BCH Explorer, it gets address and transaction history from here.
- **One index per chain.** Fulcrum keeps a separate index for mainnet, chipnet, testnet and the rest, so moving your node between chains never throws away work you have already done.

## Getting set up

1. **Install a Bitcoin Cash node and let it finish syncing.** Bitcoin Cash Node, Bitcoin Cash Daemon, Flowee the Hub and Knuth all work.
2. **Answer the Select Node Backend prompt** that Fulcrum raises after install, choosing the node you installed.
3. **Answer the prompt that then appears on the node.** For Bitcoin Cash Node and Bitcoin Cash Daemon it turns on the full transaction index and turns pruning off, which Fulcrum needs. For Flowee it registers the login Fulcrum will use. For Knuth it turns JSON-RPC on and sets the full database mode.
4. **Start Fulcrum.** It begins indexing immediately. A full mainnet index takes several hours. **Sync Progress** reports the index build. The **Sync Complete** notification comes when the index has caught up with the node and the node's **Blockchain Sync** check passes.

Fulcrum starts accepting wallet connections once it catches up with the blocks the node has. When the index is complete, Fulcrum restarts once, because it needs less memory from then on. If you set **Database Memory** yourself, it does not restart.

## Using Fulcrum BCH

### Connecting a wallet

Fulcrum serves the Electrum protocol on the **Electrum** interface. Copy an address from the Dashboard and give its host and port to your wallet as a server. Take the port from the address, because StartOS assigns it.

- **`tcp://` addresses are not encrypted.** Turn SSL off in your wallet. Use them on a network you trust, or over Tor, which encrypts by itself.
- **`ssl://` addresses are encrypted.** Turn SSL on in your wallet. It also has to trust the certificate of your StartOS server: [this section of a Start9 guide](https://docs.start9.com/bitcoin-guides/connecting-wallets#making-your-wallet-trust-the-certificate) shows how. The guide is about the Bitcoin package, which has only encrypted addresses. Electron Cash needs the same file as Electrum there, in its own data folder: `~/.electron-cash` on Linux and macOS, `%APPDATA%\ElectronCash` on Windows.

To connect from outside your LAN, install Tor, add a Tor address to the **Electrum** interface, and give your wallet that address.

### Actions

- **Select Node Backend** — change which node Fulcrum indexes from. Fulcrum restarts against the new node; if that node is on a different chain, the index for that chain is built from scratch.
- **Configure** — set the banner your Electrum clients see on connect, and tune Fulcrum's RPC timeout, RPC client count, worker threads, database memory, open-file limit and address history limit. Saving a changed performance setting restarts Fulcrum. Leave a field empty to let Fulcrum choose for itself; an empty banner gives clients Fulcrum's built-in one.
  - **Database Memory**, left empty, is up to 2048 MiB while Fulcrum builds an index and 512 MiB once the index is complete. A value you set stays as it is.
  - **Max Address History** is the largest number of transactions Fulcrum reports for one address, 125000 if left empty. A busier address shows an empty or partial history, balance and coin list in your wallet, although the funds are still on the chain. Raise the limit if you use such an address.
- **Delete Chain Index** — free the disk one chain's index is using. Fulcrum has to be stopped first, because it holds the database open while it runs. The index is rebuilt the next time Fulcrum runs on that chain.

## Limitations

- **Backups do not include the index.** Your settings, banner and node choice are restored; the index is rebuilt from your node, which takes as long as the first one did.
- **Fulcrum only runs on the chains it knows.** If your node is switched to a chain Fulcrum cannot index, such as a temporary test network, Fulcrum stays stopped and its Node health check names the chain. It starts again by itself when the node returns to mainnet, chipnet or another supported chain.
