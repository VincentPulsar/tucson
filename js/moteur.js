'use strict';
// Moteur du jeu, tiré de celui du Jour du Dahu : affichage, marche, roue d'actions, dialogues, inventaire, téléphone, sauvegarde. Les casse-tête sont dans casse.js.
// L'histoire est dans histoire.js, et chaque lieu a son fichier.
const L = 320, HS = 213, H = 240;            // largeur, hauteur de la scène, hauteur totale
const CLE = 'tucson-2-', PLACES = 3;         // trois parties sauvegardées
const attendre = ms => new Promise(r => setTimeout(r, jeu.passe ? 0 : ms));
const borne = (v, a, b) => Math.max(a, Math.min(b, v));
const DEJA = {};                             // jamais deux fois de suite la même réplique
const hasard = t => { const k = String(t[0]), l = t.length > 1 ? t.filter(x => x !== DEJA[k]) : t; return DEJA[k] = l[Math.floor(Math.random() * l.length)]; };

const ecran = document.getElementById('ecran'), E = ecran.getContext('2d');
const toile = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const cScene = toile(L, HS), S = cScene.getContext('2d');
const cUI = toile(L, H), U = cUI.getContext('2d');
let echelle = 3;
const img = {}, IMAGES = [];

// ------------------------------------------------------------------ état
const SALLES = {}, OBJETS = {}, PERSOS = {};
let etat = null;
const neuf = () => ({ salle: 'porche', x: 150, y: 198, inv: [], f: {}, temps: 0 });
const jeu = {
  mode: 'chargement',                        // titre, jeu, fin
  occupe: false, camX: 0, focus: null, secousse: 0, noir: 1, noirCible: 1, iris: false,
  coin: null, objetEnMain: null, parole: null, choix: null, tel: null, revele: 0, souris: null, casse: null, effets: [], t: 0,
  place: 0, passe: false, scene: null, nuit: 0, nuitCible: 0, musique: null, pose: null,
  hero: { x: 150, y: 198, dir: 1, dist: 0, cible: null, fini: null, v: 0, repos: 0 },
};
const hero = jeu.hero;
const f = n => etat ? etat.f[n] : undefined;
const drapeau = (n, v = true) => { etat.f[n] = v; };
const a = id => etat.inv.includes(id);
// On ne sauve jamais au milieu d'une scène : quitter ramène juste avant, jamais dans un état bloqué.
function sauver() {
  if (!etat || jeu.mode !== 'jeu' || jeu.occupe || jeu.scene) return;
  etat.x = hero.x; etat.y = hero.y; etat.quand = Date.now();
  try { localStorage.setItem(CLE + jeu.place, JSON.stringify(etat)); } catch (e) {}
}
function charger(n) { try { const s = JSON.parse(localStorage.getItem(CLE + n)); return s && SALLES[s.salle] ? Object.assign(neuf(), s) : null; } catch (e) { return null; } }
function oublier(n) { try { localStorage.removeItem(CLE + n); } catch (e) {} }

// ------------------------------------------------------------------ lieux et objets
const salle = () => SALLES[etat.salle];
const val = v => typeof v === 'function' ? v() : v;
const zones = o => { const z = val(o.zone); return Array.isArray(z[0]) ? z : [z]; };
const present = o => !o.si || !!o.si();
function borneSol(x, y) { const s = salle(); x = borne(x, s.solX[0], s.solX[1]); const [y0, y1] = s.sol(x); return [x, borne(y, y0, y1)]; }
function objetSous(x, y) {                   // les derniers de la liste sont devant
  const X = x + jeu.camX, l = salle().objets;
  for (const marge of [0, 4]) for (let i = l.length - 1; i >= 0; i--) {
    const o = l[i]; if (!present(o) || marge && !o.petit) continue;
    if (zones(o).some(z => X >= z[0] - marge && X < z[0] + z[2] + marge && y >= z[1] - marge && y < z[1] + z[3] + marge)) return o;
  }
  return null;
}

// ------------------------------------------------------------------ marche
const PAS = 17;                              // un pas de jambe, en pixels : quatre dessins par foulée complète
function stopper(ok) { const r = hero.fini; hero.cible = null; hero.fini = null; hero.v = 0; hero.repos = 0; if (r) r(ok); }
function allerVers(x, y) {
  if (hero.fini) stopper(false);
  [x, y] = borneSol(x, y);
  if (jeu.passe) { hero.x = x; hero.y = y; return Promise.resolve(true); }
  if (Math.hypot(x - hero.x, y - hero.y) < 2) return Promise.resolve(true);
  return new Promise(r => { hero.cible = [x, y]; hero.fini = r; });
}
function majHero(dt) {
  hero.repos += dt; if (!hero.cible) return;
  const [cx, cy] = hero.cible, dx = cx - hero.x, dy = cy - hero.y, d = Math.hypot(dx, dy);
  if (Math.abs(dx) > 1) hero.dir = dx > 0 ? 1 : -1;
  hero.v = Math.min(hero.v + dt * 420, 112, 34 + d * 5);
  const pas = hero.v * dt; if (d <= pas) { hero.x = cx; hero.y = cy; stopper(true); return; }
  hero.x += dx / d * pas; hero.y += dy / d * pas; const haut = salle().sol(hero.x)[0]; if (hero.y < haut) hero.y = Math.min(haut, hero.y + pas);      // il contourne les meubles
  const av = Math.floor(hero.dist / PAS); hero.dist += pas; if (Math.floor(hero.dist / PAS) !== av && av % 2) Son.pas(salle().pas);
}

