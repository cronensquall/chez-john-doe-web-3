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

    // US-08 : la disponibilité
    //   stocks n'a pas encore ce plat → les stocks sont en cours de chargement
    //   quantite === null             → le stock n'a pas pu être chargé
    const quantite = stocks.get(id);
    const epuise = quantite === 0;
    let texteStock = "Chargement du stock…";
    if (epuise) {
      texteStock = "Épuisé";
      li.classList.add("plat--epuise");
    } else if (stocks.has(id)) {
      texteStock =
        quantite === null ? "Stock inconnu" : `${quantite} disponibles`;
    }

    li.innerHTML = `
      <h3 class="plat__nom">${nom}</h3>
      <span class="plat__categorie">${categorie}</span>
      <span class="plat__prix">${formaterPrix(prix)}</span>
      <span class="plat__stock">${texteStock}</span>
      <button data-id="${id}" ${epuise ? "disabled" : ""}>Ajouter</button>
    `;

    liste.appendChild(li);
  }
}

// ---------------------------------------------------------------------------
export function afficherChargement() {
  effacerEtat();
  zoneEtat.textContent = "Chargement…";
}

export function cacherChargement() {
  if (!zoneEtat.classList.contains("etat--erreur")) effacerEtat();
}

export function afficherErreur(message, reessayer) {
  effacerEtat();
  zoneEtat.textContent = message;
  zoneEtat.classList.add("etat--erreur");

  const bouton = document.createElement("button");
  bouton.textContent = "Réessayer";
  bouton.addEventListener("click", reessayer);
  zoneEtat.append(" ", bouton);
}

export function effacerEtat() {
  zoneEtat.textContent = "";
  zoneEtat.classList.remove("etat--erreur");
}

// ---------------------------------------------------------------------------
// US-06 : remplirCategories(categories)
//   Ajoute une <option value="…"> par catégorie dans selectCategorie
//   (l'option « Toutes les catégories » est déjà dans le HTML).
//
// export function remplirCategories(categories) { … }
