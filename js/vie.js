'use strict';
// L'acte 1 qui bouge : ce qui vit tout seul dans chaque pièce (ambiance2), et les gestes un peu longs à mettre en scène.
IMAGES.push('frigo-ouvert', 'feu', 'placard-ouvert', 'barbecue-ouvert', 'sans-oiseaux', 'trou-poele', 'sans-voiture', 'squelette-toit', 'boite-ouverte', 'armoire-ouverte', 'porte-ouverte', 'squelette-tete', 'voiture',
  'vincent-skate', 'vincent-chute', 'vincent-poele0', 'vincent-poele1', 'vincent-fouille', 'vincent-tire', 'mike-feu', 'mike-vapeur');
const feuilles = (g, x, l, c, tous) => l.forEach(([fx, fy, sol], i) => { const u = parfois(tous, 4.5, i * tous / l.length); if (u >= 0) { g.fillStyle = c[i % c.length]; g.fillRect(Math.round(fx + x + Math.sin(u * 14 + i) * 5 - u * 14), Math.round(fy + (sol - fy) * u), 2, Math.sin(u * 30) > 0 ? 1 : 2); } });
const oiseau = (g, x, y, t, c = '#2a1a22') => { const a = Math.floor(t * 8) % 2; x = Math.round(x); y = Math.round(y); g.fillStyle = c; g.fillRect(x, y, 2, 1); g.fillRect(x - 2, y - (a ? 1 : -1), 2, 1); g.fillRect(x + 2, y - (a ? 1 : -1), 2, 1); };

// ------------------------------------------------------------------ la cuisine
SALLES.cuisine.ambiance2 = (g, x) => {
  const sac = [332, 112, 43, 30]; if (respire(0)) bouge(g, x, sac, 0, -1);      // il respire
  if (parfois(9, 0.5) >= 0) bouge(g, x, [373, 49, 48, 108], Math.round(Math.sin(jeu.t * 70)), 0);      // le frigo se relance
  const u = parfois(4, 0.4); if (u >= 0) { g.fillStyle = '#cfeaf5'; g.fillRect(226 + x, Math.round(94 + u * 9), 1, 2); }      // le robinet
};
async function ouvrirFrigo() {
  jeu.pose = 'vincent-tire'; tremble([373, 49, 48, 108], 0.3); await attendre(350); Son.frigo(); ouvrir('frigo-ouvert', 366, 42);
  anim(0, (g, s, x) => { g.fillStyle = `rgba(190,225,255,${0.045 + 0.012 * Math.sin(jeu.t * 9)})`; for (let i = 0; i < 4; i++) g.fillRect(364 + x - i * 8, 62 + i * 4, 46 + i * 14, 106); }, true);
  bouffee(396, 150, { n: 9, c: '225,240,255', vy: 8, vx: -10, r: 5, duree: 1.8 }); jeu.pose = 'vincent-fouille'; await attendre(700);
}
const ouvrirPlacardMike = () => { Son.crisse(); ouvrir('placard-ouvert', 334, 32); return attendre(500); };
async function allumerFeu() { Son.clac(); await attendre(250); Son.clac(); await attendre(250); if (!f('poelePrise')) ouvrir('feu', 66, 95); anim(0.9, (g, s, x) => dessinFlamme(g, 83 + x, 101, 34, 46 * Math.sin(s / 0.9 * Math.PI), jeu.t), true); jeu.secousse = 3; jeu.pose = 'vincent-sursaute'; await attendre(1000); jeu.pose = null; }
async function robinet() { eau(226, 93, 13, 1.6); bouffee(228, 100, { n: 8, duree: 1.9 }); Son.splash(); await attendre(1100); }
const tourDePancakes = () => tangue([115, 82, 28, 24], 1.3, 4);