// ------------------------------------------------------------------ scénario
async function lancer(fn) {
  if (jeu.occupe) return;
  jeu.occupe = true; jeu.coin = null;
  try { await fn(); } catch (e) { console.error(e); } finally { jeu.occupe = false; jeu.focus = null; jeu.passe = false; jeu.scene = null; jeu.casse = null; jeu.pose = null; for (const k in troupe) delete troupe[k]; sauver(); }
}
// Un personnage qui ne parle pas français : « texte original || sous-titre ».
function dire(qui, texte) {
  if (jeu.passe) return Promise.resolve();
  const p = PERSOS[qui], [vo, st] = texte.split(' || ');
  return new Promise(r => {
    jeu.parole = { qui, texte: vo, lignes: Police.lignes(vo, 190), st: st ? Police.lignes(st, 200) : [], couleur: p.couleur, t0: jeu.t, duree: 1.1 + Math.max(vo.length, (st || '').length * 1.25) * 0.062, fin: r };
  });
}
function finParole() { const p = jeu.parole; if (p) { jeu.parole = null; hero.repos = 0; p.fin(); } }
const moi = t => dire('vincent', t);
async function conversation(...l) { for (const [q, t] of l) await dire(q, t); }
// points : pour la carte, où l'on touche un endroit plutôt qu'une ligne. La dernière option reste un bouton, en bas.
function choisir(options, points) { return new Promise(r => { jeu.choix = { options, points, fin: r }; }); }
async function gagner(id) {
  if (!a(id)) etat.inv.push(id);
  Son.prendre(); jeu.effets.push({ type: 'gain', id, t0: jeu.t, duree: 1.7 }); await attendre(1100);
}
const perdre = id => { etat.inv = etat.inv.filter(i => i !== id); };
async function fondu(noir) { jeu.noirCible = noir ? 1 : 0; if (jeu.passe) jeu.noir = jeu.noirCible; await attendre(420); }
// À l'acte 2, c'est la nuit : dehors d'un coup, dedans à moitié. Les nouveaux décors sont déjà peints de nuit.
function majNuit() { jeu.nuit = jeu.nuitCible = f('acte2') ? { porche: 1, jardin: 1, salon: 0.75, cuisine: 0.75, regie3: 0.45 }[etat.salle] || 0 : 0; }
async function changerSalle(id, x, y, dir = 1, bruit = 'porte') {
  Son[bruit](); jeu.iris = true; await fondu(true);
  etat.salle = id; jeu.pose = null; if (jeu.elephant) jeu.elephant = 'revenu'; for (const k in troupe) delete troupe[k]; hero.x = x; hero.y = y; hero.dir = dir; jeu.camX = borne(x - L / 2, 0, salle().largeur - L); majNuit();
  await fondu(false); jeu.iris = false; if (salle().entree) await salle().entree();
}

// ------------------------------------------------------------------ actions du joueur
const REFUS = {
  regarder: ['Je regarde. Ça ne me regarde pas.', 'C’est exactement ce que ça a l’air d’être. Malheureusement.'],
  prendre: ['Non. J’ai un surplus de bagages à quarante dollars.', 'On a une caution sur cette maison.', 'Je l’ai déjà touché hier soir. Enfin, je crois.'],
  parler: ['Pas de réponse. J’ai connu des ingés-son plus bavards.', 'Rien. On dirait le public d’un mardi.'],
  utiliser: ['Non. Et j’ai pourtant de l’imagination.', 'Même à quatre heures du matin, je n’aurais pas fait ça.', 'Ça ne marche pas. Comme la moitié du matériel.'],
  ecouter: ['Je tends l’oreille... Rien. Un silence médiocre.', 'Ça ne fait pas de bruit. Ça me repose.'],
};
async function approcher(o) {
  const p = val(o.pos); if (!p) return true;
  const ok = await allerVers(p[0], p[1]); if (ok) hero.dir = p[2] || hero.dir; return ok;
}
async function faire(o, verbe) {
  jeu.coin = null;
  if (verbe !== 'regarder' || o.sortie) { if (!await approcher(o)) return; }
  else { if (hero.fini) stopper(false); hero.dir = zones(o)[0][0] + zones(o)[0][2] / 2 > hero.x ? 1 : -1; }
  await lancer(async () => {
    const r = o.sortie || o[verbe]; if (verbe === 'prendre' && !o.sortie && o.pos) await tendreLaMain(o);
    if (typeof r === 'function') await r(); else await moi(r ? (Array.isArray(r) ? hasard(r) : r) : hasard(REFUS[verbe]));
  });
}
// Il tend la main. Les petits objets bougent un peu, quand on les touche.
async function tendreLaMain(o) { if (hero.y - zones(o)[0][1] > 12) jeu.pose = 'vincent-prend'; if (o.petit && !o.fixe) tremble(zones(o)[0], 0.3); await attendre(320); jeu.pose = null; }
async function utiliserSur(id, o) {
  jeu.objetEnMain = null; const r = (o.avec || {})[id] || OBJETS[id].partout;
  if (!await approcher(o)) return;
  await lancer(async () => {
    if (typeof r === 'function') await r(id); else await moi(r ? (Array.isArray(r) ? hasard(r) : r) : hasard(REFUS.utiliser));
  });
}

// ------------------------------------------------------------------ entrées
const ICONES = {
  regarder: '....#####....|..##.....##..|.#...###...#.|#...#####...#|#...##.##...#|#...#####...#|.#...###...#.|..##.....##..|....#####....',
  prendre: '....#.#.#....|...#.#.#.#...|...#.#.#.##..|...#.#.#.#.#.|.#.#.....#.#.|#.##.......#.|#..........#.|.#.........#.|..#.......#..|...#......#..|....######...',
  parler: '..########...|.#........#..|#..........#.|#..#..#..#.#.|#..........#.|#..........#.|.#........#..|..###..###...|....#.#......|....##.......',
  ecouter: '....#####....|...#.....#...|..#..###..#..|..#.#...#.#..|..#.#...#.#..|..#...##..#..|.....#...#...|.....#..#....|..#...##.....|..#...#......|...###.......',
};
const NOMS = { regarder: 'Regarder', prendre: 'Prendre ou utiliser', parler: 'Parler à', ecouter: 'Écouter' };
const verbes = () => ['regarder', 'prendre', 'parler', 'ecouter'];
const CASES = 9, TC = 26, BX = 2 + CASES * TC;
const BOUTONS = { tel: [237, HS + 2, 19, 24], aide: [258, HS + 2, 19, 24], son: [279, HS + 2, 19, 24], menu: [300, HS + 2, 18, 24] };
const dans = (x, y, r) => x >= r[0] && x < r[0] + r[2] && y >= r[1] && y < r[1] + r[3];
const caseSous = x => { const i = Math.floor((x - 2) / TC); return i < 0 ? null : i < CASES ? etat.inv[i] : null; };

