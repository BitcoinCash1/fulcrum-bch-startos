# AGENTS.md

This is a StartOS service-package repository — it builds a `.s9pk` for StartOS.

Develop it inside a StartOS packaging workspace created by `start-cli s9pk init-workspace`,
which provides the packaging guide and agent context one level up. If you're reading this in a
bare clone with no workspace, the full guide is at <https://docs.start9.com/packaging>.

## This repo

- **This is the Bitcoin Cash Fulcrum, distinct from `fulcrum`, the Bitcoin one.** Don't copy changes between them without checking; their node backends and interface shapes differ. Four behaviours follow `Start9Labs/fulcrum-startos` on purpose; `README.md` lists them under Limitations and Differences. Look at that package before you change one of them.
- **Mount only the node's `public` volume, never its `main`, and keep the `rpc.json` read `.const()`.** That read is what restarts Fulcrum on a chain switch: the old RPC binding is left disabled, and a disabled binding still resolves, so the bridge address never signals it. Dial BCHD through its `rpc-plaintext` proxy, never its native TLS RPC, which would need its self-signed certificate trusted. BCHN does not export its RPC host id, so `'rpc'` is a literal in `startos/utils.ts`.
- **Add a chain in `NETWORKS` (`startos/utils.ts`) only.** The datadir, backup excludes and Delete Chain Index picker all derive from it; never merge two chains' directories, since a Fulcrum database refuses to open on another chain.
- **Leave `fulcrum.conf`'s performance keys optional.** Unset keys are omitted so Fulcrum applies its own defaults; a `.catch(<number>)` hard-codes upstream's values here and goes stale. Don't move `--db_mem` from `main.ts` into the file either: there it would look like the user's own value.
