// Les appels au serveur d'entraînement.
// Toutes les requêtes de l'application passent par ce fichier.

// L'adresse de l'API. Grâce au proxy de Vite (US-03), "/api" suffit.
// US-16 : remplacer par import.meta.env.VITE_API_URL ?? "/api"
export const API = "/api";

// Une erreur HTTP (404, 400, 500…) : on garde le statut et les détails envoyés par le serveur.
// (Fournie : c'est celle du sous-module 2.)
export class ErreurHttp extends Error {
  constructor(statut, message, details = []) {
    super(message);
    this.name = "ErreurHttp";
    this.statut = statut;
    this.details = details;
  }
}

// ---------------------------------------------------------------------------
// US-03 : obtenirJSON(url, options)
export async function obtenirJSON(url, options = {}) {
  const reponse = await fetch(url, options);

  if (!reponse.ok) {
    const corps = await reponse.json().catch(() => ({}));
    const { erreur = `Erreur HTTP ${reponse.status}`, details = [] } = corps;
    throw new ErreurHttp(reponse.status, erreur, details);
  }

  return reponse.json();
}

// ---------------------------------------------------------------------------
// US-05 : messagePourUtilisateur(erreur)
export function messagePourUtilisateur(erreur) {
  if (erreur instanceof ErreurHttp) {
    if (erreur.statut === 404) return "Plat introuvable";
    if (erreur.statut >= 500)
      return "Le service a un problème, réessayez plus tard";
    return `Erreur ${erreur.statut} : ${erreur.message}`;
  }
  if (erreur instanceof SyntaxError) return "Réponse illisible du serveur";
  if (erreur instanceof TypeError) return "Impossible de joindre le serveur";
  return "Une erreur inattendue est survenue";
}

// ---------------------------------------------------------------------------
// US-14 : envoyerJSON(url, donnees, options)
//   - envoie donnees en POST, au format JSON :
//       method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(donnees)
//   - réutilise obtenirJSON pour la gestion des erreurs.
//
// export async function envoyerJSON(url, donnees, options = {}) {
//   …
// }