function position(e) { const r = ecran.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * L, (e.clientY - r.top) / r.height * H]; }
const tient = c => c.prise !== null && c.prise !== undefined;      // attention : le premier curseur de la console porte le numéro 0
ecran.addEventListener('pointermove', e => { jeu.souris = e.pointerType === 'mouse' ? position(e) : null; if (jeu.casse && tient(jeu.casse)) jeu.casse.glisser(...position(e)); });
for (const n of ['pointerup', 'pointercancel']) ecran.addEventListener(n, e => { if (jeu.casse && tient(jeu.casse)) { jeu.casse.lacher(...position(e)); jeu.casse.prise = null; } });
ecran.addEventListener('pointerleave', () => { jeu.souris = null; });
ecran.addEventListener('contextmenu', e => e.preventDefault());
ecran.addEventListener('pointerdown', e => { e.preventDefault(); Son.reveiller(); if (e.pointerType !== 'mouse') jeu.souris = null; try { ecran.setPointerCapture(e.pointerId); } catch (x) {} toucher(...position(e), e.button === 2); });
addEventListener('keydown', e => {
  if ([' ', 'Enter', 'Escape'].includes(e.key) && jeu.parole) { e.preventDefault(); finParole(); }
  else if (e.key === 'Escape') { jeu.coin = null; jeu.objetEnMain = null; jeu.tel = null; }
});