// ------------------------------------------------------------------ le salon
const TETE = [226, 72];                      // le squelette : sa tête tombe quand on ne le regarde pas
SALLES.salon.ambiance2 = (g, x) => {
  if (f('francoisSorti')) g.drawImage(img['porte-ouverte'], 12 + x, 36);
  else {
    if (parle('francois') && !troupe.francois) bouge(g, x, [17, 42, 40, 97], Math.sin(jeu.t * 60) * 1.4, 0);      // la porte tremble quand il gueule
    const u = parfois(7, 2.4); if (u >= 0) { g.fillStyle = 'rgba(60,20,10,0.65)'; const p = 20 + u * 34 + x; g.fillRect(Math.round(p), 136, 5, 2); g.fillRect(Math.round(p) + 8, 136, 5, 2); }      // ses pieds passent sous la porte
    const v = parfois(13, 2.6, 5); if (v >= 0) { const w = 1 - (1 - v) ** 2, bx = Math.round(40 + w * 62) + x, by = Math.round(142 + w * 14 - Math.abs(Math.sin(v * 12)) * 5 * (1 - v)); g.globalAlpha = v > 0.85 ? (1 - v) / 0.15 : 1; g.fillStyle = '#7a6a5a'; g.fillRect(bx - 1, by - 1, 6, 6); g.fillStyle = '#f2ead8'; g.fillRect(bx, by, 4, 4); g.fillStyle = '#b8ab98'; g.fillRect(bx + (v * 20 | 0) % 3, by + 1, 2, 1); g.globalAlpha = 1; }      // encore une chanson ratée
  }
  const dos = hero.dir > 0 === hero.x > 242; if (jeu.teteT > jeu.t || dos && !jeu.occupe && parfois(8, 1.6) >= 0) g.drawImage(img['squelette-tete'], TETE[0] + x, TETE[1]);
  feuilles(g, x, [[250, 44, 140], [282, 50, 142]], ['#ffd24a', '#e8a02a'], 17);
  if (jeu.elephant === etat.salle) bouge(g, x, [546, 95, 9, 11], 3, 0);
};
SALLES.salon.entree = async () => {
  if (jeu.elephant === 'revenu') { jeu.elephant = null; if (!f('elephantVu') && !f('mikeReveille') && !f('acte2')) { drapeau('elephantVu'); jeu.focus = 540; await attendre(900); await conversation(['vincent', 'L’éléphant est revenu à sa place.'], ['vincent', '...'], ['vincent', 'Mike dort, pourtant.']); jeu.focus = null; } }
};
const teteTombe = (s = 1.8) => { Son.toc(); jeu.teteT = jeu.t + s; };
async function bougerElephant() { Son.toc(); jeu.elephant = 'salon'; await attendre(500); }
const arbreSonne = () => { tremble([218, 21, 84, 55], 0.5); miettes(262, 50, ['#ffd24a', '#e8a02a', '#fff0a0'], 7, { vx: 34, vy: 14, sol: 142, duree: 1.6, taille: 2, devant: false }); };
// L'ampli : des ondes, et tout ce qui n'est pas fixé saute.
function ondes(fort) {
  anim(fort ? 1.6 : 0.5, (g, s, x) => { for (let i = 0; i < 3; i++) { const r = Math.round((s * 90 + i * 22) % 70); g.fillStyle = `rgba(255,236,150,${(0.7 * (1 - r / 70)).toFixed(2)})`; for (let q = 0; q < 40; q++) { const w = q * Math.PI / 20; g.fillRect(Math.round(296 + x + Math.cos(w) * r), Math.round(122 + Math.sin(w) * r * 0.7), 2, 1); } } });
  tremble([283, 103, 27, 38], fort ? 1.6 : 0.5, fort ? 2 : 1); if (!fort) return;
  arbreSonne(); saute([404, 86, 130, 46], 3, 0.3); saute([525, 148, 22, 20], 6, 0.5); saute([534, 60, 34, 48], 3, 0.4); teteTombe(6); miettes(236, 128, ['#f4ead8'], 3, { vx: 25, vy: 60, sol: 148, duree: 5 });
}
async function feuDeMike() {
  jeu.pose = 'vincent-sursaute'; anim(1.1, (g, s, x) => dessinFlamme(g, 160 + x, 128, 30, 78 * Math.min(1, s * 4) * (1.1 - s) / 1.1, jeu.t), true);
}
async function mikeCrache() {
  const p = troupe.mike, d = p.dir; p.pose = 'mike-feu'; Son.gerbe(); jeu.secousse = 10;
  const j = anim(0, (g, s, x) => { g.fillStyle = `rgba(255,150,40,${0.14 + 0.06 * Math.sin(jeu.t * 31)})`; g.fillRect(0, 0, L, HS); }, true); bouffee(p.x + d * 60, p.y - 70, { n: 10, c: '90,80,85', duree: 2.4 }); await attendre(1100); ranger(j);
  p.pose = 'mike-vapeur'; Son.cafe(); for (const k of [-1, 1]) bouffee(p.x + k * 22, p.y - 66, { n: 8, vx: k * 26, vy: -8, duree: 1.6 }); await attendre(1500); p.pose = null;
}
// Le skate dans le couloir : un aller fier, un retour moins fier, et le skate qui part tout seul.
async function rouler(de, vers, pose, v = 4.2) { hero.x = de; hero.dir = vers > de ? 1 : -1; jeu.pose = pose; while (!jeu.passe && Math.abs(vers - hero.x) > v) { hero.x += Math.sign(vers - hero.x) * v; if (Math.random() < 0.25) miettes(hero.x - hero.dir * 12, hero.y - 2, ['#ffd24a', '#fff6c8'], 2, { vx: 20, vy: 25, sol: hero.y, duree: 0.3, taille: 1 }); await attendre(30); } hero.x = vers; }
async function skateSeul() { const n = anim(0.8, (g, s, x) => { const i = img.skate; g.drawImage(i, Math.round(hero.x + hero.dir * (14 + s * 230) - i.width / 2 + x), Math.round(hero.y - i.height - Math.sin(Math.min(1, s * 1.6) * Math.PI) * 34)); }, true); await attendre(700); Son.boum(); ranger(n); }
const pluieDePapier = (x, y) => miettes(x, y, ['#f6efe0', '#e9dfca', '#ffffff'], 26, { vx: 90, vy: 120, sol: 168, duree: 1.8, taille: 3 });

