export function museumLabel({Nom_officiel: name, Ville: city}) {
  return `${name} - ${city}`;
}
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

export function findMuseum(museums, id) {
  return museums.find((museum) => museum.Identifiant === id);
}

export function countByDepartment(museums) {
  return museums.reduce((counts, museum) => {
    const dept = museum.Departement;
    if (dept) {
      counts[dept] = (counts[dept] || 0) + 1;
    }
    return counts;
  }, {});
}
export function resultSummary(shownCount, totalCount) {
  if (shownCount === 0) {
    return 'Aucun musée ne correspond.';
  }
  if (shownCount === 1) {
    return `1 musée sur ${totalCount}`;
  }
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