const SAGUARO = [L - 27, 4, 23, 30];         // le bouton d'indice : un saguaro, et son doigt
function dessinerSaguaro(g) {
  const s = jeu.souris && dans(...jeu.souris, SAGUARO), z = jeu.t % 14, d = s || z < 0.7 || jeu.t - jeu.avanceeT > 75 && (jeu.t - jeu.avanceeT) % 25 < 1.2 ? Math.round(Math.sin(jeu.t * 26)) : 0, X = SAGUARO[0] + 3 + d, Y = SAGUARO[1] + 2;
  const bloc = (c, m) => { g.fillStyle = c; for (const [x, y, w, h] of [[6, 0, 5, 23], [7, -1, 3, 1], [1, 9, 4, 8], [2, 8, 2, 1], [3, 14, 4, 3], [12, 10, 4, 7], [13, 9, 2, 1], [10, 14, 4, 3]]) g.fillRect(X + x - m, Y + y - m, w + 2 * m, h + 2 * m); };
  bloc(s ? '#fff27a' : '#12091c', 1); bloc('#3f9a4a', 0); g.fillStyle = '#7fd86a'; g.fillRect(X + 7, Y + 1, 1, 20); g.fillRect(X + 2, Y + 10, 1, 5); g.fillRect(X + 13, Y + 11, 1, 4); g.fillStyle = '#256b34'; g.fillRect(X + 10, Y + 1, 1, 22);
  g.fillStyle = '#ffffff'; g.fillRect(X + 6, Y + 8, 2, 2); g.fillRect(X + 9, Y + 8, 2, 2); g.fillStyle = '#12091c'; g.fillRect(X + 7, Y + 9, 1, 1); g.fillRect(X + 9, Y + 9, 1, 1); g.fillRect(X + 7, Y + 12, 3, 1);
  const q = quetes().map(x => x[1]) + '/' + etat.inv; if (jeu.avancee !== q) { jeu.avancee = q; jeu.avanceeT = jeu.t; }      // rien de neuf depuis un moment : il se manifeste
  const bloque = jeu.t - jeu.avanceeT; if (bloque > 75 && bloque % 25 < 6 && !jeu.occupe && !jeu.parole) { const t = 'Tu sèches ?', w = Police.largeur(t) + 10; boite(g, [SAGUARO[0] - w - 5, 10, w, 15], '#f7ead0', '#12091c'); texteNu(g, t, SAGUARO[0] - w, 14, '#2a1d20'); g.fillStyle = '#f7ead0'; g.fillRect(SAGUARO[0] - 6, 16, 3, 3); }
  g.fillStyle = '#12091c'; g.fillRect(X + 2, Y + 21, 13, 7); g.fillStyle = '#c8643a'; g.fillRect(X + 3, Y + 22, 11, 2); g.fillRect(X + 4, Y + 24, 9, 3);
}
// La setlist, en haut à gauche : ce qu'il y a à faire, barré au fur et à mesure. Pliée, elle montre le compte ; elle s'ouvre seule quand ça avance.
const SETLIST = [5, 5, 27, 20];
const cadreSetlist = () => { const l = setlist(); return jeu.t < (jeu.setT || 0) ? [5, 5, 24 + Math.max(...l.map(x => Police.largeur(x[0]))), 21 + l.length * 12] : SETLIST; };
function dessinerSetlist(g) {
  const l = setlist(), n = l.filter(x => x[1]).length, q = l.map(x => x[0] + !!x[1]).join(); if (jeu.setQ !== q && !jeu.occupe) { jeu.setQ = q; jeu.setT = jeu.t + 6; jeu.setN = jeu.t; }
  const r = cadreSetlist(), ouverte = r !== SETLIST, s = jeu.souris && dans(...jeu.souris, r);
  g.fillStyle = 'rgba(18,9,28,0.45)'; g.fillRect(r[0] + 2, r[1] + 2, r[2], r[3]); boite(g, r, s ? '#fffbe6' : '#f7ead0', '#12091c'); g.fillStyle = 'rgba(190,200,210,0.85)'; g.fillRect(r[0] + (r[2] >> 1) - 7, r[1] - 3, 14, 6);
  if (!ouverte) return texteNu(g, n + '/' + l.length, r[0] + 14 - (Police.largeur(n + '/' + l.length) >> 1), r[1] + 8, '#2a1d20');
  texteNu(g, 'SETLIST', r[0] + 7, r[1] + 7, '#b8405a');
  l.forEach(([t, fait], i) => { const y = r[1] + 19 + i * 12; texteNu(g, t, r[0] + 12, y, fait ? '#a89a8a' : '#2a1d20'); if (fait) { g.fillStyle = '#b8405a'; g.fillRect(r[0] + 9, y + 3, Math.round((Police.largeur(t) + 6) * borne((jeu.t - jeu.setN) * 2, 0, 1)), 1); } else { g.fillStyle = '#2a1d20'; g.fillRect(r[0] + 6, y + 2, 2, 2); } });
}
const PASSER = [L - 60, HS + 4, 56, 19];
function toucher(x, y, droit = false) {
  if (jeu.mode === 'titre') return toucherTitre(x, y);
  if (jeu.mode === 'fin') { if (jeu.t - jeu.finT0 > 2) { if (f('finActe3')) versTitre(); else if (f('finActe2')) acte3(); else if (SUITE) acte2(); else versTitre(); } return; }
  if (jeu.mode !== 'jeu') return;
  if (jeu.scene && jeu.scene.passer) { if (dans(x, y, PASSER)) { Son.taire(); Son.clic(); jeu.passe = true; jeu.noirCible = 1; if (jeu.parole) finParole(); if (jeu.choix) { const c = jeu.choix; jeu.choix = null; c.fin(0); } return; } }
  else if (!jeu.casse && dans(x, y, BOUTONS.son)) return void Son.basculer();      // pendant un casse-tête, « Je sèche » est à cette place
  if (jeu.tel) return toucherTel(x, y);
  if (jeu.choix) { const i = ligneChoix(x, y); if (i < 0) return; const c = jeu.choix; jeu.choix = null; Son.clic(); c.fin(i); return; }
  if (jeu.parole) { if (jeu.t - jeu.parole.t0 > 0.15) finParole(); return; }
  if (jeu.casse) return toucherCasse(x, y);
  if (jeu.occupe) return;
  if (dans(x, y, BOUTONS.menu)) { Son.clic(); jeu.coin = null; jeu.objetEnMain = null; return void ouvrirMenu(); }
  if (dans(x, y, BOUTONS.aide)) { jeu.revele = jeu.t + 4; jeu.coin = null; Son.clic(); return; }
  if (dans(x, y, BOUTONS.tel)) { jeu.coin = null; jeu.objetEnMain = null; return ouvrirTel(); }
  if (dans(x, y, cadreSetlist())) { jeu.coin = null; Son.clic(); jeu.setT = jeu.t < (jeu.setT || 0) ? 0 : jeu.t + 1e6; return; }
  if (dans(x, y, SAGUARO)) { jeu.coin = null; jeu.objetEnMain = null; Son.clic(); return void lancer(demanderSaguaro); }
  if (y >= HS) {
    const id = caseSous(x); jeu.coin = null; if (!id) { jeu.objetEnMain = null; return; }
    Son.clic(); const O = OBJETS[id];
    if (droit || jeu.objetEnMain === id) { jeu.objetEnMain = null; lancer(async () => { return typeof O.utiliser === 'function' && !droit ? O.utiliser() : moi(O.texte); }); }
    else if (jeu.objetEnMain) {
      const b = jeu.objetEnMain, r = (OBJETS[b].avec || {})[id] || (O.avec || {})[b]; jeu.objetEnMain = null;
      lancer(() => typeof r === 'function' ? r() : moi(r || hasard(REFUS.utiliser)));
    } else jeu.objetEnMain = id;
    return;
  }
  if (jeu.coin) {
    const i = jeu.coin.boutons.findIndex(b => Math.hypot(x - b[0], y - b[1]) < 14), { o, v } = jeu.coin; jeu.coin = null;
    if (i >= 0) { Son.clic(); return void faire(o, v[i]); }
  }
  const o = objetSous(x, y);
  if (o) {
    if (droit) return void faire(Object.assign(Object.create(o), { sortie: null }), 'regarder');
    if (jeu.objetEnMain) return void utiliserSur(jeu.objetEnMain, o);
    if (o.sortie) return void faire(o, 'prendre');
    Son.clic(); const v = verbes(), n = v.length, cx = borne(x, 14 + (n - 1) * 14, L - 14 - (n - 1) * 14), cy = borne(y - 4, 30, HS - 22);
    jeu.coin = { o, v, boutons: v.map((_, i) => { const u = i - (n - 1) / 2; return [cx + u * 28, cy - (Math.abs(u) < 1 ? 10 : 0)]; }), t0: jeu.t }; return;
  }
  jeu.objetEnMain = null; allerVers(x + jeu.camX, y);
}

