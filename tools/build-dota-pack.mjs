#!/usr/bin/env node
// Builds dota-replays/<matchId>.json.gz from an OpenDota match and its Valve .dem replay.
// Usage: node tools/build-dota-pack.mjs --match 9154201321 --radiant "Академ" --dire "mf"
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const cacheDir = path.join(__dirname, '.cache');
fs.mkdirSync(cacheDir, { recursive: true });

const args = {};
for (let i = 2; i < process.argv.length; i++) {
  const a = process.argv[i];
  if (!a.startsWith('--')) continue;
  const next = process.argv[i + 1];
  if (next === undefined || next.startsWith('--')) args[a.slice(2)] = true;
  else { args[a.slice(2)] = next; i++; }
}
if (!args.match || !/^\d{4,20}$/.test(args.match)) {
  console.error('Usage: node tools/build-dota-pack.mjs --match <id> [--radiant <name>] [--dire <name>] [--replay file] [--force]');
  process.exit(2);
}
const matchId = args.match;
const force = !!args.force;

async function download(url, dest) {
  if (!force && fs.existsSync(dest) && fs.statSync(dest).size > 0) return;
  console.error(`Downloading ${url}`);
  const res = await fetch(url, { headers: { 'User-Agent': 'VSCL-Enhancer/2.10.0 Dota replay builder' } });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  if (!res.body) { fs.writeFileSync(dest, Buffer.from(await res.arrayBuffer())); return; }
  const { Readable } = await import('node:stream');
  const { pipeline } = await import('node:stream/promises');
  await pipeline(Readable.fromWeb(res.body), fs.createWriteStream(dest));
}

async function getJson(url, dest) {
  await download(url, dest);
  return JSON.parse(fs.readFileSync(dest, 'utf8').replace(/^\uFEFF/, ''));
}

const match = await getJson(`https://api.opendota.com/api/matches/${matchId}`, path.join(cacheDir, `${matchId}.opendota.json`));
const constants = await getJson('https://api.opendota.com/api/constants/heroes', path.join(cacheDir, 'heroes.json'));
if (!match.replay_url) throw new Error(`OpenDota has no replay_url for match ${matchId}. The replay may have expired or the match was not parsed.`);
if (!match.players || match.players.length !== 10) throw new Error('This builder expects a regular 5v5 Dota 2 match');

let replayPath = args.replay ? path.resolve(args.replay) : path.join(cacheDir, `${matchId}.download`);
if (!args.replay) await download(match.replay_url, replayPath);
const first = Buffer.alloc(4);
const fd = fs.openSync(replayPath, 'r');
fs.readSync(fd, first, 0, 4, 0);
fs.closeSync(fd);
let demPath = replayPath;
if (first[0] === 0x28 && first[1] === 0xb5 && first[2] === 0x2f && first[3] === 0xfd) {
  // Valve has started serving some .dem.bz2 URLs as zstd. Node 22.15+ has zstd built in.
  if (typeof zlib.zstdDecompressSync !== 'function') throw new Error('Replay is zstd but this Node has no zstd support. Use Node 22.15+ or decompress it manually.');
  demPath = path.join(cacheDir, `${matchId}.dem`);
  if (force || !fs.existsSync(demPath)) {
    console.error('Decompressing zstd replay…');
    fs.writeFileSync(demPath, zlib.zstdDecompressSync(fs.readFileSync(replayPath)));
  }
} else if (first[0] === 0x1f && first[1] === 0x8b) {
  demPath = path.join(cacheDir, `${matchId}.dem`);
  if (force || !fs.existsSync(demPath)) fs.writeFileSync(demPath, zlib.gunzipSync(fs.readFileSync(replayPath)));
}
// Raw PBDEMS2 and bzip2 files are handled directly by the Go parser.

const parserDir = path.join(__dirname, 'dota-replay-parser');
const goExe = process.platform === 'win32' ? 'go.exe' : 'go';
const parserExe = path.join(parserDir, process.platform === 'win32' ? 'fvdota.exe' : 'fvdota');
if (!fs.existsSync(parserExe) || force) {
  console.error('Building Go replay parser…');
  const build = spawnSync(goExe, ['build', '-o', parserExe, '.'], { cwd: parserDir, stdio: 'inherit' });
  if (build.error) throw new Error(`Go is required: ${build.error.message}`);
  if (build.status !== 0) throw new Error('go build failed');
}
const tracksPath = path.join(cacheDir, `${matchId}.tracks.json`);
const parsed = spawnSync(parserExe, ['-in', demPath, '-out', tracksPath, '-duration', String(match.duration)], { stdio: 'inherit' });
if (parsed.error) throw parsed.error;
if (parsed.status !== 0) throw new Error(`Replay parser exited with code ${parsed.status}`);
const tracksRaw = JSON.parse(fs.readFileSync(tracksPath, 'utf8'));

