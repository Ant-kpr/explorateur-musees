// Project #1 — the logic: it computes, it never touches the page (no document here).
// Tested by projet-1.test.js (node --test projet-1.test.js).
// A museum is an object of the data set: { Identifiant, Nom_officiel, Ville, Departement, … }.

// US-1 — museumLabel(museum) renvoie « nom - ville » : 'musée de Dinan - Dinan'.
// Le tiret est le signe moins du clavier (-), entouré de deux espaces.
export function museumLabel({Nom_officiel: name, Ville: city}) {
  return `${name} - ${city}`;
}

// US-2 — searchMuseums(museums, query) renvoie un NOUVEAU tableau : les musées dont le nom
// OU la ville contient query, sans tenir compte des majuscules ni des espaces autour.
// Une recherche vide ('' ou '   ') renvoie une copie de tous les musées.
export function searchMuseums(museums, query = '') {
  const cleanQuery = query.trim().toLowerCase();

  if (cleanQuery === '') {
    return [...museums];
  }

  return museums.filter((museum) => {
    const name = (museum.Nom_officiel || '').toLowerCase();
    const city = (museum.Ville || '').toLowerCase();
    const department = (museum.Departement || '').toLowerCase();
    return name.includes(cleanQuery) || city.includes(cleanQuery) || department.includes(cleanQuery);
  });
}

// US-3 — findMuseum(museums, id) renvoie le musée dont l'Identifiant vaut id, ou undefined.
export function findMuseum(museums, id) {
  return museums.find((museum) => museum.Identifiant === id);
}

// Palier 3 — countByDepartment(museums) renvoie un objet : le nombre de musées par département.
// Exemple : { 'Finistère': 13, 'Morbihan': 10, … }. Un tableau vide donne {}.
export function countByDepartment(museums) {
  return museums.reduce((counts, museum) => {
    const dept = museum.Departement;
    if (dept) {
      counts[dept] = (counts[dept] || 0) + 1;
    }
    return counts;
  }, {});
}
// T1 : le compteur, par exemple '12 musées sur 34'
export function resultSummary(shownCount, totalCount) {
  // Aucun musée : le message de US-2
  if (shownCount === 0) {
    // return renvoie le texte et arrete la fonction
    return 'Aucun musée ne correspond.';
  }
  // Un seul musée : le singulier
  if (shownCount === 1) {
    // Gabarit de texte : le total se place dans le texte
    return `1 musée sur ${totalCount}`;
  }
  // Plusieurs musées : le pluriel
  return `${shownCount} musées sur ${totalCount}`;
}

export function toggleFavorite(favorites, id) {
  if (favorites.includes(id)) {
    return favorites.filter((favorite) => favorite !== id);
  }
  return [...favorites, id];
}

export function favoritesLabel(count) {
  if (count === 0) return 'Aucun favori';
  if (count === 1) return '1 favori';
  return `${count} favoris`;
}

export function sortByName(museums, order = 'asc') {
  return [...museums].sort((a, b) => {
    const comparison = a.Nom_officiel.localeCompare(b.Nom_officiel, 'fr');
    return order === 'desc' ? -comparison : comparison;
  });
}