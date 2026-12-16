// Adds new Mixcloud uploads to data/releases.json, and removes mixes that were deleted on Mixcloud.
// Existing entries are never changed, so hand edits stay safe. An entry is only removed when
// Mixcloud answers 404 for its own address (a hidden or unlisted upload is kept).
// Usage: node scripts/sync-mixcloud.mjs [--fixture path/to/api-response.json]

import { readFile, writeFile } from "node:fs/promises";

const RELEASES = new URL("../data/releases.json", import.meta.url);
const PLAYLISTS = new URL("../data/playlists.json", import.meta.url);
const ARTISTS = new URL("../data/artists.json", import.meta.url);
const OWNER_SLUG = "bonhomme";

const normalise = (url) => String(url ?? "").trim().toLowerCase().replace(/^http:/, "https:").replace(/\/?$/, "/");

const slugify = (text) => String(text)
  .normalize("NFKD")
  .replace(/[̀-ͯ]/g, "")
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, "-")
  .replace(/^-+|-+$/g, "")
  .slice(0, 80) || "mix";

const duration = (seconds) => {
  const total = Math.round(Number(seconds) || 0);
  if (!total) return "";
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = String(total % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`;
};

const capitalise = (text) => text.replace(/(^|[\s-])(\p{Ll})/gu, (_, gap, letter) => gap + letter.toUpperCase());

const placeFrom = (title) => {
  const match = String(title).match(/@\s*([^,]+)/);
  return match ? capitalise(match[1].trim()) : "";
};

// Mixcloud names look like "Rickyvonmond - Technosunday251026@ntungamo" or "smoothsession 14.10.26 @ Kampala".
// The site shows them as "Technosunday @ Ntungamo": no artist prefix (the artist is shown separately),
// no date (shown separately), place capitalised.
const cleanTitle = (name) => {
  let title = String(name).trim().replace(/^rickyvonmond\s*-\s*/i, "");
  const place = placeFrom(title);
  title = title.replace(/@.*$/, "");
  title = title.replace(/\b\d{1,2}\.\d{1,2}(\.\d{2,4})?\b/g, "").replace(/\d{6}$/, "").replace(/\s{2,}/g, " ").trim();
  title = title.replace(/[\s·|-]+$/u, "").trim();
  title = title.charAt(0).toUpperCase() + title.slice(1);
  return place ? `${title} @ ${place}` : title;
};

async function mixcloudUser() {
  const artists = JSON.parse(await readFile(ARTISTS, "utf8"));
  const owner = artists.find((artist) => artist.slug === OWNER_SLUG);
  const link = (owner?.links ?? []).find((url) => /mixcloud\.com\//i.test(url));
  const user = link?.match(/mixcloud\.com\/([^/?#]+)/i)?.[1];
  if (!user) throw new Error("No Mixcloud link on the bonhomme profile in data/artists.json");
  return user;
}

async function fetchCloudcasts(user, fixture) {
  if (fixture) return JSON.parse(await readFile(fixture, "utf8")).data ?? [];
  const all = [];
  let next = `https://api.mixcloud.com/${encodeURIComponent(user)}/cloudcasts/?limit=100`;
  for (let page = 0; next && page < 20; page += 1) {
    const response = await fetch(next, { headers: { accept: "application/json" } });
    if (!response.ok) throw new Error(`Mixcloud answered ${response.status} for ${next}`);
    const body = await response.json();
    all.push(...(body.data ?? []));
    next = body.paging?.next ?? "";
  }
  return all;
}

// True only when Mixcloud says the upload no longer exists.
async function deletedOnMixcloud(url, user) {
  const path = String(url).match(/mixcloud\.com\/([^/?#]+)\/([^/?#]+)/i);
  if (!path || path[1].toLowerCase() !== user.toLowerCase()) return false;
  const response = await fetch(`https://api.mixcloud.com/${path[1]}/${path[2]}/`, { headers: { accept: "application/json" } });
  return response.status === 404;
}

async function main() {
  const fixtureIndex = process.argv.indexOf("--fixture");
  const fixture = fixtureIndex > -1 ? process.argv[fixtureIndex + 1] : "";
  const user = await mixcloudUser();
  const cloudcasts = await fetchCloudcasts(user, fixture);
  const releases = JSON.parse(await readFile(RELEASES, "utf8"));
  const knownUrls = new Set(releases.map((release) => normalise(release.url)).filter((url) => url !== "/"));
  const knownIds = new Set(releases.map((release) => release.id));

  const added = [];
  for (const cast of cloudcasts) {
    const url = normalise(cast.url);
    if (!cast.url || !cast.name || knownUrls.has(url)) continue;
    let id = slugify(cast.name);
    for (let n = 2; knownIds.has(id); n += 1) id = `${slugify(cast.name)}-${n}`;
    knownIds.add(id);
    knownUrls.add(url);
    added.push({
      id,
      title: cleanTitle(cast.name),
      artists: [OWNER_SLUG],
      alias: "",
      type: "DJ mix",
      date: String(cast.created_time ?? "").slice(0, 10),
      length: duration(cast.audio_length),
      bpm: "",
      genre: cast.tags?.[0]?.name ?? "",
      url: cast.url,
      download: "",
      original_lost: false,
      mood: "",
      place: placeFrom(cast.name),
    });
  }

  // Mixes on this Mixcloud account that are no longer listed: remove them if Mixcloud confirms they are gone.
  const removed = [];
  if (!fixture) {
    for (const release of releases) {
      if (release.type !== "DJ mix" || knownListed(release.url, cloudcasts)) continue;
      if (await deletedOnMixcloud(release.url, user)) removed.push(release);
    }
  }

  if (!added.length && !removed.length) {
    console.log(`No changes on mixcloud.com/${user} (${cloudcasts.length} checked).`);
    return;
  }
  const removedIds = new Set(removed.map((release) => release.id));
  const merged = [...added, ...releases.filter((release) => !removedIds.has(release.id))]
    .sort((a, b) => String(b.date ?? "").localeCompare(String(a.date ?? "")));
  await writeFile(RELEASES, `${JSON.stringify(merged, null, 2)}\n`);

  if (removedIds.size) {
    const playlists = JSON.parse(await readFile(PLAYLISTS, "utf8"));
    const kept = playlists
      .map((playlist) => ({ ...playlist, items: (playlist.items ?? []).filter((id) => !removedIds.has(id)) }))
      .filter((playlist) => playlist.items.length);
    await writeFile(PLAYLISTS, `${JSON.stringify(kept, null, 2)}\n`);
  }

  if (added.length) {
    console.log(`Added ${added.length} new upload(s):`);
    added.forEach((release) => console.log(`- ${release.date} ${release.title}`));
  }
  if (removed.length) {
    console.log(`Removed ${removed.length} mix(es) deleted on Mixcloud:`);
    removed.forEach((release) => console.log(`- ${release.date} ${release.title}`));
  }
}

function knownListed(url, cloudcasts) {
  const target = normalise(url);
  return cloudcasts.some((cast) => normalise(cast.url) === target);
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