// ------------------------------------------------------------------ téléphone : le groupe WhatsApp, qui sert d'aide en deux temps
const TEL = { cadre: [80, 8, 160, 198], suite: [92, 178, 136, 20], fermer: [218, 11, 18, 16] };
function ouvrirTel() { const i = INDICES[etape()]; Son.message(); jeu.tel = { i, n: f('indice_' + etape()) ? 2 : 1, t0: jeu.t }; }
function toucherTel(x, y) {
  const T = jeu.tel;
  if (T.n < 2 && dans(x, y, TEL.suite)) { T.n = 2; T.t0 = jeu.t; drapeau('indice_' + etape()); Son.message(); sauver(); return; }
  if (dans(x, y, TEL.fermer) || !dans(x, y, TEL.cadre) || T.n === 2 && dans(x, y, TEL.suite)) { jeu.tel = null; Son.clic(); }
}
function dessinerTel(g) {
  const T = jeu.tel, [x, y, w, h] = TEL.cadre; g.fillStyle = 'rgba(10,5,20,0.72)'; g.fillRect(0, 0, L, H);
  g.fillStyle = '#05030a'; g.fillRect(x - 3, y - 4, w + 6, h + 8); g.fillStyle = '#e9ddc8'; g.fillRect(x, y, w, h); g.fillStyle = '#17645a'; g.fillRect(x, y, w, 22);
  texte(g, 'HOLY BONES (officiel) (2)', x + 6, y + 5, '#ffffff', { centre: false }); texte(g, 'Mike, Lionel, François, Vous', x + 6, y + 14, '#a8e0d0', { centre: false }); texte(g, '×', TEL.fermer[0] + 9, y + 7, '#ffffff');
  let Y = y + 28;
  const bulle = (qui, coul, t, droite) => {
    const l = Police.lignes(t, 116), W = Math.max(Police.largeur(qui), ...l.map(Police.largeur)) + 10, Hb = l.length * 11 + 14, X = droite ? x + w - W - 6 : x + 6;
    g.fillStyle = droite ? '#cfeeb4' : '#ffffff'; g.fillRect(X, Y, W, Hb); texteNu(g, qui, X + 5, Y + 4, coul); l.forEach((s, i) => texteNu(g, s, X + 5, Y + 15 + i * 11, '#2a1d20')); Y += Hb + 5;
  };
  bulle('Vous', '#17645a', T.i[0], true); bulle('Mike', '#7a3fb0', T.i[1]);
  if (T.n > 1) bulle('Lionel', '#c06a10', T.i[2]);
  boite(g, TEL.suite, '#17645a', '#0d3f38'); texte(g, T.n < 2 ? 'J’ai rien compris, Mike' : 'Merci les gars', L / 2, TEL.suite[1] + 7, '#ffffff');
}

