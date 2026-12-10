// Le point d'entrée de l'application : il relie les données (api, metier) et l'affichage (ui).
// Chaque membre du groupe complète la partie de sa user story.
// Conseil : faites un « git pull » avant de modifier ce fichier, pour limiter les conflits.

import "./style.css";

// Décommentez les imports au fur et à mesure des user stories :
import { API, obtenirJSON, envoyerJSON } from "./api/client.js";
// import { listerCategories, filtrerParCategorie } from "./metier/carte.js"; // US-06
import { trierPlats } from "./metier/carte.js";
import { creerPanier } from "./metier/panier.js";
import { sauvegarderPanier, chargerPanier } from "./metier/stockage.js";
import * as uiCarte from "./ui/carte.js";
import * as uiPanier from "./ui/panier.js";

// ---------------------------------------------------------------------------
// L'état de l'application
// ---------------------------------------------------------------------------
let plats = []; // la carte complète, telle que reçue du serveur
let stocks = new Map(); // id → quantité, ou null si le stock n'a pas pu être chargé (US-08)
const panier = creerPanier(chargerPanier()); // US-11 ; US-13 : creerPanier(chargerPanier())

// ---------------------------------------------------------------------------
// US-04 et US-05 : charger la carte
// ---------------------------------------------------------------------------
async function chargerCarte() {
  try {
    plats = await obtenirJSON(`${API}/plats`);
    uiCarte.afficherPlats(plats);
    chargerStocks(); // US-08 : sans await, la carte s'affiche tout de suite
  } catch (erreur) {
    console.error("Erreur:", erreur);
  }
}

// ---------------------------------------------------------------------------
// US-06 et US-07 : réafficher selon le filtre et le tri choisis
// ---------------------------------------------------------------------------
function rafraichirCarte() {
  // US-06 : const categorie = uiCarte.selectCategorie.value;
  const critere = uiCarte.selectTri.value;

  // US-06 : remplacer plats par filtrerParCategorie(plats, categorie)
  const platsFiltres = plats;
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
// let controleur = null;
// uiCarte.champRecherche.addEventListener("input", async () => { … });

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
  rafraichirPanier(); // vérification provisoire (US-11), remplacée par l'US-12
});

// ---------------------------------------------------------------------------
// US-12 : les boutons + / − / ✕ du panier (délégation, avec data-action)
// US-12 : actualiser l'affichage du panier
function rafraichirPanier() {
  // Actualiser l'affichage du panier
  uiPanier.afficherPanier(
    panier.lignes(),
    panier.total(),
    panier.nombreArticles(),
  );

  // US-13 : sauvegarder le panier
  sauvegarderPanier(panier.lignes());
}
// US-12 : gérer les boutons du panier
uiPanier.listeLignes.addEventListener("click", (evenement) => {
  const bouton = evenement.target.closest("button[data-action]");

  if (!bouton) return;

  const { id, action } = bouton.dataset;

  if (action === "plus") {
    panier.changerQuantite(id, 1);
  } else if (action === "moins") {
    panier.changerQuantite(id, -1);
  } else if (action === "supprimer") {
    panier.retirer(id);
  }

  // Actualiser et sauvegarder le panier
  rafraichirPanier();
});
// US-14 : envoyer la commande
uiPanier.formulaire.addEventListener("submit", async (evenement) => {
  // Empêcher le rechargement de la page
  evenement.preventDefault();

  // Récupérer le nom du client
  const client = document.querySelector("#client").value.trim();

  // Préparer les articles à envoyer
  const lignes = panier.lignes().map((ligne) => ({
    platId: ligne.id,
    quantite: ligne.quantite,
  }));

  // Désactiver le bouton pendant l'envoi
  uiPanier.boutonCommander.disabled = true;

  try {
    // Envoyer la commande au serveur
    await envoyerJSON(`${API}/commandes`, {
      client,
      lignes,
    });

    // Afficher le message de confirmation
    uiPanier.afficherMessage(
      "Votre commande a été enregistrée avec succès !",
      "succes",
    );

    // Vider et actualiser le panier
    panier.vider();
    rafraichirPanier();

    // Réinitialiser le formulaire
    uiPanier.formulaire.reset();
  } catch (erreur) {
    // Gestion provisoire des erreurs
    uiPanier.afficherMessage(erreur.message, "erreur");
  } finally {
    // Réactiver le bouton Commander
    uiPanier.boutonCommander.disabled = false;
  }
});

// ---------------------------------------------------------------------------
// Démarrage
// ---------------------------------------------------------------------------
chargerCarte();
rafraichirPanier();
