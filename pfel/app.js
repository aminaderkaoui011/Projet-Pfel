// =====================================================================
// Fonctions partagées par toutes les pages app.js
// =====================================================================
const $ = (id) => document.getElementById(id);

const PAGE_PAR_ROLE = {
  etudiant: "etudiant.html",
  enseignant: "enseignant.html",
  administrateur: "admin.html",
};

const ETIQUETTE_ROLE = {
  etudiant: "Étudiant",
  enseignant: "Enseignant",
  administrateur: "Administrateur",
};

// Renvoie la fiche (nom, prénom, rôle, valide) de la personne connectée, ou null.
async function getProfil() {
  const { data: { session } } = await db.auth.getSession();
  if (!session) return null;
  const { data } = await db.from("utilisateur").select("*").eq("id", session.user.id).single();
  return data;
}

// À appeler en haut d'une page réservée à un rôle.
// - pas connectée ou compte non validé : retour à la page de connexion
// - mauvais rôle : renvoi vers la page de son propre rôle
async function exigerRole(role) {
  const profil = await getProfil();
  if (!profil || !profil.valide) {
    await db.auth.signOut();
    window.location.href = "index.html";
    return null;
  }
  if (profil.role !== role) {
    window.location.href = PAGE_PAR_ROLE[profil.role];
    return null;
  }
  return profil;
}

async function deconnexion() {
  await db.auth.signOut();
  window.location.href = "index.html";
}

// À appeler une seule fois, en bas de chaque page d'un espace :
//   initPage("etudiant");
// Elle protège la page, affiche le vrai nom dans le menu et active "Déconnexion".
async function initPage(role) {
  const profil = await exigerRole(role);
  if (!profil) return null;

  const zoneNom = $("profil-nom");
  if (zoneNom) zoneNom.textContent = ETIQUETTE_ROLE[role] + " · " + profil.prenom + " " + profil.nom;

  const lien = document.querySelector(".deconnexion");
  if (lien) {
    lien.addEventListener("click", (e) => {
      e.preventDefault();
      deconnexion();
    });
  }
  return profil;
}

function el(balise, proprietes, ...enfants) {
  const e = document.createElement(balise);
  Object.assign(e, proprietes || {});
  e.append(...enfants);
  return e;
}

function dateFr(d) {
  return new Date(d).toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}