// ------------------------------------------------------------------ dessin
function texte(g, t, x, y, couleur, { centre = true, k = 1 } = {}) {
  const c = Police.image(t, couleur), w = (c.width - 2) * k; g.drawImage(c, Math.round(centre ? x - w / 2 - k : x - k), Math.round(y - 4 * k), c.width * k, c.height * k);
}
function texteNu(g, t, x, y, c) { g.drawImage(Police.image(t, c, null), x - 1, y - 4); }
function boite(g, r, fond, bord) { g.fillStyle = bord; g.fillRect(...r); g.fillStyle = fond; g.fillRect(r[0] + 1, r[1] + 1, r[2] - 2, r[3] - 2); }
function disque(g, x, y, r) { x = Math.round(x); y = Math.round(y); for (let i = -r; i <= r; i++) { const w = Math.round(Math.sqrt((r + 0.4) ** 2 - i * i)); g.fillRect(x - w, y + i, 2 * w + 1, 1); } }
// x, y : milieu des pieds, dans le décor.
function lutin(g, nom, x, y, { mir = false, rot = 0, souffle = 0 } = {}) {
  const i = img[nom]; g.save(); g.translate(Math.round(x - jeu.camX), Math.round(y)); if (mir) g.scale(-1, 1); if (rot) g.rotate(rot);
  const X = -Math.round(i.width / 2), h = i.height, c = Math.round(h * 0.6);
  if (souffle) { g.drawImage(i, 0, c, i.width, h - c, X, c - h, i.width, h - c); g.drawImage(i, 0, 0, i.width, c, X, 1 - h, i.width, c); } else g.drawImage(i, X, -h);
  g.restore();
}
const respire = d => (jeu.t * 0.42 + d) % 1 > 0.55 ? 1 : 0;
const ombre = (g, x, y, r) => { g.fillStyle = 'rgba(30,8,40,0.3)'; const X = Math.round(x - jeu.camX); for (let i = -2; i <= 2; i++) { const w = Math.round(r * Math.sqrt(1 - (i / 2.6) ** 2)); g.fillRect(X - w, Math.round(y) + i - 1, w * 2, 1); } };
const parle = qui => !!(jeu.parole && jeu.parole.qui === qui && jeu.t - jeu.parole.t0 < jeu.parole.duree - 0.5);
// Les personnages. LIEUX[salle]() dit où chacun se tient : { id: [x, y, sens, pose] }. Pendant une scène, « troupe » a le dernier mot.
const LIEUX = {}, troupe = {};
const gens = () => { const l = (LIEUX[etat.salle] || (() => ({})))(), r = {}; for (const id in l) r[id] = { x: l[id][0], y: l[id][1], dir: l[id][2], pose: l[id][3] }; return Object.assign(r, troupe); };
const ou = id => id === 'vincent' ? hero : gens()[id];
const zoneDe = id => () => { const p = ou(id); return p ? [p.x - 17, p.y - 86, 34, 86] : [-99, 0, 1, 1]; };
async function marcher(id, x, y, v = 3.6, pose = null) {      // pose : il garde ce qu'il a dans les mains, et il se dandine
  const p = ou(id), t = troupe[id] = { x: p.x, y: p.y, dir: x > p.x ? 1 : -1, marche: true, dist: 0, pose };
  while (!jeu.passe) { const dx = x - t.x, dy = y - t.y, d = Math.hypot(dx, dy); if (d <= v) break; t.x += dx / d * v; t.y += dy / d * v; t.dist += v; await attendre(33); }
  t.x = x; t.y = y; t.marche = false;
}
const poser = (id, o) => { const p = ou(id); troupe[id] = Object.assign({ x: p ? p.x : 0, y: p ? p.y : 0, dir: p ? p.dir : 1 }, troupe[id], o); };
function dessinPerso(g, id, x, y, { dir = 1, marche = false, dist = 0, pose = null } = {}) {
  const p = PERSOS[id], base = (jeu.scene && jeu.scene.nuit && img['z-' + id] ? 'z-' : '') + id, n = Math.floor(dist / PAS), bouche = parle(id) && Math.floor(jeu.t * 7) % 2 === 0; let i = p.face || base; const dandine = marche && pose && !p.trot ? Math.sin(dist / PAS * Math.PI) : 0;
  if (p.trot) i = marche ? p.trot[n % p.trot.length] : pose || p.trot[0]; else if (dandine !== 0 || marche && pose) i = pose; else if (marche && img[base + '-marche0']) i = base + '-marche' + n % 4; else if (marche && n % 2 && img[base + '-marche']) i = base + '-marche'; else if (!marche && pose && img[pose]) i = pose; else if (!marche && bouche) i = p.parle || base + '-parle';
  if (!pose || !p.plat) ombre(g, x, y, p.trot ? 26 : 17); lutin(g, i, x, y - (p.trot && marche ? n % 2 * 2 : 0) - rythme(id, marche) - Math.round(Math.abs(dandine) * 3), { rot: dandine * 0.06, mir: (p.trot ? -dir : dir) < 0, souffle: marche || pose ? 0 : respire(p.voix / 100) });
}
const acteurs = () => { const l = gens(); return Object.keys(l).filter(id => PERSOS[id] && !l[id].cache).map(id => ({ y: l[id].y, d: g => dessinPerso(g, id, l[id].x, l[id].y, l[id]) })); };
function dessinHero(g) { if (!(jeu.scene && jeu.scene.cachee)) dessinPerso(g, 'vincent', hero.x, hero.y, { dir: hero.dir, marche: !!hero.cible, dist: hero.dist, pose: hero.cible ? null : jeu.pose }); }
function fleche(g, x, y, sens) {
  const d = Math.round(Math.sin(jeu.t * 4) * 2), s = sens === 'droite' || sens === 'bas' ? 1 : -1, cote = sens === 'droite' || sens === 'gauche';
  const trait = (i, l, k, e) => { const p = s * (i - 3 + d); g.fillStyle = k; if (cote) g.fillRect(x + p - e, y - (l >> 1), 1 + 2 * e, l); else g.fillRect(x - (l >> 1), y + p - e, l, 1 + 2 * e); };
  for (let i = 0; i < 8; i++) trait(i, 17 - 2 * i, '#12091c', 1); for (let i = 0; i < 7; i++) trait(i, 13 - 2 * i, '#fff27a', 0);
}
const passages = () => jeu.scene ? [] : salle().objets.filter(o => o.fleche && present(o) && o.sortie && (!o.ouvert || o.ouvert()));
function dessinerScene() {
  const s = salle(); S.imageSmoothingEnabled = false; if (jeu.scene && jeu.scene.image) { const r = jeu.scene.image === 'volant' && !jeu.choix ? Math.round(Math.sin(jeu.t * 19) * 1.4) : 0; S.drawImage(img[jeu.scene.image], r ? -2 : 0, r ? r - 2 : 0, r ? L + 4 : L, r ? HS + 4 : HS); if (jeu.scene.anime) jeu.scene.anime(S); return; }
  S.drawImage(img[s.image], -Math.round(jeu.camX), 0);
  if (s.dessin) s.dessin(S); dessinerAnims(S, false);
  for (const o of passages()) fleche(S, o.fleche[0] - Math.round(jeu.camX), o.fleche[1], o.fleche[2]);
  for (const x of (s.acteurs ? s.acteurs() : []).concat(acteurs(), { y: hero.y, d: dessinHero }).sort((p, q) => p.y - q.y)) x.d(S);
  dessinerAnims(S, true); if (s.devant) s.devant(S);
  if (jeu.nuit > 0.01) {
    const m = jeu.nuit, c = (u, v) => Math.round(u + (v - u) * m);
    S.globalCompositeOperation = 'multiply'; S.fillStyle = `rgb(${c(255, 128)},${c(255, 120)},${c(255, 205)})`; S.fillRect(0, 0, L, HS); S.globalCompositeOperation = 'source-over'; if (s.lueurs) s.lueurs(S, m);
  }
  if (s.dessus) s.dessus(S);
  if (jeu.t < jeu.revele) for (const o of s.objets) if (present(o)) {
    const z = zones(o)[0], x = Math.round(z[0] + z[2] / 2 - jeu.camX), y = Math.round(z[1] + z[3] / 2), r = 2 + Math.round(Math.sin(jeu.t * 8 + x));
    S.fillStyle = '#12091c'; S.fillRect(x - r - 1, y - 1, 2 * r + 3, 3); S.fillRect(x - 1, y - r - 1, 3, 2 * r + 3); S.fillStyle = '#fff27a'; S.fillRect(x - r, y, 2 * r + 1, 1); S.fillRect(x, y - r, 1, 2 * r + 1);
  }
}
function dessinerUI() {
  const g = U; g.imageSmoothingEnabled = false; g.clearRect(0, 0, L, H); g.fillStyle = '#1a0f1e'; g.fillRect(0, HS, L, H - HS); g.fillStyle = '#8a3a4a'; g.fillRect(0, HS, L, 1);
  for (let i = 0; i < CASES; i++) {
    const id = etat.inv[i], r = [2 + i * TC, HS + 2, 24, 24], pris = id && jeu.objetEnMain === id; boite(g, r, pris ? '#b8405a' : '#2b1a33', pris ? '#fff27a' : '#5a3a66');
    if (!id || jeu.effets.some(e => e.type === 'gain' && e.id === id && jeu.t - e.t0 < 1.1)) continue;
    const s = pris || jeu.souris && dans(...jeu.souris, r), n = id; g.drawImage(img[n], r[0] + Math.round((24 - img[n].width) / 2), r[1] + Math.round((24 - img[n].height) / 2) - (s ? Math.round(Math.abs(Math.sin(jeu.t * 5)) * 2) : 0));
  }
  for (const k in BOUTONS) boite(g, BOUTONS[k], '#2b1a33', '#5a3a66');
  const [tx, ty] = BOUTONS.tel; g.fillStyle = '#4fd08a'; g.fillRect(tx + 5, ty + 4, 9, 16); g.fillStyle = '#12301f'; g.fillRect(tx + 6, ty + 6, 7, 11); g.fillStyle = '#e8ffe8'; g.fillRect(tx + 7, ty + 8, 4, 1); g.fillRect(tx + 8, ty + 11, 4, 1);
  texte(g, '?', BOUTONS.aide[0] + 10, HS + 7, '#fff27a', { k: 2 });
  const X = BOUTONS.son[0]; g.fillStyle = Son.muet ? '#6b5a72' : '#7fe8dc'; g.fillRect(X + 4, HS + 12, 2, 5); g.fillRect(X + 6, HS + 10, 2, 9); g.fillRect(X + 8, HS + 8, 2, 13);
  if (Son.muet) { g.fillStyle = '#ff6b6b'; for (let i = 0; i < 5; i++) { g.fillRect(X + 12 + i, HS + 12 + i, 1, 1); g.fillRect(X + 16 - i, HS + 12 + i, 1, 1); } } else { g.fillRect(X + 12, HS + 12, 1, 5); g.fillRect(X + 15, HS + 10, 1, 9); }
  const M = BOUTONS.menu[0]; g.fillStyle = '#ffb04a'; for (let i = 0; i < 3; i++) g.fillRect(M + 4, HS + 8 + i * 5, 10, 2);

  const libre = !jeu.occupe && !jeu.parole && !jeu.choix && !jeu.tel; let phrase = '';
  if (jeu.coin) {
    let v = -1; const p = Math.min(1, (jeu.t - jeu.coin.t0) / 0.18), el = 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2, l = jeu.coin.boutons, mx = (l[0][0] + l[l.length - 1][0]) / 2, my = l[0][1];
    l.forEach((b0, i) => {
      const b = [mx + (b0[0] - mx) * el, my + (b0[1] - my) * el], s = jeu.souris && Math.hypot(jeu.souris[0] - b0[0], jeu.souris[1] - b0[1]) < 14; if (s) v = i;
      const R = Math.max(1, Math.round(12 * el) + (s && p === 1 ? 1 : 0));  g.fillStyle = '#12091c'; disque(g, ...b, R + 1); g.fillStyle = s ? '#fff27a' : '#f7ead0'; disque(g, ...b, R);
      if (p > 0.55) { g.fillStyle = '#2b1a33'; ICONES[jeu.coin.v[i]].split('|').forEach((t, yy, q) => [...t].forEach((c, xx) => { if (c === '#') g.fillRect(Math.round(b[0]) - 6 + xx, Math.round(b[1]) - (q.length >> 1) + yy, 1, 1); })); }
    });
    phrase = (v >= 0 ? NOMS[jeu.coin.v[v]] + ' : ' : '') + val(jeu.coin.o.nom);
  } else if (libre && jeu.souris && dans(...jeu.souris, SAGUARO)) phrase = 'tu sèches ? (indice)';
  else if (libre && jeu.souris && dans(...jeu.souris, cadreSetlist())) phrase = 'ce qu’il reste à faire';
  else if (libre) {
    const o = jeu.souris && jeu.souris[1] < HS ? objetSous(...jeu.souris) : null, inv = jeu.souris && jeu.souris[1] >= HS ? caseSous(jeu.souris[0]) : null, m = jeu.objetEnMain;
    if (m) phrase = 'Utiliser ' + OBJETS[m].nom + ' sur ' + (o ? val(o.nom) : inv && inv !== m ? OBJETS[inv].nom : '...');
    else if (o) phrase = val(o.nom); else if (inv) phrase = OBJETS[inv].nom;
  }
  if (!jeu.scene && !jeu.choix && !jeu.casse) { dessinerSaguaro(g); if (!jeu.occupe) dessinerSetlist(g); }
  if (phrase && !jeu.scene && !jeu.casse) texte(g, phrase[0].toUpperCase() + phrase.slice(1), L / 2, HS - 11, '#ffffff');
  for (const e of jeu.effets) {
    const s = jeu.t - e.t0;
    if (e.type === 'legende') { const l = Police.lignes('♪ ' + e.texte + ' ♪', 200), d = Math.round(Math.sin(jeu.t * 22)); l.forEach((t, i) => texte(g, t, borne(hero.x - jeu.camX, 104, L - 104) + d, hero.y - 118 + i * 11 - l.length * 11, '#ffd24a')); }
    if (e.type === 'gain') {
      const n = etat.inv.indexOf(e.id), i = img[e.id]; if (n < 0 || s > 1.2) continue;
      const u = borne((s - 0.6) / 0.5, 0, 1) ** 2, k = u > 0.5 ? 1 : 2, x0 = hero.x - jeu.camX, y0 = hero.y - 96, x = x0 + (14 + n * TC - x0) * u, y = y0 + (HS + 14 - y0) * u;
      if (u < 0.3) for (let z = 0; z < 8; z++) { const q = z * Math.PI / 4 + jeu.t * 1.5, d = 20 + s * 16; g.fillStyle = z % 2 ? '#fff27a' : '#ffffff'; g.fillRect(Math.round(x + Math.cos(q) * d), Math.round(y + Math.sin(q) * d), 2, 2); }
      g.drawImage(i, Math.round(x - i.width * k / 2), Math.round(y - i.height * k / 2), i.width * k, i.height * k);
    }
  }
  if (jeu.scene && jeu.scene.passer) { g.fillStyle = '#0b0a14'; g.fillRect(0, HS, L, H - HS); boite(g, PASSER, '#2b1a33', '#b8405a'); texte(g, 'Passer »', PASSER[0] + PASSER[2] / 2, PASSER[1] + 7, '#f7ead0'); }
  if (jeu.scene && jeu.scene.carte !== undefined) dessinerCarte(g);
  if (jeu.casse) dessinerCasse(g);
  if (jeu.parole) {
    const p = jeu.parole, T = jeu.casse ? [160, jeu.casse.haut || 34] : jeu.scene && jeu.scene.tetes && jeu.scene.tetes[p.qui], q = T ? [T[0] + jeu.camX, T[1]] : val(PERSOS[p.qui].tete) || [L / 2 + jeu.camX, 60], n = p.lignes.length + p.st.length, w = Math.max(...p.lignes.concat(p.st).map(Police.largeur)), x = borne(q[0] - jeu.camX, w / 2 + 5, L - w / 2 - 5), y = borne(q[1] - n * 11, 5, HS - n * 11 - 4);
    if (jeu.casse) { g.fillStyle = 'rgba(18,9,28,0.86)'; g.fillRect(0, y - 6, L, n * 11 + 10); }
    p.lignes.forEach((l, i) => texte(g, l, x, y + i * 11, p.couleur)); p.st.forEach((l, i) => texte(g, l, x, y + 1 + (p.lignes.length + i) * 11, '#ffffff'));
  }
  if (jeu.choix && !jeu.choix.points) {
    const o = jeu.choix.options, y0 = HS - o.length * 17 - 4; g.fillStyle = 'rgba(18,9,28,0.9)'; g.fillRect(0, y0 - 2, L, H - y0 + 2);
    o.forEach((t, i) => { const s = jeu.souris && ligneChoix(...jeu.souris) === i; if (s) { g.fillStyle = '#5a2438'; g.fillRect(4, y0 + i * 17, L - 8, 16); } texte(g, t, 12, y0 + 5 + i * 17, s ? '#fff27a' : '#7fe8dc', { centre: false }); });
  }
  if (jeu.tel) dessinerTel(g);
}
function ligneChoix(x, y) { const n = jeu.choix.options.length, P = jeu.choix.points; if (P) { if (dans(x, y, RESTER)) return n - 1; let m = -1, d = 34; P.forEach((p, i) => { const e = Math.hypot(x - p[0], y - p[1] - 6); if (e < d) { d = e; m = i; } }); return m; }
  const i = Math.floor((y - (HS - n * 17 - 4)) / 17); return i >= 0 && i < n ? i : -1; }
