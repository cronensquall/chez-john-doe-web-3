// Le point d'entrée de l'application : il relie les données (api, metier) et l'affichage (ui).
// Chaque membre du groupe complète la partie de sa user story.
// Conseil : faites un « git pull » avant de modifier ce fichier, pour limiter les conflits.

import "./style.css";

// Décommentez les imports au fur et à mesure des user stories :
import { API, obtenirJSON, messagePourUtilisateur } from "./api/client.js";

// import { listerCategories, filtrerParCategorie } from "./metier/carte.js"; // US-06
import { trierPlats, garderPlatsTrouves } from "./metier/carte.js";
import { creerPanier } from "./metier/panier.js";
// import { sauvegarderPanier, chargerPanier } from "./metier/stockage.js";
import * as uiCarte from "./ui/carte.js";
// import * as uiPanier from "./ui/panier.js";

// ---------------------------------------------------------------------------
// L'état de l'application
// ---------------------------------------------------------------------------
let plats = []; // la carte complète, telle que reçue du serveur
let stocks = new Map(); // id → quantité, ou null si le stock n'a pas pu être chargé (US-08)
const panier = creerPanier(); // US-11 ; US-13 : creerPanier(chargerPanier())
let idsTrouves = null; // US-09 : Set des id trouvés par la recherche, ou null sans recherche

// ---------------------------------------------------------------------------
// US-04 et US-05 : charger la carte
// ---------------------------------------------------------------------------
async function chargerCarte() {
  uiCarte.afficherChargement();
  try {
    plats = await obtenirJSON(`${API}/plats`);
    uiCarte.afficherPlats(plats);
    chargerStocks();
  } catch (erreur) {
    uiCarte.afficherErreur(messagePourUtilisateur(erreur), chargerCarte);
  } finally {
    uiCarte.cacherChargement();
  }
}

// ---------------------------------------------------------------------------
// US-06 et US-07 : réafficher selon le filtre et le tri choisis
// ---------------------------------------------------------------------------
function rafraichirCarte() {
  // US-06 : const categorie = uiCarte.selectCategorie.value;
  const critere = uiCarte.selectTri.value;

  const platsTrouves = garderPlatsTrouves(plats, idsTrouves); // US-09
  // US-06 : remplacer platsTrouves par filtrerParCategorie(platsTrouves, categorie)
  const platsFiltres = platsTrouves;
  const platsTries = trierPlats(platsFiltres, critere); // US-07 : trie une copie

  uiCarte.afficherPlats(platsTries, stocks);
}
// uiCarte.selectCategorie.addEventListener("change", rafraichirCarte); // US-06
uiCarte.selectTri.addEventListener("change", rafraichirCarte);

// ---------------------------------------------------------------------------
// US-08 : charger les stocks de tous les plats en même temps
// ---------------------------------------------------------------------------
async function chargerStocks() {
  // Toutes les requêtes partent en même temps ; allSettled attend qu'elles soient
  // toutes terminées, qu'elles aient réussi ou échoué.
  const resultats = await Promise.allSettled(
    plats.map((p) => obtenirJSON(`${API}/stock/${p.id}`)),
  );

  // resultats est dans le même ordre que plats
  stocks = new Map(
    plats.map((plat, i) => {
      const { status, value } = resultats[i];
      return [plat.id, status === "fulfilled" ? value.quantite : null];
    }),
  );

  rafraichirCarte();
}

// ---------------------------------------------------------------------------
// US-09 et US-10 : la recherche
// ---------------------------------------------------------------------------
// let controleur = null; // US-10
async function rechercher() {
  const texte = uiCarte.champRecherche.value.trim();

  // Moins de 2 caractères (ou champ vidé) : la carte complète revient
  if (texte.length < 2) {
    idsTrouves = null;
    rafraichirCarte();
    return;
  }

  try {
    const { resultats } = await obtenirJSON(
      `${API}/recherche?q=${encodeURIComponent(texte)}`,
    );
    // Le serveur ne renvoie que { id, nom, prix } : on garde les id dans un Set
    idsTrouves = new Set(resultats.map(({ id }) => id));
    uiCarte.effacerEtat();
    rafraichirCarte(); // « Aucun plat trouvé » si le Set est vide
  } catch (erreur) {
    uiCarte.afficherErreur(messagePourUtilisateur(erreur), rechercher);
  }
}
uiCarte.champRecherche.addEventListener("input", rechercher);

// ---------------------------------------------------------------------------
// US-11 : le bouton « Ajouter » de chaque plat
//   Un seul écouteur sur la liste (délégation) : on retrouve le bouton cliqué avec
//   evenement.target.closest("button[data-id]")
// ---------------------------------------------------------------------------
uiCarte.liste.addEventListener("click", (evenement) => {
  const bouton = evenement.target.closest("button[data-id]");
  if (!bouton) return; // clic ailleurs que sur un bouton « Ajouter »

  const plat = plats.find((p) => p.id === bouton.dataset.id);
  if (!plat) return;

  panier.ajouter(plat);
  console.log(panier.lignes()); // vérification provisoire (US-11), remplacée par l'US-12
});

// ---------------------------------------------------------------------------
// US-12 : les boutons + / − / ✕ du panier (délégation, avec data-action)
// US-13 : sauvegarder après chaque changement
// ---------------------------------------------------------------------------
// function rafraichirPanier() { … }
// uiPanier.listeLignes.addEventListener("click", (evenement) => { … });

// ---------------------------------------------------------------------------
// US-14 et US-15 : envoyer la commande
// ---------------------------------------------------------------------------
// uiPanier.formulaire.addEventListener("submit", async (evenement) => {
//   evenement.preventDefault();
//   …
// });

// ---------------------------------------------------------------------------
// Démarrage
// ---------------------------------------------------------------------------
chargerCarte();
// rafraichirPanier();
