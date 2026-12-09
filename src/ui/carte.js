// L'affichage de la carte : ce fichier construit le HTML des plats.

// Les éléments de la page (voir index.html). (Fournis.)
export const liste = document.querySelector("#liste-plats");
export const zoneEtat = document.querySelector("#etat-carte");
export const champRecherche = document.querySelector("#recherche");
export const selectCategorie = document.querySelector("#filtre-categorie");
export const selectTri = document.querySelector("#tri");
import { formaterPrix } from "../metier/carte.js";

export function afficherPlats(plats, stocks = new Map()) {
  liste.innerHTML = "";
  
  if (plats.length === 0) {
    liste.innerHTML = "<li>Aucun plat trouvé</li>";
    return;
  }
  
  for (const plat of plats) {
    const { id, nom, categorie, prix } = plat;
    
    const li = document.createElement("li");
    li.className = "plat";
    
    li.innerHTML = `
      <h3 class="plat__nom">${nom}</h3>
      <span class="plat__categorie">${categorie}</span>
      <span class="plat__prix">${formaterPrix(prix)}</span>
      <span class="plat__stock"></span>
      <button data-id="${id}">Ajouter</button>
    `;
    
    liste.appendChild(li);
  }
}
//
//   US-08 : stocks est une Map id → quantite (ou undefined si le stock n'a pas pu être chargé).
//     quantite === 0     → texte « Épuisé », classe "plat--epuise" sur le <li>, bouton disabled
//     quantite inconnue  → texte « Stock inconnu »   (pensez à ??)
//     sinon              → texte « 12 disponibles »
//
// export function afficherPlats(plats, stocks = new Map()) { … }

// ---------------------------------------------------------------------------
// US-05 : afficherChargement() / afficherErreur(message, reessayer) / effacerEtat()
//   - afficherChargement : écrit « Chargement… » dans zoneEtat.
//   - afficherErreur : écrit le message dans zoneEtat (ajoutez la classe "etat--erreur")
//     et un bouton « Réessayer » qui appelle la fonction reessayer au clic.
//   - effacerEtat : vide zoneEtat et retire la classe "etat--erreur".
//
// export function afficherChargement() { … }
// export function afficherErreur(message, reessayer) { … }
// export function effacerEtat() { … }

// ---------------------------------------------------------------------------
// US-06 : remplirCategories(categories)
//   Ajoute une <option value="…"> par catégorie dans selectCategorie
//   (l'option « Toutes les catégories » est déjà dans le HTML).
//
// export function remplirCategories(categories) { … }