function iris(k) {
  const cx = hero.x - jeu.camX, cy = hero.y - 40, R = 300 * (1 - jeu.noir) ** 1.7; E.fillStyle = '#0b0a14';
  for (let y = 0; y < HS; y += 2) { const d = y + 1 - cy, w = Math.abs(d) < R && R > 3 ? Math.round(Math.sqrt(R * R - d * d) / 2) * 2 : 0, g = Math.round(cx) - w, b = Math.round(cx) + w; if (!w) E.fillRect(0, y * k, L * k, 2 * k); else { if (g > 0) E.fillRect(0, y * k, g * k, 2 * k); if (b < L) E.fillRect(b * k, y * k, (L - b) * k, 2 * k); } }
}
function composer() {
  const k = echelle; E.imageSmoothingEnabled = false; E.setTransform(1, 0, 0, 1, 0, 0); E.fillStyle = '#0b0a14'; E.fillRect(0, 0, ecran.width, ecran.height);
  const q = jeu.secousse, z = 1 + 2.3 * q / HS, sx = Math.sin(jeu.t * 70) * q, sy = Math.cos(jeu.t * 55) * q;
  E.save(); E.beginPath(); E.rect(0, 0, L * k, HS * k); E.clip(); E.drawImage(cScene, (L / 2 * (1 - z) + sx) * k, (HS / 2 * (1 - z) + sy) * k, L * z * k, HS * z * k); E.restore();
  if (jeu.noir > 0 && jeu.iris) iris(k); else if (jeu.noir > 0) { E.globalAlpha = Math.ceil(jeu.noir * 6) / 6; E.fillStyle = '#0b0a14'; E.fillRect(0, 0, L * k, HS * k); E.globalAlpha = 1; }
  E.drawImage(cUI, 0, 0, L * k, H * k);
}

