# Dota 2 replay pack builder

This folder is not loaded by the browser. It turns a Valve Dota 2 `.dem` replay into the compact 5 Hz replay pack used by `dota-replay.html`.

## Requirements

- Node.js 22.15+ (the builder uses `zlib.zstdDecompressSync` for Valve replays that are actually zstd despite a `.bz2` URL)
- Go 1.24+ (builds the Manta-based parser; Manta is downloaded by `go mod` from `github.com/dotabuff/manta v1.5.2`)
- A match that OpenDota has parsed and for which `replay_url` is still available

## Build a pack

From the extension root:

```powershell
node tools/build-dota-pack.mjs --match 9154201321 --radiant "Академ" --dire "mf"
```

The script:

1. fetches `https://api.opendota.com/api/matches/<id>` (names, K/D/A, kills, objectives, fights, wards, gold/XP swings, replay URL);
2. downloads the Valve replay (the Go parser accepts raw PBDEMS2, bzip2, zstd and gzip);
3. builds `fvdota` from the Go source on first use and runs it over the replay;
4. reads the real player entity tracks (5 Hz): x/y, health/max health, mana, level, alive flag; inventory and ability-level snapshots when they change; and health/alive tracks for towers, barracks, thrones and Ancients (36 buildings);
5. writes `dota-replays/<id>.json.gz` and prints counts. The downloaded replay and OpenDota responses are cached in `tools/.cache/` (ignored by git).

If OpenDota does not expose `replay_url`, or the replay has expired, the script stops with an explanation. The extension can still show the button, but opening that match will show “2D-реплей для этого матча ещё не собран” until a pack exists.

The OpenDota response is cached in `tools/.cache/`, so if the first request happened before OpenDota finished parsing the match, wait a little and rerun with `--force` to refresh the cached match and replay.

Dotabuff is not scraped: its HTML is behind anti-bot protection and has no coordinates. OpenDota is used for match metadata and combat summaries; the hero positions come from the `.dem` parsing itself.

## Parser details

- `parser.go` uses Manta's `CDOTA_PlayerResource.m_vecPlayerTeamData[i].m_hSelectedHero` to pick the real hero entity for each of the 10 player slots. This avoids pre-game hero-preview dummy entities and Monkey King clones.
- Hero position is decoded from `CBodyComponent.m_cellX/Y/Z` (128-unit cells) plus `m_vecX/Y/Z`, minus the 16384 Source 2 origin offset.
- The clock comes from `CDOTAGamerulesProxy.m_pGameRules.m_flGameStartTime`; samples before the horn are discarded, and only samples up to OpenDota `duration + 0.2 s` are kept.
- Sampling is every 6 ticks at 30 Hz → 0.2 s → 5 Hz. In the included match this yields 7 441 samples × 10 heroes.
- The pack is gzip-compressed JSON (~336 KB for the included match). The viewer decompresses it with `DecompressionStream('gzip')`; no remote script is executed.

## Limits of the MVP

- Only a 2D radar is rendered. Inventory items and ability levels are read from the replay, but models, cast effects/projectiles, cooldowns, illusion units and terrain elevation are not rendered. The viewer's fog-of-war mode is an approximation from heroes, wards and buildings.
- Illusions/clones are not separate tracks; only the selected hero entity per player is followed.
- Kills, objectives, fights and wards come from OpenDota's parsed match. If an older match was not parsed that deeply, some lists may be empty; hero movement still comes from the replay.
- The sample pack is bundled in `dota-replays/`; arbitrary matches with a public Valve replay are parsed in the browser by the wasm build (see below), so no backend is required.

## Browser wasm bundle

The extension uses the same parser compiled to Go WebAssembly so the **other matches load on button click without a backend**. The browser files are:

- `dota-wasm/fvdota.wasm.gz` — gzip-compressed Go wasm binary;
- `dota-wasm-exec.js` — Go's `wasm_exec.js` runtime copied from `$(go env GOROOT)/lib/wasm/wasm_exec.js`;
- `dota-replay-parser-worker.js` — runs the wasm in a Worker, fed with raw Valve replay bytes.

If `parser.go`, `wasm_main.go` or `go.mod` change, rebuild them from this folder:

```powershell
$env:GOOS = 'js'; $env:GOARCH = 'wasm'
go build -ldflags='-s -w' -o fvdota.wasm .
Remove-Item Env:GOOS, Env:GOARCH
node -e "const fs=require('fs'),z=require('zlib');fs.writeFileSync('../../dota-wasm/fvdota.wasm.gz',z.gzipSync(fs.readFileSync('fvdota.wasm'),{level:9}))"
Copy-Item (Join-Path (go env GOROOT) 'lib/wasm/wasm_exec.js') '../../dota-wasm-exec.js'
```

The wasm parser is loaded only on demand for a match without a bundled/cached pack. The first parse of a full match in the browser takes roughly 20 seconds in a test profile; the compressed pack is then cached in Cache Storage.
