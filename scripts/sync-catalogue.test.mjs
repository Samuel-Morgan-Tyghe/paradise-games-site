import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { syncCatalogue } from "./sync-catalogue.mjs";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
const library = JSON.parse(await readFile(new URL("../../paradisegames/UnityProject/WebGames/Library.json", import.meta.url), "utf8"));
const metadata = JSON.parse(await readFile(new URL("../catalogue-metadata.json", import.meta.url), "utf8"));

function catalogue(rendered) {
  return {
    ready: Array.from(rendered.matchAll(/<a id="([^"]+)" href="#\1"[^>]+class="game-card game-card--ready"/g), match => match[1]),
    development: JSON.parse(rendered.match(/<script type="application\/json" id="development-games">([\s\S]*?)<\/script>/)[1]),
  };
}

test("the checked-in catalogue matches the launcher release flags", () => {
  const rendered = syncCatalogue(html, library, metadata);
  assert.equal(rendered, html);
  const { ready, development } = catalogue(rendered);
  const released = new Set(["Carpet", ...library.filter(entry => entry.released === true).map(entry => entry.folder)]);
  const ids = Object.entries(metadata);
  assert.deepEqual(ready, ids.filter(([folder]) => released.has(folder)).map(([, game]) => game.id));
  assert.deepEqual(development.map(game => game.id),
    ids.filter(([folder]) => !released.has(folder)).map(([, game]) => game.id));
});

test("promoting and demoting a title moves its stable slug once, independent of its display name", () => {
  const baselineLibrary = library.map(entry => entry.folder === "FloorIsSoup" ? { ...entry, released: false } : entry);
  const pendingMetadata = { ...metadata, FloorIsSoup: { ...metadata.FloorIsSoup, windowsInstallerUrl: undefined } };
  const baseline = syncCatalogue(html, baselineLibrary, pendingMetadata);
  const expected = catalogue(baseline);
  const promotedLibrary = baselineLibrary.map(entry => entry.folder === "FloorIsSoup"
    ? { ...entry, released: true, title: "The Floor Is Soup & Friends" }
    : entry);
  const promoted = syncCatalogue(html, promotedLibrary, pendingMetadata);
  assert.ok(promoted.includes(`<!-- ready-count:start -->${expected.ready.length + 1}<!-- ready-count:end -->`));
  assert.match(promoted, /The Floor Is Soup &amp; Friends/);
  assert.match(promoted, /game-availability-the-floor-is-soup"[^>]*>Public launcher download pending/);
  assert.equal(catalogue(promoted).ready.filter(id => id === "the-floor-is-soup").length, 1);
  assert.deepEqual(catalogue(promoted).development, expected.development.filter(game => game.id !== "the-floor-is-soup"));
  assert.equal(syncCatalogue(promoted, baselineLibrary, pendingMetadata), baseline);
});

test("a configured Windows installer is shown only when its title is ready", () => {
  const installer = "https://downloads.example.invalid/HighVoltage.exe?platform=windows&format=setup";
  const baseline = library.map(entry => entry.folder === "HighVoltage" ? { ...entry, released: false } : entry);
  const configured = { ...metadata, HighVoltage: { ...metadata.HighVoltage, windowsInstallerUrl: installer },
    Carpet: { ...metadata.Carpet, windowsInstallerUrl: undefined } };
  assert.doesNotMatch(syncCatalogue(html, baseline, configured), /Download High Voltage for Windows/);
  const promoted = library.map(entry => entry.folder === "HighVoltage" ? { ...entry, released: true } : entry);
  const rendered = syncCatalogue(html, promoted, configured);
  assert.match(rendered, /data-windows-installer-url="https:\/\/downloads\.example\.invalid\/HighVoltage\.exe\?platform=windows&amp;format=setup"/);
  assert.match(rendered, /Download High Voltage for Windows/);
  assert.match(rendered, /game-availability-high-voltage"[^>]*>Public Windows launcher available/);
  assert.match(rendered, /game-availability-dont-touch-the-carpet"[^>]*>Public launcher download pending/);
  assert.doesNotMatch(rendered, /purchase|buy now/i);
});

test("malformed URLs and duplicate public slugs fail the sync", () => {
  assert.throws(() => syncCatalogue(html, library, {
    ...metadata, Skybreak: { ...metadata.Skybreak, windowsInstallerUrl: "http://downloads.example.invalid/Setup.exe" },
  }), /HTTPS URL without credentials/);
  assert.throws(() => syncCatalogue(html, library, {
    ...metadata, Skybreak: { ...metadata.Skybreak, id: metadata.Carpet.id },
  }), /duplicate public ID/);
});