// ------------------------------------------------------------------ boucle
let dernier = 0;
function boucle(ms) {
  requestAnimationFrame(boucle);             // d'abord : une erreur d'affichage ne doit jamais figer le jeu
  const dt = Math.min(0.05, (ms - dernier) / 1000 || 0); dernier = ms; jeu.t += dt;
  jeu.secousse = Math.max(0, jeu.secousse - dt * 5); jeu.noir += borne(jeu.noirCible - jeu.noir, -dt * 2.8, dt * 2.8);
  jeu.nuit += borne(jeu.nuitCible - jeu.nuit, -dt * 1.5, dt * 1.5); jeu.effets = jeu.effets.filter(e => jeu.t - e.t0 < e.duree);
  Son.musique(jeu.mode === 'titre' ? 'titre' : jeu.mode === 'jeu' ? jeu.musique !== null ? jeu.musique : salle().musique : f('finActe3') ? 'desierto' : 'fin'); Son.ambiance(jeu.mode === 'jeu' ? salle().ambiance : null);
  if (jeu.mode === 'titre' || jeu.mode === 'fin') return dessinerCarton();
  if (jeu.mode !== 'jeu') return;
  majHero(dt); etat.temps += dt; const cx = borne((jeu.focus !== null ? jeu.focus : hero.x) - L / 2, 0, salle().largeur - L); jeu.camX += (cx - jeu.camX) * Math.min(1, dt * 4);
  const p = jeu.parole; if (p && jeu.t - p.t0 > p.duree) finParole();
  dessinerScene(); dessinerUI(); composer();
}
function taille() {
  const dpr = window.devicePixelRatio || 1, k = Math.min(innerWidth / L, innerHeight / H); echelle = Math.max(1, Math.round(k * dpr));
  ecran.width = L * echelle; ecran.height = H * echelle; ecran.style.width = Math.floor(L * k) + 'px'; ecran.style.height = Math.floor(H * k) + 'px';
}
addEventListener('resize', taille);
document.addEventListener('visibilitychange', () => { if (document.hidden) sauver(); });
async function demarrer() {
  taille(); await Promise.all(IMAGES.map(n => new Promise((r, x) => { const i = new Image(); i.onload = () => { img[n] = i; r(); }; i.onerror = () => x(new Error('image absente : ' + n)); i.src = 'images/' + n + '.png'; })));
  versTitre(); requestAnimationFrame(boucle);
}
