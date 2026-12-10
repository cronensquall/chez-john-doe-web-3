// Le panier du client.
// Règle : ce fichier ne touche PAS au DOM.

export function creerPanier(lignesInitiales = []) {
  // Variable privée de la closure
  const contenu = new Map(lignesInitiales.map((ligne) => [ligne.id, ligne]));

  return {
    // US-11 : ajouter un plat
    ajouter(plat) {
      const { id, nom, prix } = plat;
      const ligne = contenu.get(id);

      if (ligne) {
        contenu.set(id, { ...ligne, quantite: ligne.quantite + 1 });
      } else {
        contenu.set(id, { id, nom, prix, quantite: 1 });
      }
    },

    // US-11 : récupérer les lignes du panier
    lignes() {
      return [...contenu.values()];
    },

    // US-12 : modifier la quantité
    changerQuantite(id, ecart) {
      const ligne = contenu.get(id);

      if (!ligne) return;

      const quantite = ligne.quantite + ecart;

      if (quantite <= 0) {
        contenu.delete(id);
      } else {
        contenu.set(id, { ...ligne, quantite });
      }
    },

    // US-12 : supprimer un plat
    retirer(id) {
      contenu.delete(id);
    },

    // US-12 : calculer le prix total
    total() {
      return [...contenu.values()].reduce(
        (somme, ligne) => somme + ligne.prix * ligne.quantite,
        0,
      );
    },

    // US-12 : calculer le nombre d'articles
    nombreArticles() {
      return [...contenu.values()].reduce(
        (somme, ligne) => somme + ligne.quantite,
        0,
      );
    },

    // US-14 : vider complètement le panier
    vider() {
      contenu.clear();
    },
  };
}
