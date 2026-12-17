// Project #1 — US-7: the favourites stay after a reload. No document and no localStorage here.
// Copy this file at the root of your project (explorateur-musees), next to logic.js.
// Tested by projet-1-us7.test.js (in your project: node --test projet-1-us7.test.js).

// La clé du projet dans localStorage (une clé par site)
export const FAVORITES_KEY = 'explorateur-musees-favoris';

// US-7 — readFavorites(text) reçoit ce que renvoie localStorage.getItem : un texte JSON, ou null.
// Elle renvoie toujours un tableau : [] si rien n'est enregistré, le tableau du texte JSON sinon,
// et [] si le texte n'est pas du JSON (try / catch).
// (Écrite avec le groupe, pendant le pas à pas.)
export function readFavorites(text) {
  // TODO: replace the line below with your code.
   // Rien d'enregistré : getItem a renvoyé null
  if (text === null) {
    // Un tableau vide : aucun favori
    return [];
  }
  // try : JSON.parse peut échouer sur un texte abîmé
  try {
    // JSON.parse : le texte redevient un tableau
    return JSON.parse(text);
  } catch (error) {
    // Pour le développeur : la cause, dans la console
    console.error(error);
    // Texte abîmé : on repart sans favori
    return [];
  }
}