// ------------------------------------------------------------------ le jardin
const coupDePoele = fort => { jeu.pose = jeu.pose === 'vincent-poele1' ? 'vincent-poele0' : 'vincent-poele1'; if (jeu.pose === 'vincent-poele1') choc(hero.x + hero.dir * 26, hero.y - 52, '#fff27a', fort ? 13 : 9); };
async function poeleSEnvole() {                  // elle part toute seule : le pancake et la spatule restent dans nos mains
  if (!img['poele-vide']) { const c = img['poele-vide'] = toile(34, 14), o = c.getContext('2d'); for (const [k, m] of [['#12091c', 0], ['#3a3a44', 1], ['#24242c', 3]]) { o.fillStyle = k; for (let y = m; y < 14 - m; y++) { const w = Math.round((11 - m) * Math.sqrt(Math.max(0, 1 - ((y - 6.5) / (7 - m)) ** 2))); o.fillRect(11 - w, y, w * 2, 1); } } o.fillStyle = '#12091c'; o.fillRect(21, 4, 13, 5); o.fillStyle = '#3a3a44'; o.fillRect(21, 5, 12, 3); }
  vole('poele-vide', [hero.x + 26, hero.y - 50], [96, 86], { duree: 0.85, haut: 74, tours: 4 }); await attendre(850); Son.boum(); jeu.secousse = 8; drapeau('trou'); choc(96, 86, '#ffffff', 12, 0.35); miettes(96, 86, ['#a8adb5', '#70757d'], 9, { sol: 138, devant: false }); tremble([54, 56, 58, 70], 0.7, 2); await attendre(700);
}
SALLES.jardin.ambiance2 = (g, x) => {
  if (f('trou') || f('spatulePrise')) g.drawImage(img['trou-poele'], 88, 77);
  const u = jeu.envolT !== undefined && jeu.t - jeu.envolT < 6 ? (jeu.t - jeu.envolT) / 6 : parfois(31, 6, 12);      // les oiseaux s'en vont, font un tour, et reviennent
  if (u >= 0) { g.drawImage(img['sans-oiseaux'], 222, 12); for (let i = 0; i < 6; i++) { const q = Math.sin(u * Math.PI), w = u * 9 + i; oiseau(g, 230 + i * 9 - q * (110 + i * 9) + Math.sin(w) * 6, 23 - i - q * (12 + i % 3 * 5) + Math.cos(w * 1.7) * 3, jeu.t + i * 0.3); } }
  for (let i = 0; i < 5; i++) { const t = (jeu.t * 5 + i * 9) % 62; g.fillStyle = '#1a0c0c'; g.fillRect(Math.round(110 + t), 101 + (i + (t / 4 | 0)) % 2, 1, 1); }      // les fourmis de la table
  if (f('spatulePrise') && parfois(11, 0.5) >= 0) bouge(g, x, [54, 56, 58, 70], Math.round(Math.sin(jeu.t * 50)), 0);
};
async function ouvrirBarbecue() { Son.clac(); ouvrir('barbecue-ouvert', 202, 72); bouffee(222, 84, { n: 9, c: '120,115,112', duree: 2.4 }); await attendre(500); }

