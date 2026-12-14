window.el = window.el || function (t, p, ...c) { const e = document.createElement(t); Object.assign(e, p || {}); e.append(...c); return e; };
window.dateFr = window.dateFr || function (d) { return new Date(d).toLocaleString("fr-FR", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }); };

const PAGES_ADM = [
  ["admin", "Tableau de bord"], ["admin-demandes", "Demandes enseignant"], ["admin-utilisateurs", "Utilisateurs"],
  ["admin-structure", "Structure du catalogue"], ["admin-profil", "Mon profil"],
];

// Construit le menu, protège la page (rôle administrateur) et renvoie le profil
async function initAdm(page) {
  const nav = $("menu");
  nav.append(el("div", { className: "logo" }, "eLearn"));
  PAGES_ADM.forEach(([f, t]) => {
    const a = el("a", { href: f + ".html" }, t);
    if (f === page) a.setAttribute("aria-current", "page");
    if (f === "admin-demandes") db.from("demande_role").select("id", { count: "exact", head: true }).eq("statut", "en_attente")
      .then(({ count }) => { if (count) a.append(el("span", { className: "compteur" }, String(count))); });
    nav.append(a);
  });
  nav.append(el("div", { className: "utilisateur" }, el("span", { id: "profil-nom" })),
             el("a", { className: "deconnexion", href: "index.html" }, "Déconnexion"));
  return initPage("administrateur");
}

// Messages d'erreur lisibles
const alerteErreur = (error) => { if (error) alert("Erreur : " + error.message); return !!error; };
