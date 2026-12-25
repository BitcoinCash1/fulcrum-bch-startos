# AGENTS.md

This is a StartOS service-package repository — it builds a `.s9pk` for StartOS.

Develop it inside a StartOS packaging workspace created by `start-cli s9pk init-workspace`,
which provides the packaging guide and agent context one level up. If you're reading this in a
bare clone with no workspace, the full guide is at <https://docs.start9.com/packaging>.

**Start every task at the recipe index** — `../start-technologies/projects/start-sdk/docs/src/recipes.md`
(or <https://docs.start9.com/packaging/recipes.html>). It maps an intent ("prompt the user to create
admin credentials", "expose a web UI") to the constructs, the reference pages, and a named production
package to copy. Find the recipe before you read this package's neighbours: a package you reach by
grepping may be non-conformant, and the recipe outranks it.

Freshly scaffolded? Work the
[New Package Checklist](../start-technologies/projects/start-sdk/docs/src/new-package-checklist.md)
(or <https://docs.start9.com/packaging/new-package-checklist.html>) from top to bottom. It is a
guide page, not a file in this repo — read it, don't copy it in.

Keep `README.md` (technical reference for an AI support or administering agent) and
`instructions.md` (end-user docs) in sync with your changes. This file restates neither:
whoever changes the package has both, so it carries only what they don't — repo mechanics,
a change that looks right and is not, where the next thing gets added, a naming trap, a
build or test invocation particular to this repo.

**Fix a defect you spot rather than reporting it** — you have the package open and the
context to be sure. File **a GitHub issue on this repo** only when the call isn't yours to
make: you can't pin the cause down, two defensible fixes exist, or it's too large to ride on
the work in hand. An open issue is a report, not a queue — implement one when you're asked
to or when it's labelled `Approved`, then close it with `Closes #<n>`.

Don't record work in the repo instead: no `TODO.md`, no `NOTES.md`, no `PLAN.md`. What you
verified, tried, and decided belongs in the commit message and the PR body.

## This repo

- **This is the Bitcoin Cash Fulcrum, distinct from `fulcrum`, the Bitcoin one.** Don't copy changes between them without checking; their node backends and interface shapes differ. Four behaviours follow `Start9Labs/fulcrum-startos` on purpose: the per-IP exemption of `10.0.3.1`, 512 MiB of database memory once the index is complete, the TLS address, and Max Address History. Look there first before you change one of them.
- **Mount only the node's `public` volume, never its `main`, and keep the `rpc.json` read `.const()`.** That read is what restarts Fulcrum on a chain switch: the old RPC binding is left disabled, and a disabled binding still resolves, so the bridge address never signals it. Dial BCHD through its `rpc-plaintext` proxy, never its native TLS RPC, which would need its self-signed certificate trusted. BCHN does not export its RPC host id, so `'rpc'` is a literal in `startos/utils.ts`.
- **Knuth is wired like BCHN.** It publishes the same `public/rpc/rpc.json` (from `knuth-bch` 1.10.0:1), and `knuth-bch-startos/startos/utils` exports `networkPorts` and `rpcInterfaceId` (`'rpc'`); its RPC port moves per chain. Fulcrum requires its `primary` and uses only Knuth's public exports and autoconfig inputs (JSON-RPC on, full database mode), never its internal daemons. The npm dependency points at `BitcoinCash1/knuth-bch-startos#next`: Start9-Community's copy is still on start-sdk 2.0.9 and does not type-check against 5.0.1.
- **Never throw from `main` for a node state that will change by itself** (not published yet, unknown chain): StartOS retries a failed `main` every few seconds. Return the failing `node` check instead and let the `.const()` reads re-run `main`. Anything that can fail after `primarySub` is created stays inside the `try` that destroys it.
- **Add a chain in `NETWORKS` (`startos/utils.ts`) only.** The datadir, backup excludes and Delete Chain Index picker all derive from it; never merge two chains' directories, since a Fulcrum database refuses to open on another chain.
- **Leave `fulcrum.conf`'s performance keys optional.** Unset keys are omitted so Fulcrum applies its own defaults; a `.catch(<number>)` hard-codes upstream's values here and goes stale. That is why the lower database memory for a complete index is an argument in `main.ts` and not a line in the file: there it would look like the user's own value.

## Repository conventions

This repo is the original the Start9-Community copy is imported from. Keep it a
near-replica of that copy: every difference must be one of those listed below.

- **Syncing with Start9-Community:** `git merge` their `master` into ours, never
  rebase or force-push. Take their side for packaging, layout, docs and CI;
  keep only the deliberate differences below.
- **Branches:** `master` is released — every push to it runs Tag and Release,
  including the auto-bump's deploy-key push. The ruleset on `master`
  rejects a `GITHUB_TOKEN` push; only admins and deploy keys bypass it.
  `next` is kept on purpose: Start9's Sync Next workflow mirrors `master` into
  it, so do not delete it.
- **Versions:** `<upstream>:<revision>` in the single `startos/versions/current.ts`.
  Never change the upstream part by hand; a new upstream starts at `:0` (the
  auto-bump does this). The revision is bumped only when the maintainer
  decides — never for alignment, template, docs, CI or archive changes. When a
  sync lands on a revision Start9-Community has already used, pick one above
  both sides' revisions so either install base can upgrade. `ALLOW_DOWNGRADE`
  stays `false` unless a release is known to be reversible.
- **`assets/` vs `archive/`:** `assets/` is packed into the s9pk as a whole, so
  it holds only `.gitkeep` unless the service reads a file at runtime.
  `archive/` holds reference material (`ABOUT.md`, logos, picture variants) and
  is not packed. Never delete anything in `archive/`.
- **What StartOS shows:** name from `title` in `startos/manifest/index.ts`,
  description and About text from `short`/`long` in `startos/manifest/i18n.ts`,
  Instructions tab from `instructions.md` (required), logo from `icon.png`.
- **Commit and PR hygiene:** no session links, `Co-Authored-By` trailers or
  "Generated with" footers in commit messages, PR descriptions or comments.
  The Session Link Guard workflow fails any PR or push that carries one.
  Commits are authored by the maintainer, and all repository text (code
  comments, docs, commit messages, PR text) is written in the maintainer's
  voice, without naming the tools used to produce it.
- **Toolchain:** always follow the latest Start9 tooling — the newest
  `@start9labs/start-sdk` on npm (pinned exactly, with the `overrides` entry),
  the newest `start-cli` release, and the latest `Start9Labs/hello-world-startos`
  template. Its boilerplate files (workflows, `Makefile`, `tsconfig.json`,
  `.gitignore`, `.dockerignore`, `CLAUDE.md`, `startos/index.ts`,
  `startos/sdk.ts`, `startos/i18n/index.ts`, `startos/versions/index.ts`) stay
  byte-identical to it unless a difference is listed below. When the template,
  SDK or CLI moves, update every package. Where the template and the
  Start9-Community copy disagree, the template wins.
- **Deliberate differences from Start9-Community:** the newer upstream Fulcrum
  image; Knuth (`knuth-bch`) as a fourth node backend; the BCHN task accepting
  `txindex` alone (BCHN never writes `prune: 0`, so `prune: 0` never matched);
  the unknown-chain `node` check and the `primarySub` cleanup in `main.ts`;
  the limits of the performance settings, which also drop refused values from
  `fulcrum.conf`, their live re-read in `main.ts`, and Sync Progress waiting
  for a node that is still syncing; the sync notice after Delete Chain Index;
  the four behaviours that follow `Start9Labs/fulcrum-startos` (named at the top
  of this file), until the Start9-Community copy has them;
  `ALLOW_DOWNGRADE` in `current.ts`; `check-upstream.yml` +
  `scripts/auto-bump.sh` (daily upstream check, commits the bump to `master`
  through `scripts/with-deploy-key.sh`, whose push starts Tag and Release);
  `dependabot.yml`; `session-link-guard.yml`; `archive/`; the matching
  README/instructions notes.