// ------------------------------------------------------------------ devant la maison
SALLES.porche.ambiance2 = (g, x) => {
  feuilles(g, x, [[150, 30, 150], [214, 36, 146], [262, 46, 140], [120, 24, 160]], ['#d8b84a', '#a8a03a'], 9);
  for (let i = 0; i < 6; i++) bouge(g, x, [[185, 66, 10, 18], [195, 72, 10, 18], [205, 76, 9, 20], [214, 80, 10, 18], [225, 87, 9, 18], [235, 94, 9, 16]][i], Math.round(Math.sin(jeu.t * 2.2 + i * 0.7) * 0.8), 0);      // la guirlande danse
  if (!jeu.depart) { const b = Math.sin(jeu.t * 11) * Math.sin(jeu.t * 7.3); g.fillStyle = `rgba(255,190,60,${(0.28 + 0.14 * b).toFixed(2)})`; g.fillRect(203, 108, 3, 2); g.fillRect(212, 108, 3, 2); g.fillRect(205, 113, 8, 2); }
  for (let i = 0; i < 3; i++) { const u = parfois(2.6, 1, i * 0.9); if (u >= 0) { g.fillStyle = '#ffb04a'; g.fillRect(204 + i * 4, Math.round(101 - u * 4), u > 0.8 ? 3 : 2, u > 0.8 ? 1 : 2); } }      // le punch fait des bulles
  const v = parfois(12, 0.9, 4); if (v >= 0 && !jeu.poubelle) { g.fillStyle = '#12091c'; g.fillRect(27, 99, 10, 4); if (v < 0.4 || v > 0.55) { g.fillStyle = '#fff27a'; g.fillRect(29, 100, 2, 2); g.fillRect(33, 100, 2, 2); } }      // quelqu'un, dans la poubelle
  const w = parfois(38, 9, 20); if (w >= 0) { const X = 340 - w * 380, Y = 200 - Math.abs(Math.sin(w * 26)) * 12, r = jeu.t * 5; ombre(g, X, 202, 7); for (let i = 0; i < 46; i++) { const q = i * 2.4 + r, d = 2 + i % 7; g.fillStyle = i % 3 ? '#a87838' : '#6a4420'; g.fillRect(Math.round(X + Math.cos(q) * d), Math.round(Y - 7 + Math.sin(q) * d), 2, 1); } }      // le virevoltant
  const o = parfois(26, 8, 3); if (o >= 0) oiseau(g, -10 + o * 345, 14 + Math.sin(o * 9) * 6, jeu.t * 0.6);
};
async function ouvrirBoite() { Son.clac(); ouvrir('boite-ouverte', 3, 98); if (!f('flyer')) { miettes(12, 104, ['#ffffff', '#f7e79a', '#ffe9b0'], 23, { vx: 70, vy: 110, sol: 150, duree: 2.2, taille: 3 }); } await attendre(500); }
async function fouillerPoubelle() {                // un javelina fait la grasse matinée
  jeu.poubelle = true; Son.clac(); const s0 = jeu.t, i = img['jav-face'], w = 26, h = Math.round(i.height * 26 / i.width);
  anim(1.9, (g, s, x) => { const u = Math.min(1, s * 5, (1.9 - s) * 5), H1 = Math.round(h * 0.75 * u); if (H1 > 0) g.drawImage(i, 0, 0, i.width, i.height * H1 / h, 19 + x, 101 - H1, w, H1); }); tremble([20, 93, 24, 52], 0.5, 1.5); await attendre(400); Son.groin(); await attendre(1500); jeu.poubelle = false;
}
// Ce qu'on repêche dans le punch : ça saute, ça tourne, ça retombe.
function eclabousse(quoi) {
  miettes(214, 102, ['#ff9a2a', '#ffc46a', '#d86a1a'], 18, { vx: 48, vy: 95, sol: 148 });
  if (quoi) anim(1.5, (g, s, x) => { const X = Math.round(214 + x - s * 10), Y = Math.round(100 - Math.sin(Math.min(1, s / 1.2) * Math.PI) * 54); if (quoi === 'oeil') { g.fillStyle = '#12091c'; disque(g, X, Y, 6); g.fillStyle = '#fffaf0'; disque(g, X, Y, 5); const k = Math.round(Math.sin(s * 9) * 2); g.fillStyle = '#3f8ac8'; disque(g, X + k, Y, 2); g.fillStyle = '#12091c'; g.fillRect(X + k, Y, 1, 1); }
    else { const b = Math.floor(s * 9) % 2 * 3; for (const [y, m] of [[Y - b, -1], [Y + 4 + b, 1]]) { g.fillStyle = '#12091c'; g.fillRect(X - 8, y - 3, 17, 7); g.fillStyle = '#e8647a'; g.fillRect(X - 7, m < 0 ? y - 2 : y + 1, 15, 2); g.fillStyle = '#fffdf2'; for (let i = 0; i < 5; i++) g.fillRect(X - 7 + i * 3, m < 0 ? y : y - 2, 2, 3); } } }, true);
}
// Le départ : la voiture tousse, fume, et vient droit sur nous. Le squelette est sur le toit.
async function demarrerVoiture() {
  await fondu(true); jeu.depart = true; jeu.scene = { cachee: true }; for (const id of ['lionel', 'mike', 'francois']) poser(id, { cache: true }); jeu.focus = 160; await fondu(false);
  let part = null;
  anim(0, (g, s, x) => {
    g.drawImage(img['sans-voiture'], 40 + x, 90); const v = img.voiture, u = part === null ? 0 : Math.min(1, (jeu.t - part) / 1.5), k = 1 + u * u * 3.2, dx = part === null ? Math.round(Math.sin(jeu.t * 62)) : Math.round(Math.sin(jeu.t * 40) * 2), cx = 83 + u * u * 70 + dx + x, bas = 147 + u * u * 190;
    ombre(g, cx - x, bas - 1, 40 * k); g.drawImage(v, Math.round(cx - 43 * k), Math.round(bas - 57 * k), Math.round(v.width * k), Math.round(v.height * k)); const q = img['squelette-toit']; g.drawImage(q, Math.round(cx - 5 * k - q.width * k / 2), Math.round(bas - 49 * k - q.height * k + (Math.sin(jeu.t * 30) > 0 ? 1 : 0)), Math.round(q.width * k), Math.round(q.height * k));
    if (part !== null) { g.fillStyle = `rgba(255,245,190,${0.5 * u})`; disque(g, cx - 28 * k, bas - 28 * k, Math.round(7 * k)); disque(g, cx + 30 * k, bas - 28 * k, Math.round(7 * k)); }
  }, true);
  Son.voiture(); for (let i = 0; i < 3; i++) { bouffee(40, 140, { n: 8, c: '70,64,70', vx: -14, vy: -14, duree: 1.4, r: 6 }); jeu.secousse = 2; await attendre(330); } await dire('lionel', 'Les javelinas nous regardent.');
  part = jeu.t; for (let i = 0; i < 4; i++) { bouffee(70 + i * 16, 148, { n: 8, c: '214,170,130', vy: -10, duree: 1.3, r: 8 }); await attendre(300); } await fondu(true); jeu.depart = false; await attendre(700);
}

