// Tests for project #1, US-4 (loading.js).
// In your project: node --test projet-1-us4.test.js — in the week folder: npx vitest run projet-1-us4.test.js
// Only loading.js is tested; the display (app.js) is checked in the browser.
// No test uses the network: fetch is replaced by a fake one, written below.
// This file works in two places: in the week folder (next to projet-1/) and at the root of your project.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

// Vitest in the week folder, the test runner of Node in your project (where Vitest is not installed).
const { test } = process.env.VITEST ? await import('vitest') : await import('node:test');

// Finds the folder of loading.js: projet-1/ in the week folder, or this folder in your project.
function projectFolder(base) {
  const inWeek = path.join(base, 'projet-1');
  return fs.existsSync(path.join(inWeek, 'loading.js')) ? inWeek : base;
}

const dir = projectFolder(process.env.EXERCISES_DIR || import.meta.dirname);
const { loadMuseums } = await import(pathToFileURL(path.join(dir, 'loading.js')).href);

const TWO_MUSEUMS = [
  { Identifiant: 'M0194', Nom_officiel: 'musée de Dinan', Ville: 'Dinan' },
  { Identifiant: 'M0199', Nom_officiel: 'musée de la pêche', Ville: 'Concarneau' },
];

// A fake fetch: it answers at once, with this status and this body, like the real one would.
// An error answer is HTML, not data: reading it with json() fails, like with a real server.
function replaceFetch(status, body) {
  globalThis.fetch = async () => ({
    ok: status >= 200 && status < 300,
    status,
    json: async () => {
      if (status >= 300) {
        throw new SyntaxError('Unexpected token \'<\', "<!DOCTYPE "... is not valid JSON');
      }
      return body;
    },
  });
}

test('loadMuseums : renvoie le tableau data de la réponse', async () => {
  replaceFetch(200, { data: TWO_MUSEUMS, links: {}, meta: { total: 2 } });
  assert.deepEqual(await loadMuseums('https://exemple.test/musees'), TWO_MUSEUMS);
});

test("loadMuseums : une réponse 404 donne null", async () => {
  replaceFetch(404, null);
  assert.equal(await loadMuseums('https://exemple.test/absent'), null);
});

test("loadMuseums : une réponse 500 donne null", async () => {
  replaceFetch(500, null);
  assert.equal(await loadMuseums('https://exemple.test/musees'), null);
});
