window.el = window.el || function (t, p, ...c) { const e = document.createElement(t); Object.assign(e, p || {}); e.append(...c); return e; };
window.dateFr = window.dateFr || function (d) { return new Date(d).toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }); };

const PAGES_ENS = [
  ["enseignant", "Tableau de bord"], ["enseignant-cours", "Mes cours"], ["enseignant-devoirs", "Devoirs & quiz"],
  ["enseignant-inscriptions", "Inscriptions"], ["enseignant-notes", "Notes & bulletins"],
  ["enseignant-forum", "Forum & annonces"], ["enseignant-profil", "Mon profil"],
];

// Construit le menu, protège la page (rôle enseignant) et renvoie le profil
async function initEns(page) {
  const nav = $("menu");
  nav.append(el("div", { className: "logo" }, "eLearn"));
  PAGES_ENS.forEach(([f, t]) => {
    const a = el("a", { href: f + ".html" }, t);
    if (f === page) a.setAttribute("aria-current", "page");
    nav.append(a);
  });
  nav.append(el("div", { className: "utilisateur" }, el("span", { id: "profil-nom" })),
             el("a", { className: "deconnexion", href: "index.html" }, "Déconnexion"));
  return initPage("enseignant");
}

async function mesCours(moi) {
  const { data } = await db.from("cours").select("*").eq("enseignant_id", moi.id).order("titre");
  return data || [];
}

function remplirCours(select, cours, vide) {
  select.textContent = "";
  if (vide) select.append(el("option", { value: "" }, vide));
  cours.forEach((c) => select.append(el("option", { value: c.id }, c.titre)));
}

const pastilleStatut = (s) => el("span", { className: s === "publie" ? "pastille" : "pastille attente" }, s === "publie" ? "Publié" : "Brouillon");

// Ouvre un fichier du stockage privé (ou un lien http) dans un nouvel onglet
async function ouvrirFichier(chemin) {
  const w = window.open("", "_blank");
  let url = chemin;
  if (!/^https?:/.test(url)) {
    const { data, error } = await db.storage.from("ressources").createSignedUrl(url, 3600);
    if (error) { w.close(); alert(error.message); return; }
    url = data.signedUrl;
  }
  w.location = url;
}