// ------------------------------------------------------------------ le studio
const voyants = (g, x, [zx, zy, w, h], n, c) => { for (let i = 0; i < n; i++) { if (Math.sin(jeu.t * (2 + i * 1.3 % 5) + i * 7) > 0.2) { g.fillStyle = c[i % c.length]; g.fillRect(zx + (i * 37) % w + x, zy + (i * 23) % h, 1, 1); } } };
SALLES.regie.ambiance2 = (g, x) => {
  if (f('microPris')) g.drawImage(img['armoire-ouverte'], 317 + x, 120);
  for (const cx of [336, 352]) { g.fillStyle = '#2a2028'; for (let i = 0; i < 3; i++) { const q = jeu.t * 2.4 + i * 2.09; for (let d = 2; d < 6; d++) g.fillRect(Math.round(cx + Math.cos(q) * d) + x, Math.round(95 + Math.sin(q) * d), 1, 1); } }      // les bobines tournent
  for (const [cx, p] of [[338, 0], [350, 2]]) { const q = -1.5 + Math.sin(jeu.t * 5 + p) * 0.5 + Math.sin(jeu.t * 13 + p) * 0.2; g.fillStyle = '#c02a2a'; for (let d = 0; d < 4; d++) g.fillRect(Math.round(cx + Math.cos(q) * d) + x, Math.round(113 + Math.sin(q) * d), 1, 1); }
  voyants(g, x, [174, 118, 36, 8], 12, ['#ff5a4a', '#59e07a', '#ffd24a']); voyants(g, x, [254, 118, 34, 8], 12, ['#59e07a', '#ff5a4a', '#7fd8ff']); voyants(g, x, [92, 94, 40, 4], 4, ['#ff5a4a', '#59e07a']);
  if (!f('cafePris')) { fumee(g, 431, 84); if (parfois(1.7, 0.25) >= 0) bouge(g, x, [420, 83, 23, 27], 0, -1); }      // la cafetière gargouille
  if (jeu.bouton > jeu.t) { g.fillStyle = `rgba(255,40,30,${Math.sin(jeu.t * 18) > 0 ? 0.28 : 0.08})`; g.fillRect(0, 0, L, HS); }
};
async function groinDOrgue() { tremble([413, 110, 55, 58], 0.5); notes(440, 106, 2); Son.groin(); await attendre(300); }
SALLES.prises.ambiance2 = (g, x) => {
  const tape = enPrise() && !f('pancakeOk') && !f('mixOk'), k = jeu.t * 5 % 1;
  if (tape || jeu.scene && jeu.scene.rythme) { if (k < 0.3) bouge(g, x, [322, 97, 32, 9], 0, 1); if ((k + 0.5) % 1 < 0.3) { bouge(g, x, [367, 89, 34, 9], 0, -1); } }      // les cymbales
  if (f('prise') && !f('buzzOk')) { if (Math.sin(jeu.t * 40) > 0.4) bouge(g, x, [210, 118, 32, 34], 1, 0); if (parfois(1.4, 0.25) >= 0) { g.fillStyle = '#fff27a'; for (let i = 0; i < 4; i++) g.fillRect(224 + (Math.random() * 12 | 0) + x, 114 + (Math.random() * 5 | 0), 1, 2); } }      // mon ampli grésille
  for (let i = 0; i < 9; i++) { const u = (jeu.t * 0.05 + i / 9) % 1; g.fillStyle = `rgba(255,240,200,${(0.4 * Math.sin(u * Math.PI)).toFixed(2)})`; g.fillRect(Math.round(268 + i * 9 + Math.sin(jeu.t * 0.5 + i) * 8) + x, Math.round(70 + u * 95), 1, 1); }      // la poussière dans la lumière du micro
};
const poussiere = () => { const p = hero.x; miettes(p, 48, ['#e8dcc8', '#c8b8a0'], 16, { vx: 18, vy: 4, sol: 400, duree: 1.2 }); tremble([Math.max(0, p - 50), 0, 100, 42], 0.3); };