const FIELDS = ['x', 'y', 'hp', 'mhp', 'mp', 'lvl', 'alive'];
if (!tracksRaw.tracks || tracksRaw.tracks.length !== 10) throw new Error(`Expected 10 tracks, got ${tracksRaw.tracks?.length}`);
for (const t of tracksRaw.tracks) {
  for (const f of FIELDS) {
    if (!Array.isArray(t[f]) || t[f].length !== tracksRaw.times.length) throw new Error(`Track ${t.player} field ${f} length mismatch`);
  }
}

const heroInfo = (id) => {
  const h = constants[id] || constants[String(id)];
  if (!h) throw new Error(`No hero constants for id ${id}`);
  return {
    npc: h.name,
    short: h.name.replace(/^npc_dota_hero_/, ''),
    name: h.localized_name,
    icon: h.icon.replace(/\?$/, ''),
    image: h.img.replace(/\?$/, '')
  };
};

const numberSeries = (list) => Array.isArray(list) ? list.map(Number) : [];
const eventTimes = (list) => Array.isArray(list)
  ? list.map((event) => Number(event && event.time)).filter(Number.isFinite).sort((a, b) => a - b)
  : [];

const players = match.players.map((p, i) => {
  const hero = heroInfo(p.hero_id);
  return {
    slot: i,
    team: p.player_slot < 128 ? 0 : 1,
    heroId: p.hero_id,
    heroShort: hero.short,
    heroName: hero.name,
    heroNpc: hero.npc,
    icon: hero.icon,
    image: hero.image,
    name: p.personaname || `Player ${i + 1}`,
    kills: p.kills || 0,
    deaths: p.deaths || 0,
    assists: p.assists || 0,
    netWorth: p.net_worth || 0,
    gpm: p.gold_per_min || 0,
    xpm: p.xp_per_min || 0,
    lastHits: p.last_hits || 0,
    denies: p.denies || 0,
    // Per-minute series are interpolated by the viewer so NET / GPM / XPM
    // change together with K/D/A while the replay is playing or seeking.
    timeline: {
      netWorth: numberSeries(p.networth_t),
      gold: numberSeries(p.gold_t),
      xp: numberSeries(p.xp_t),
      totalGold: Number.isFinite(Number(p.total_gold)) ? Number(p.total_gold) : null,
      totalXp: Number.isFinite(Number(p.total_xp)) ? Number(p.total_xp) : null,
      kills: eventTimes(p.kills_log),
      deaths: eventTimes(p.deaths_log),
      assists: eventTimes(p.assists_log)
    }
  };
});
for (let i = 0; i < 10; i++) {
  if (tracksRaw.tracks[i].heroId !== match.players[i].hero_id) throw new Error(`Track/player hero mismatch at ${i}`);
}

const findVictim = (killerIndex, npcKey) => {
  const team = players[killerIndex].team;
  for (let i = 0; i < players.length; i++) {
    if (players[i].team !== team && players[i].heroNpc === npcKey) return i;
  }
  return -1;
};
const kills = [];
for (let k = 0; k < players.length; k++) {
  for (const kill of (match.players[k].kills_log || [])) {
    const victim = findVictim(k, kill.key);
    if (victim >= 0 && Number.isFinite(kill.time) && kill.time >= 0) kills.push({ t: kill.time, kind: 'kill', a: k, b: victim });
  }
}
kills.sort((a, b) => a.t - b.t || a.a - b.a);

