<p align="center">
  <img src="icon.png" alt="Fulcrum BCH Logo" width="21%">
</p>

# Fulcrum BCH on StartOS

> Everything not listed in this document should behave the same as upstream
> Fulcrum. If a feature, setting, or behavior is not mentioned here, the
> upstream documentation is accurate and fully applicable — see the
> Documentation section of `instructions.md` for links.

[Fulcrum](https://github.com/cculianu/Fulcrum) is an Electrum server: it indexes a Bitcoin Cash node so wallets can query their history directly. This package lets you point it at any of the four Bitcoin Cash nodes packaged for StartOS, works out that node's chain and credentials for itself, and keeps a separate index per chain.

- **Upstream repo:** <https://github.com/cculianu/Fulcrum>
- **Wrapper repo:** <https://github.com/Start9-Community/fulcrum-bch-startos>

---

## Table of Contents

- [Image and Container Runtime](#image-and-container-runtime)
- [Volume and Data Layout](#volume-and-data-layout)
- [File Models](#file-models)
- [Dependencies](#dependencies)
- [Network Access and Interfaces](#network-access-and-interfaces)
- [Installation and First-Run Flow](#installation-and-first-run-flow)
- [Actions](#actions)
- [Tasks](#tasks)
- [Health Checks](#health-checks)
- [Backups and Restore](#backups-and-restore)
- [Limitations and Differences](#limitations-and-differences)
- [Upstream Updates](#upstream-updates)
- [Quick Reference for AI Consumers](#quick-reference-for-ai-consumers)

---

## Image and Container Runtime

One upstream image, consumed unmodified.

| Property      | Value              |
| ------------- | ------------------ |
| Image         | `cculianu/fulcrum` |
| Architectures | x86_64, aarch64    |

| Subcontainer  | Purpose                                  |
| ------------- | ---------------------------------------- |
| `primary-sub` | The only daemon — the one to `attach` to |

## Volume and Data Layout

One volume, plus a read-only view of what the selected node publishes for its dependents.

| Volume                   | Mount Point                           | Purpose                                            |
| ------------------------ | ------------------------------------- | -------------------------------------------------- |
| `main`                   | `/data`                               | One index per chain, the config, the store         |
| The node's `public` (ro) | `/mnt/node-public`, package code only | `rpc/rpc.json`: the node's chain and its RPC login |

**Each chain gets its own directory** under the volume. A Fulcrum database belongs to exactly one chain and it refuses to open one built for another, so switching chains never discards an index — the previous one is still there when you switch back.

**Fulcrum never reads the chain off disk.** The node mount exists so the package can read `rpc.json`, which the node keeps current: which chain it is on, and — on three of the four nodes — the RPC credentials to dial it with. Nothing else of the node's is mounted, and Fulcrum itself sees none of it; everything else comes over RPC. The read is reactive, so a node that switches chains or changes its RPC login restarts Fulcrum onto it.

The index is tens of gigabytes on mainnet, and is excluded from backups — see [Backups and Restore](#backups-and-restore).

## File Models

Three models. The config's fields split between pinned and tunable, and the store holds the one credential the package has to mint itself.

| File           | Format | Modelled                  | Written by                    |
| -------------- | ------ | ------------------------- | ----------------------------- |
| `fulcrum.conf` | INI    | Yes — `FileHelper.ini`    | Init, `main`, and the actions |
| `banner.txt`   | text   | Yes — `FileHelper.string` | Install, and Configure        |
| `store.json`   | JSON   | Yes — `FileHelper.json`   | Init, `main`, and the actions |

**Pinned in the config:** the Electrum bind addresses (IPv4 and IPv6), the banner path, the exemption from the per-IP limits (below), and peering and announcement — both off, because a server behind StartOS's networking should not be advertising itself to the Electrum peer network. TLS is pinned _off_ toward the node, since the package dials plaintext bindings on purpose.

**Written by the package:** the data directory (which chain) and the node address. The RPC login is not in the config: the package hands it to Fulcrum in its environment (`RPCUSER`, `RPCPASSWORD`), so it never lands in `fulcrum.conf` or the backup.

**`banner.txt` is seeded at install.** Configure with the banner left empty deletes it, and Fulcrum then serves its built-in banner (`Connected to a Fulcrum … server`).

**Per-IP limits:** the host's bridge address, `10.0.3.1`, is exempt from Fulcrum's per-IP limits (12 connections at a time), along with loopback. Every connection from the server itself, from another service or through Tor reaches Fulcrum from it, so without the exemption all of them would share one limit. LAN clients reach Fulcrum with their own addresses, over TLS too, and keep the limit.

**User-tunable:** the RPC timeout and client count, worker threads, database memory, open-file limit, and the longest address history Fulcrum reports.

**Database memory is lowered once an index is complete.** Fulcrum's own default, a quarter of the RAM between 512 and 2048 MiB, is for the build. When a chain's index is complete (see [Health Checks](#health-checks)), the package marks that chain in the store and restarts Fulcrum once; from then on it starts Fulcrum with `--db_mem 512` on that chain. A value set in Configure turns this off. It is an argument rather than a line in `fulcrum.conf`, so an empty field in Configure stays empty.

**The node address is omitted rather than defaulted when the node is absent.** Fulcrum then has no node line at all instead of one pointing somewhere that cannot answer, and the reactive read heals it in when the node appears.

`store.json` holds the selected node, whether that selection has been confirmed, which chains have a complete index, and **a Flowee credential**. That last one is there because of an asymmetry between the nodes: BCHN, BCHD and Knuth publish their own credentials in `rpc.json`, which the package reads off the mount, while **Flowee authenticates against hashed entries and cannot hand a password back** — so the package mints one here and registers it on Flowee instead.

## Dependencies

Four are declared, all optional, and **exactly one is enabled at a time** — whichever node you selected.

| Node                | Minimum version | Health check required | Why that check                                                                                                                 |
| ------------------- | --------------- | --------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Bitcoin Cash Node   | `29.0.0:17`     | `primary`             | Its RPC                                                                                                                        |
| Bitcoin Cash Daemon | `0.22.2:8`      | `rpc-plaintext`       | It serves RPC over its own self-signed TLS, so the package dials its plaintext proxy instead — that proxy is what has to be up |
| Flowee the Hub      | `2026.5.2:19`   | `primary`             | Its RPC                                                                                                                        |
| Knuth               | `1.10.0:1`      | `primary`             | Its RPC                                                                                                                        |

**None of them gate on the node's sync progress, deliberately.** Fulcrum indexes to whatever height the node has reached and follows it from there, so requiring a fully-synced node would keep this service unstartable — and its own progress unreadable — for the days a fresh chain takes.

**Each node needs to be unpruned with a full transaction index**, and the package raises a recurring task on that node's own page to arrange it. On BCHN it also turns ZeroMQ on, which is upstream's recommendation rather than a requirement — so it is applied when the task runs but does not by itself keep the task raised. BCHN writes `prune` to its config only when it is above 0, so that task accepts `txindex` on alone: BCHN turns the index off whenever it prunes, so an indexed node is an unpruned one. On Knuth the task turns JSON-RPC on and sets the full database mode instead, since Knuth serves RPC only when enabled and keeps transaction data only in that mode.

**Flowee is handled differently.** Its task registers a credential rather than changing a setting, and since Flowee keeps only a hash and reports no current input, a recurring "does this match" task would reappear on every init however many times the user had answered it. So that one is raised by the selection action instead.

A node you are _not_ on is not a dependency, so its tasks are hidden and block nothing; they return if you select that node again.

## Network Access and Interfaces

One interface, published in plain and over TLS.

| Interface | Id         | Type | Port  | Preferred external ports     | Description                                         |
| --------- | ---------- | ---- | ----- | ---------------------------- | --------------------------------------------------- |
| Electrum  | `electrum` | api  | 50001 | 50001 (`tcp`), 50002 (`ssl`) | The Electrum protocol, for wallets and BCH Explorer |

**StartOS terminates TLS**, so Fulcrum itself listens on the plain port only. The external ports are assigned by StartOS and differ from the preferred ones when those are taken.

**The plain address stays beside the TLS one on every address**, because wallets already connect to it. In the Bitcoin Fulcrum package only the server itself and a Tor address added without SSL reach it. A package that dials Fulcrum asks `getBridgeAddress` for `ssl: false`.

## Installation and First-Run Flow

Install raises one critical task: choose the node. There is no default that would be right — the four nodes differ in how they authenticate, which chains they run, and what has to be configured on them.

Once selected, the sequence is:

1. The package reads the node's `rpc.json` to learn **which chain it is on**, and picks the matching index directory.
2. It resolves the node's RPC address over the internal bridge, and gets credentials — from the node's `rpc.json` on BCHN, BCHD and Knuth, or from the credential it registered on Flowee.
3. Fulcrum starts indexing, which **takes hours to days on mainnet** and is the long part.

**The chain is followed, not chosen here.** Switching the node's chain moves Fulcrum with it, onto that chain's own index directory. If the node moves to a chain Fulcrum cannot index (one not in `NETWORKS`), Fulcrum does not start: the failing "Node" check names the chain the node reports, and Fulcrum comes up on its own once the node is back on a supported chain.

A notification is sent when a chain's index first completes, and Fulcrum restarts once to give back the memory it needed for the build (see [File Models](#file-models)).

## Actions

Three actions.

### Select Node Backend

Chooses which Bitcoin Cash node Fulcrum indexes from. Run it when its task appears, and again to switch nodes.

- **What it changes:** the selection in the store — and with it the declared dependency, the mounted volume, the RPC address, the credentials, and which node carries the configuration task.
- **Cost:** the service restarts and reconnects.
- **Repeat safety:** idempotent.
- **Nothing is preselected** until a node has been chosen once; after that the form opens on the current node.
- **On Flowee it also registers a credential** on that node, which is why its task comes from here rather than from the dependency setup.
- **Switching nodes does not discard the index** if the new node is on the same chain — the index belongs to the chain, not the node.

### Configure — Configuration group

Sets the server banner and Fulcrum's performance tunables.

- **What it changes:** `banner.txt` and the tunable keys in `fulcrum.conf`.
- **Cost:** a changed performance setting restarts Fulcrum. A new banner applies without a restart.
- **Limits:** the form takes only values Fulcrum accepts. A value in `fulcrum.conf` that Fulcrum would refuse is dropped, so Fulcrum uses its default instead of failing to start.
- **Repeat safety:** idempotent.
- **An empty banner deletes `banner.txt`**, so clients get Fulcrum's built-in banner.
- **The database memory setting is the one that matters** on constrained hardware; the rest rarely need changing. A value set here also applies once an index is complete.
- **Max Address History** is Fulcrum's `max_history`. An address with more transactions gets an empty or partial history, balance and coin list, not an error.

### Delete Chain Index — Maintenance group

Deletes the index for a chosen chain.

- **When to run it:** **only while stopped.** No chain is preselected.
- **What it changes:** removes that chain's directory from the volume, and its mark in the store, so the rebuild runs with the memory for a build and is announced.
- **Cost:** **the index has to be rebuilt from scratch** — hours to days on mainnet.
- **Repeat safety:** idempotent, but destructive. Use it to reclaim space from a chain you no longer follow, or to recover from a corrupted index.

## Tasks

Two, and the second appears on **another service's** page.

| Task                     | Severity   | Raised when                              | Cleared when              |
| ------------------------ | ---------- | ---------------------------------------- | ------------------------- |
| Select Node Backend      | `critical` | At install                               | The action runs           |
| The node's configuration | `critical` | The selected node is pruned or unindexed | That node is reconfigured |

The second is recurring on BCHN, BCHD and Knuth, so turning the setting back off brings it back. On Flowee it is raised once by the selection action, for the reason given under [Dependencies](#dependencies).

`critical` blocks the service it belongs to from starting and suspends the ordinary controls.

## Health Checks

Two checks.

| Check           | Displayed as    | Method                                                                                                           |
| --------------- | --------------- | ---------------------------------------------------------------------------------------------------------------- |
| `primary`       | "Electrum"      | The Electrum port is listening                                                                                   |
| `sync-progress` | "Sync Progress" | Electrum is ready, the node's Blockchain Sync check is green, and an index that was never complete is up to date |

**When the selected node is not installed, does not publish `rpc.json` yet, or is on a chain Fulcrum cannot index, Fulcrum does not start.** The service shows a single failing "Node" check saying which instead, and comes up on its own once the node publishes a supported chain.

**Electrum opens to wallets when Fulcrum first catches up to the selected node.** Until the port opens, "Sync Progress" reports Fulcrum's indexing progress. After it opens, "Sync Progress" and the "Sync Complete" notification wait for the selected node's Blockchain Sync check to pass. Before marking a chain's index complete, the check also compares the indexed block hash with the node's current tip. BCHD up to 0.22.4 does not tell Fulcrum it is still in its first sync, so an open port alone does not prove it is caught up when the node finishes syncing.

## Backups and Restore

The `main` volume is copied **except the chain indexes**, including any left at the older index paths. The backup keeps the configuration, banner and node selection without the tens of gigabytes an index occupies.

**Restoring without the index means re-indexing from scratch.** A restore runs the package version saved in the backup. Take a fresh backup after updating to get the **Sync Complete** notification when the restored index is ready.

The Flowee credential is in the backup, so a restored install still authenticates against a Flowee that was registered before. A BCHN, BCHD or Knuth login is not: it is read from the node on every start.

## Limitations and Differences

1. **The index is not backed up.** A restore means re-indexing.
2. **The node must be unpruned with a full transaction index**, enforced by a recurring task on the node.
3. **The Electrum interface has a plain and a TLS address**; a dependent has to ask for the one it wants.
4. **Peering and announcement are off.** This server does not join the Electrum peer network.
5. **The chain follows the node.** It is not selectable here.
6. **Only the four packaged Bitcoin Cash nodes are supported**; an external node cannot be used.
7. **BCHD is reached through its plaintext proxy**, not its native TLS RPC, so its self-signed certificate never has to be trusted here.

**Four behaviours match Start9's own Fulcrum package for Bitcoin**, [`Start9Labs/fulcrum-startos`](https://github.com/Start9Labs/fulcrum-startos): the per-IP exemption of the host's bridge address, 512 MiB of database memory once the index is complete, a TLS address on the Electrum interface, and Max Address History. This package differs in two points: it lowers the memory per chain, because it keeps an index per chain, and it leaves the plain address reachable.

## Upstream Updates

`check-upstream.yml` looks for a new Fulcrum release daily. When one appears, `scripts/auto-bump.sh` sets `startos/versions/current.ts` to `<upstream>:0`, resets `ALLOW_DOWNGRADE` to `false`, moves a version that carries a migration into its own file, updates the image tag in the manifest, commits the bump to `master` with the write deploy key in `AUTO_BUMP_DEPLOY_KEY` (`scripts/with-deploy-key.sh`; the ruleset rejects a `GITHUB_TOKEN` push), and that push starts Tag and Release, which builds and publishes the new version. Package-only fixes bump the revision after the colon by hand.

---

## Quick Reference for AI Consumers

```yaml
package_id: fulcrum-bch
image: cculianu/fulcrum
architectures:
  - x86_64
  - aarch64
subcontainers:
  - primary-sub
volumes:
  main: /data # one index directory per chain; the node's public volume is mounted read-only at /mnt/node-public in the package container
file_models:
  - fulcrum.conf
  - banner.txt
  - store.json
startos_managed_env_vars: [RPCUSER, RPCPASSWORD] # the node's RPC login; everything else is fulcrum.conf
dependencies: # all optional; exactly one is enabled, whichever is selected
  - bitcoincashd # health check: primary
  - bchd # health check: rpc-plaintext, not the native TLS RPC
  - flowee # health check: primary
  - knuth-bch # health check: primary
interfaces:
  electrum: { type: api, port: 50001 } # plain, and TLS terminated by StartOS (50002 preferred)
actions:
  - select-node
  - configure
  - delete-network-index # only-stopped
tasks:
  - { action: select-node, severity: critical } # install only
  - { action: '<node>:autoconfig', severity: critical } # on the node's page, recurring
health_checks:
  - primary # displayed "Electrum"; binds once the index has caught up with the node
  - sync-progress # displayed "Sync Progress"; the one that matters
```
