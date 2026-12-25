# Updating the upstream version

Fulcrum is shipped as a prebuilt Docker image; the upstream project and the published image share the same version tag.

## Determining the upstream version

[cculianu/Fulcrum](https://github.com/cculianu/Fulcrum) — latest GitHub release:

```sh
gh release view -R cculianu/Fulcrum --json tagName -q .tagName
```

Cross-check against the [`cculianu/fulcrum`](https://hub.docker.com/r/cculianu/fulcrum/tags) Docker Hub tags (the image must be published before the bump can land):

```sh
curl -fsSL "https://hub.docker.com/v2/repositories/cculianu/fulcrum/tags?page_size=20&ordering=last_updated" | jq -r '.results[].name'
```

The pinned tag lives in `startos/manifest/index.ts` at `images.main.source.dockerTag`.

## Applying the bump

1. In `startos/manifest/index.ts`, set `images.main.source.dockerTag` to `cculianu/fulcrum:v<new version>`.
2. In `startos/versions/current.ts`, set `version` to `<new version>:0` and rewrite `releaseNotes` for all five locales.

## What to re-check on a bump

- **`fulcrum.conf` keys.** The package writes `datadir`, `bitcoind`, `tcp`, `peering`, `announce`, `subnets_to_exclude_from_per_ip_limits` and `banner`, merges the user's tuning keys, and passes `--db_mem` as an argument once an index is complete. If upstream renames or retires one, `startos/fileModels/fulcrum.conf.ts` has to follow, and a retired key needs a `z.undefined()` entry to be cleaned off existing installs.
- **The sync-progress log lines.** `main.ts` scrapes Fulcrum's `<Controller>` stdout lines for the health check message. A change to that prefix silently leaves the check reporting "Unknown status". It also reads `Block height …, up-to-date` and `Block height …, downloading new blocks ...`: if only the first one is reworded, a new index never counts as complete; without both it does so as soon as the port is open and the node is synced.
- **The node requirements.** Upstream's README states Fulcrum needs an unpruned node with `txindex` enabled. `startos/dependencies.ts` raises the autoconfig tasks that satisfy exactly that; if upstream's requirements change, those tasks and the README's "What Is Unchanged" section change with them.
