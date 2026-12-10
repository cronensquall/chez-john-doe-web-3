// La sauvegarde du panier dans le navigateur (localStorage).

const CLE = "chez-john-doe:panier";

// US-13 : sauvegarder les lignes du panier
export function sauvegarderPanier(lignes) {
  localStorage.setItem(CLE, JSON.stringify(lignes));
}

// US-13 : récupérer les lignes du panier
export function chargerPanier() {
  try {
    const lignes = JSON.parse(localStorage.getItem(CLE)) ?? [];

    // Vérifier que les données sont bien un tableau
    return Array.isArray(lignes) ? lignes : [];
  } catch {
    // Retourner un panier vide en cas d'erreur
    return [];
  }
}
