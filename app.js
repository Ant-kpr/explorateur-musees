
// Project #1 — the display: it reads and writes the page. Checked in the browser, not by the tests.
// The two import lines are already written: they bring the data and the functions of logic.js
// (modules are explained in week 10). Open the page with Live Preview, never with a double click.
// api.js construit l'adresse de la requête
import { MUSEUMS } from './data/musees-bretagne.js';
import { buildMuseumsUrl } from './api.js';
// favorites.js relit les favoris enregistrés (US-7)
import { FAVORITES_KEY, readFavorites } from './favorites.js';
// loading.js demande les musées à cette adresse
import { loadMuseums } from './loading.js';
import {
  museumLabel,
  searchMuseums,
  findMuseum,
  resultSummary,
  toggleFavorite,
  favoritesLabel,
  sortByName,
  countByDepartment
} from './logic.js';

// Le tableau des musées : vide avant la réponse
let museums = [];
let favorites = readFavorites(localStorage.getItem(FAVORITES_KEY));
let chosenButton = null;
let sortOrder = '';

// Les éléments de la page
const summary = document.querySelector('#resume');
const list = document.querySelector('#liste');
const form = document.querySelector('#recherche');
const searchInput = document.querySelector('#champ-recherche');
const departmentSelect = document.querySelector('#departement');
const sortButton = document.querySelector('#tri');
const clearButton = document.querySelector('#effacer');
const favoritesSummary = document.querySelector('#favoris');
const stateBox = document.querySelector('#etat');
const departmentSummary = document.querySelector('#comptage');

// US-1 — la liste (live coding du jeudi) :
// TODO 1 : sélectionnez le résumé (#resume) et la liste (#liste).
// TODO 2 : dans le résumé, écrivez « 34 musées » avec museums.length et textContent.
// TODO 3 : pour chaque musée (for...of), créez un <li>, mettez-y museumLabel(museum)
//          avec textContent, puis ajoutez-le à la liste (append).

function choose(button) {
  if (chosenButton !== null) {
    chosenButton.classList.remove('choisi');
  }

  chosenButton = button;
  button.classList.add('choisi');
}

function showDetail(id, detailBox) {
  const museum = findMuseum(museums, id);

  detailBox.replaceChildren();

  if (!museum) return;

  const title = document.createElement('h2');
  title.textContent = museum.Nom_officiel;
  detailBox.append(title);

  const information = [
    ['Ville', museum.Ville],
    ['Département', museum.Departement],
    ['Adresse', museum.Adresse],
    ['Téléphone', museum.Telephone],
    ['Domaine thématique', museum.Domaine_thematique]
  ];

  for (const [label, value] of information) {
    const paragraph = document.createElement('p');
    paragraph.textContent = `${label} : ${value || 'Non renseigné'}`;
    detailBox.append(paragraph);
  }
}

function showMuseums(displayedMuseums) {
  list.replaceChildren();
  chosenButton = null;

  // Le compteur affiche le nombre de résultats
  summary.textContent = resultSummary(displayedMuseums.length, museums.length);

  for (const museum of displayedMuseums) {
    const item = document.createElement('li');

    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = museumLabel(museum);

    const detailBox = document.createElement('div');
    detailBox.classList.add('detail');

    button.addEventListener('click', () => {
  if (chosenButton === button) {
    detailBox.replaceChildren();
    button.classList.remove('choisi');
    chosenButton = null;
    return;
  }

  showDetail(museum.Identifiant, detailBox);
  choose(button);
});

    const favoriteButton = document.createElement('button');
    favoriteButton.type = 'button';
    favoriteButton.classList.add('favori');

    favoriteButton.textContent = favorites.includes(museum.Identifiant)
      ? 'Retirer des favoris'
      : 'Ajouter aux favoris';

    favoriteButton.addEventListener('click', () => {
      favorites = toggleFavorite(favorites, museum.Identifiant);
      // US-7 : le tableau en JSON, rangé sous la clé du projet
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
      favoriteButton.textContent = favorites.includes(museum.Identifiant)
        ? 'Retirer des favoris'
        : 'Ajouter aux favoris';

      favoritesSummary.textContent = favoritesLabel(favorites.length);
    });

    item.append(button, favoriteButton, detailBox);
    list.append(item);
  }
}

// Met à jour la liste selon la recherche, le département et le tri
function updateSearch() {
  let displayedMuseums = searchMuseums(museums, searchInput.value);

  if (departmentSelect.value !== '') {
    displayedMuseums = displayedMuseums.filter(
      (museum) => museum.Departement === departmentSelect.value
    );
  }

  if (sortOrder !== '') {
    displayedMuseums = sortByName(displayedMuseums, sortOrder);
  }

  showMuseums(displayedMuseums);
}

// Met à jour les départements à partir des musées reçus
function updateDepartments() {
  const counts = countByDepartment(museums);
  const departments = Object.keys(counts).sort((a, b) => a.localeCompare(b, 'fr'));

  departmentSelect.replaceChildren();

  const defaultOption = document.createElement('option');
  defaultOption.value = '';
  defaultOption.textContent = 'Tous les départements';
  departmentSelect.append(defaultOption);

  for (const department of departments) {
    const option = document.createElement('option');
    option.value = department;
    option.textContent = department;
    departmentSelect.append(option);
  }
  departmentSummary.textContent = departments.map((department) => `${department} : ${counts[department]}`).join(' · ');
}

// T2 : le bouton qui efface la recherche
// Au clic : on vide le champ et on affiche tout
clearButton.addEventListener('click', () => {
  // Le champ redevient vide
  searchInput.value = '';
  departmentSelect.value = '';
  sortOrder = '';
  sortButton.textContent = 'Trier de A à Z';

  // La liste complète, comme au chargement
  updateSearch();
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  updateSearch();
});

searchInput.addEventListener('input', updateSearch);
departmentSelect.addEventListener('change', updateSearch);

sortButton.addEventListener('click', () => {
  sortOrder = sortOrder === 'asc' ? 'desc' : 'asc';

  sortButton.textContent = sortOrder === 'asc'
    ? 'Trier de Z à A'
    : 'Trier de A à Z';

  updateSearch();
});

// Le paragraphe qui dit où en est le chargement
async function start() {
  // L'état chargement : le visiteur sait que ça arrive
  stateBox.textContent = 'Chargement des musées...';
  stateBox.hidden = false;
  favoritesSummary.textContent = favoritesLabel(favorites.length);

  // try : si la requête échoue, on saute au catch
  try {
    // await : on attend les musées, sans bloquer la page
    const received = await loadMuseums(buildMuseumsUrl());

    // null : le serveur a répondu par une erreur
    if (!Array.isArray(received)) {
      // Un message clair pour le visiteur
      stateBox.textContent = 'Serveur en panne. Affichage de la copie locale.';
      museums = MUSEUMS;
      updateDepartments();
      updateSearch();
      return;
    }

    // On garde les musées reçus
    museums = received;

    // On prépare les départements
    updateDepartments();

    // Le compteur des favoris
    favoritesSummary.textContent = favoritesLabel(favorites.length);

    // L'état succès : le message disparaît
    stateBox.hidden = true;

    // La liste, avec les musées reçus
    updateSearch();
  } catch (error) {
    // Pour le développeur : la cause, dans la console
    console.error(error);

    // Pas de réponse : un message clair
    stateBox.textContent = 'Pas de connexion à l’API. Affichage de la copie locale.';
    museums = MUSEUMS;
    updateDepartments();
    updateSearch();
  }
}

// Au chargement de la page : on lance la demande
start();
