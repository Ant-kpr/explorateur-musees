// Tests for project #1, US-7 (favorites.js).
// In your project: node --test projet-1-us7.test.js — in the week folder: npx vitest run projet-1-us7.test.js
// Only favorites.js is tested; the display (app.js) is checked in the browser.
// This file works in two places: in the week folder (next to projet-1/) and at the root of your project.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

// Vitest in the week folder, the test runner of Node in your project (where Vitest is not installed).
const { test } = process.env.VITEST ? await import('vitest') : await import('node:test');

// Finds the folder of favorites.js: projet-1/ in the week folder, or this folder in your project.
function projectFolder(base) {
  const inWeek = path.join(base, 'projet-1');
  return fs.existsSync(path.join(inWeek, 'favorites.js')) ? inWeek : base;
}

const dir = projectFolder(process.env.EXERCISES_DIR || import.meta.dirname);
const { readFavorites } = await import(pathToFileURL(path.join(dir, 'favorites.js')).href);

test('readFavorites : null (rien d\'enregistré) donne un tableau vide', () => {
  assert.deepEqual(readFavorites(null), []);
});

test('readFavorites : un texte JSON redevient un tableau', () => {
  assert.deepEqual(readFavorites('["M0194","M0199"]'), ['M0194', 'M0199']);
});

test('readFavorites : un texte abîmé donne un tableau vide, sans erreur', () => {
  assert.deepEqual(readFavorites('M0194,M0199'), []);
});