function buildingLabel(key) {
  const m = /^npc_dota_(goodguys|badguys)_(.*)$/.exec(key || '');
  if (!m) return { label: 'Строение', side: null };
  const side = m[1] === 'goodguys' ? 'Radiant' : 'Dire';
  const rest = m[2];
  let type = 'строение';
  let lane = '';
  if (/^tower4/.test(rest)) type = 'Трон';
  else if (/^fort/.test(rest)) type = 'Древний';
  else if (/tower1|tower2|tower3|tower4/.test(rest)) {
    const tier = rest.match(/tower(\d)/)?.[1];
    type = tier ? `Башня ${tier}` : 'Башня';
  } else if (/rax|barracks/.test(rest)) type = /range_rax/.test(rest) ? 'Дальние бараки' : 'Ближние бараки';
  if (/_top$/.test(rest)) lane = ' · верх';
  else if (/_mid$/.test(rest)) lane = ' · центр';
  else if (/_bot$/.test(rest)) lane = ' · низ';
  return { label: `${type} ${side}${lane}`, side };
}
const objectives = [];
for (const o of (match.objectives || [])) {
  if (!Number.isFinite(o.time) || o.time < 0) continue;
  let kind = 'objective', label = '', side = null;
  if (o.type === 'building_kill') { const b = buildingLabel(o.key); kind = 'building'; label = b.label; side = b.side; }
  else if (o.type === 'CHAT_MESSAGE_FIRSTBLOOD') { kind = 'firstblood'; label = 'Первая кровь'; }
  else if (o.type === 'CHAT_MESSAGE_COURIER_LOST') { kind = 'courier'; label = 'Курьер потерян'; }
  else if (o.type === 'CHAT_MESSAGE_ROSHAN_KILL') { kind = 'roshan'; label = 'Рошан убит'; }
  else if (o.type === 'CHAT_MESSAGE_AEGIS') { kind = 'aegis'; label = 'Эгида поднята'; }
  else if (o.type === 'CHAT_MESSAGE_BUYBACK') { kind = 'buyback'; label = 'Выкуп'; }
  else continue;
  objectives.push({ t: o.time, kind, label, side, type: o.type });
}
objectives.sort((a, b) => a.t - b.t);

const fights = (match.teamfights || []).map((f) => ({ t: f.start, end: f.end, deaths: f.deaths || 0 })).filter((f) => Number.isFinite(f.t) && f.end >= f.t);
const wardWorld = (x, y) => [Math.round((x - 128) * 128), Math.round((y - 128) * 128)];
const wards = [];
for (let i = 0; i < match.players.length; i++) {
  const p = match.players[i];
  for (const kind of ['obs', 'sen']) {
    const starts = p[`${kind}_log`] || [];
    const ends = p[`${kind}_left_log`] || [];
    const endByHandle = new Map(ends.map((e) => [e.ehandle, e.time]));
    for (const s of starts) {
      if (!Number.isFinite(s.time) || s.time < 0 || !Number.isFinite(s.x) || !Number.isFinite(s.y)) continue;
      let end = endByHandle.get(s.ehandle);
      if (!Number.isFinite(end) || end <= s.time) end = s.time + (kind === 'obs' ? 360 : 480);
      const [x, y] = wardWorld(s.x, s.y);
      wards.push({ t: s.time, end, kind, team: players[i].team, p: i, x, y });
    }
  }
}
wards.sort((a, b) => a.t - b.t || a.p - b.p);

const pack = {
  format: 'vscl-dota-replay', version: 1, generatedAt: new Date().toISOString(),
  source: 'Valve .dem replay via Manta + OpenDota metadata',
  matchId: Number(match.match_id) || Number(matchId), duration: match.duration, tickRate: 30, sampleRate: 5,
  map: 'dota2', patch: match.patch, radiantWin: !!match.radiant_win, radiantScore: match.radiant_score, direScore: match.dire_score,
  firstBloodTime: match.first_blood_time, startTime: match.start_time, leagueId: match.leagueid,
  radiantName: args.radiant || (match.radiant_name || '').trim() || 'Radiant',
  direName: args.dire || (match.dire_name || '').trim() || 'Dire',
  players, times: tracksRaw.times,
  tracks: tracksRaw.tracks.map((t) => ({
    heroId: t.heroId, x: t.x, y: t.y, hp: t.hp, mhp: t.mhp, mp: t.mp, lvl: t.lvl, alive: t.alive,
    items: t.items || [], abilities: t.abilities || []
  })),
  buildings: tracksRaw.buildings || [],
  events: { kills, objectives, fights, wards },
  series: { goldAdv: match.radiant_gold_adv || [], xpAdv: match.radiant_xp_adv || [] }
};

const outDir = path.join(root, 'dota-replays');
fs.mkdirSync(outDir, { recursive: true });
const outFile = path.join(outDir, `${matchId}.json.gz`);
const json = JSON.stringify(pack);
const gz = zlib.gzipSync(Buffer.from(json), { level: 9 });
fs.writeFileSync(outFile, gz);
console.log(`Wrote ${outFile} (${gz.length} bytes; ${pack.times.length} samples, ${players.length} heroes, ${kills.length} kills, ${objectives.length} objectives, ${fights.length} fights, ${wards.length} wards)`);
