import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";

const defaultLibrary = new URL("../../paradisegames/UnityProject/WebGames/Library.json", import.meta.url);
const indexPath = new URL("../index.html", import.meta.url);
const metadataPath = new URL("../catalogue-metadata.json", import.meta.url);
const categories = ["Platforming", "Physics", "Driving & flying", "Puzzle & adventure"];
const sectionIds = new Set(["main", "games", "downloads", "how", "rehearsal"]);
const escapeHtml = text => text.replace(/[&<>"']/g, character =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);
const isText = value => typeof value === "string" && Boolean(value.trim());

function replaceSection(html, name, replacement) {
  const start = `<!-- ${name}:start -->`;
  const end = `<!-- ${name}:end -->`;
  const first = html.indexOf(start);
  const last = html.indexOf(end);
  if (first === -1 || last < first || first !== html.lastIndexOf(start) || last !== html.lastIndexOf(end))
    throw new Error(`Expected exactly one pair of markers for ${name}`);
  return html.slice(0, first + start.length) + replacement + html.slice(last);
}

function installerUrl(value, folder) {
  if (value === undefined) return undefined;
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`Invalid Windows installer URL for ${folder}`);
  }
  if (url.protocol !== "https:" || url.username || url.password)
    throw new Error(`Windows installer for ${folder} must be an HTTPS URL without credentials`);
  return url.href;
}

function mergeGames(library, metadata) {
  if (!Array.isArray(library) || !metadata || Array.isArray(metadata))
    throw new Error("Expected a library array and public metadata by folder");

  // Carpet's launcher entry lives outside the shared library.
  const entries = new Map([["Carpet", { title: metadata.Carpet?.title, description: metadata.Carpet?.description, released: true }]]);
  const seenFolders = new Set(["carpet"]);
  for (const game of library) {
    const folder = game?.folder;
    if (!isText(folder) || !/^[A-Za-z0-9]+$/.test(folder) || seenFolders.has(folder.toLowerCase()))
      throw new Error(`Missing or duplicate library folder: ${folder}`);
    entries.set(folder, game);
    seenFolders.add(folder.toLowerCase());
  }

  for (const folder of entries.keys()) {
    if (!Object.hasOwn(metadata, folder)) throw new Error(`Missing public metadata for ${folder}`);
  }

  const seenIds = new Set(sectionIds);
  return Object.entries(metadata).map(([folder, publicGame]) => {
    const entry = entries.get(folder);
    if (!entry) throw new Error(`Unknown library folder in public metadata: ${folder}`);
    const { title, description } = entry;
    const { id, category, mark, image, rehearsal } = publicGame;
    if (!isText(id) || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) || seenIds.has(id))
      throw new Error(`Invalid or duplicate public ID for ${folder}`);
    if (!isText(title) || !isText(description) || !categories.includes(category) || !isText(mark) ||
        (image !== undefined && !/^\.\/art\/[a-z0-9-]+\.(jpg|webp)$/.test(image)) ||
        (rehearsal !== undefined && !isText(rehearsal)))
      throw new Error(`Invalid public catalogue fields for ${folder}`);
    seenIds.add(id);

    return { id, title, description, category, mark, image, rehearsal, ready: entry.released === true,
      windowsInstallerUrl: installerUrl(publicGame.windowsInstallerUrl, folder) };
  });
}

function featuredCard(game) {
  const { id } = game;
  const installer = game.windowsInstallerUrl
    ? ` data-windows-installer-url="${escapeHtml(game.windowsInstallerUrl)}"`
    : "";
  const rehearsal = game.rehearsal ? ` data-rehearsal="${escapeHtml(game.rehearsal)}"` : "";
  const availability = installer ? "Public Windows launcher available." : "Public launcher download pending.";
  const artwork = game.image
    ? `<img src="${escapeHtml(game.image)}" alt="" width="960" height="600" loading="lazy" decoding="async">`
    : `<span class="game-card__mark">${escapeHtml(game.mark)}</span>`;
  const artClass = game.image ? "game-card__art" : "game-card__art game-card__art--text";
  return `        <a id="${id}" href="#${id}" data-game="${id}"${installer}${rehearsal} class="game-card game-card--ready" aria-labelledby="game-title-${id}" aria-describedby="game-description-${id} game-availability-${id}">
          <span class="${artClass}" aria-hidden="true">${artwork}</span>
          <span class="game-card__body">
            <span class="game-card__category">${escapeHtml(game.category)}</span>
            <span id="game-title-${id}" class="game-card__title">${escapeHtml(game.title)}</span>
            <span id="game-description-${id}" class="game-card__description">${escapeHtml(game.description)}</span>
            <span id="game-availability-${id}" class="game-card__description game-card__availability">${availability}</span>
            <span class="game-card__arrow" aria-hidden="true">↗</span>
          </span>
        </a>`;
}

export function syncCatalogue(html, library, metadata) {
  const games = mergeGames(library, metadata);
  const featured = games.filter(game => game.ready);
  const development = games.filter(game => !game.ready).map(({ id, title, category, description, mark, image }) =>
    ({ id, title, category, description, mark, image }));
  const downloads = featured.filter(game => game.windowsInstallerUrl);
  // Embed both sections in the same HTML revision to keep promotions atomic across cached clients.
  const json = development.map(game => "        " + JSON.stringify(game).replaceAll("<", "\\u003c")).join(",\n");
  html = replaceSection(html, "featured-games", `\n${featured.map(featuredCard).join("\n")}\n        `);
  html = replaceSection(html, "development-games", `\n      <script type="application/json" id="development-games">[\n${json}\n      ]</script>\n      `);
  html = replaceSection(html, "ready-count", String(featured.length));
  html = replaceSection(html, "download-intro", downloads.length
    ? "Choose an available Windows build below. Check the launcher and LIVE feed requirements for your platform."
    : "Public installer downloads haven’t been posted. Here’s what you’ll need when they’re available.");
  return replaceSection(html, "windows-downloads", downloads.length
    ? downloads.map(game => `<p class="release-status"><a href="${escapeHtml(game.windowsInstallerUrl)}">Download ${escapeHtml(game.title)} for Windows</a></p>`).join("")
    : '<p class="release-status">Public download pending</p>');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { values } = parseArgs({ options: { check: { type: "boolean" }, library: { type: "string" } } });
  const html = await readFile(indexPath, "utf8");
  const library = JSON.parse(await readFile(values.library ?? defaultLibrary, "utf8"));
  const metadata = JSON.parse(await readFile(metadataPath, "utf8"));
  const generated = syncCatalogue(html, library, metadata);
  if (values.check) {
    if (generated !== html) throw new Error("The public catalogue is out of date. Run node scripts/sync-catalogue.mjs");
    console.log("Public catalogue is up to date.");
  } else {
    await writeFile(indexPath, generated);
  }
}
