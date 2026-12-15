'use strict';
// Les petites animations : portes qui s'ouvrent, objets qui tremblent, choses qui volent, et la vie des décors.
// Une animation ne bloque jamais le jeu et ne change jamais la partie : si on l'oublie, rien ne casse.
// SALLES[...].ambiance2(g, x) : ce qui bouge tout seul, derrière les personnages. x : décalage de la caméra.
const anims = [];
// d(g, s, x) : s = secondes depuis le début. devant : par-dessus les personnages. Sans durée, elle tient jusqu'à la fin de la scène, ou jusqu'à ranger(elle).
function anim(duree, d, devant = false) { const n = { salle: etat.salle, t0: jeu.t, duree, d, devant }; if (!jeu.passe) anims.push(n); return n; }
const ranger = n => { const i = anims.indexOf(n); if (i >= 0) anims.splice(i, 1); };
function dessinerAnims(g, devant) {
  const x = -Math.round(jeu.camX); if (!devant && salle().ambiance2) salle().ambiance2(g, x);
  for (const n of anims.slice()) {
    if (n.salle !== etat.salle || (n.duree ? jeu.t - n.t0 > n.duree : !jeu.occupe)) ranger(n); else if (n.devant === devant) n.d(g, jeu.t - n.t0, x);
  }
}
// Déplace un bout de ce qui est déjà dessiné (décor compris). À appeler pendant un dessin.
function bouge(g, x, [zx, zy, w, h], dx, dy) {
  let X = zx + x, W = w; if (X < 0) { W += X; X = 0; } W = Math.min(W, L - X); if (W <= 0 || !dx && !dy) return; g.drawImage(cScene, X, zy, W, h, X + Math.round(dx), zy + Math.round(dy), W, h);
}
// Un objet qui tremble.
const tremble = (z, duree = 0.45, force = 1) => anim(duree, (g, s, x) => bouge(g, x, z, Math.sin(s * 55) * force * 1.3, 0));
const saute = (z, haut = 3, duree = 0.35) => anim(duree, (g, s, x) => bouge(g, x, z, 0, -Math.sin(s / duree * Math.PI) * haut));
// Une chose qui tangue : le haut bouge, le bas reste (tour de pancakes, cactus, bouteilles).
const tangue = ([zx, zy, w, h], duree = 1.2, force = 3) => anim(duree, (g, s, x) => { const a = Math.sin(s * 11) * force * (1 - s / duree); for (let i = 0; i < h; i += 2) bouge(g, x, [zx, zy + i, w, 2], a * (1 - i / h), 0); });
// Un morceau de décor redessiné, porte ouverte. Il reste jusqu'à la fin de la scène.
const ouvrir = (nom, x0, y0) => anim(0, (g, s, x) => g.drawImage(img[nom], x0 + x, y0));
// Des miettes : [x, y] de départ, des couleurs, et on laisse tomber. sol : hauteur où elles s'arrêtent.
function miettes(x0, y0, couleurs, n = 14, { vx = 60, vy = 90, sol = 190, duree = 1.1, taille = 2, devant = true } = {}) {
  const l = Array.from({ length: n }, () => [(Math.random() * 2 - 1) * vx, -(0.4 + Math.random() * 0.6) * vy, hasard(couleurs), 1 + Math.round(Math.random() * (taille - 1))]);
  return anim(duree, (g, s, x) => { for (const [a, b, c, t] of l) { g.fillStyle = c; g.fillRect(Math.round(x0 + a * s + x), Math.round(Math.min(sol, y0 + b * s + 170 * s * s)), t, t); } }, devant);
}
// Un objet lancé : il part de [x0, y0], arrive en [x1, y1], en tournant.
const vole = (nom, [x0, y0], [x1, y1], { duree = 0.9, haut = 60, tours = 2, k = 1, devant = true } = {}) => anim(duree, (g, s, x) => {
  const u = s / duree, i = img[nom]; g.save(); g.translate(Math.round(x0 + (x1 - x0) * u + x), Math.round(y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * haut)); g.rotate(Math.round(u * tours * 8) * Math.PI / 4); g.drawImage(i, -Math.round(i.width * k / 2), -Math.round(i.height * k / 2), i.width * k, i.height * k); g.restore();
}, devant);
const NOTE = ['..##', '..#.', '..#.', '###.', '###.'];
function dessinNote(g, x, y, c) { for (const [k, d] of [['#12091c', 1], [c, 0]]) { g.fillStyle = k; NOTE.forEach((l, j) => [...l].forEach((q, i) => { if (q === '#') g.fillRect(Math.round(x) + i + d, Math.round(y) + j + d, 1, 1); })); } }
// Des notes qui montent.
const notes = (x0, y0, n = 4, couleurs = ['#ffd24a', '#ff7a8a', '#7fe8dc']) => anim(0.5 + n * 0.3, (g, s, x) => { for (let i = 0; i < n; i++) { const u = s - i * 0.3; if (u > 0 && u < 1.1) dessinNote(g, x0 + x + Math.sin(u * 6 + i) * 5 + i % 3 * 4 - 4, y0 - u * 26, couleurs[i % couleurs.length]); } }, true);
// Un bouquet de traits autour d'un choc.
const choc = (x0, y0, c = '#fff27a', r = 9, duree = 0.22) => anim(duree, (g, s, x) => { g.fillStyle = c; for (let i = 0; i < 8; i++) { const q = i * Math.PI / 4 + 0.3; for (let k = 0; k < 4; k++) { const d = r * (0.5 + s / duree * 0.6) + k; g.fillRect(Math.round(x0 + x + Math.cos(q) * d), Math.round(y0 + Math.sin(q) * d), 1, 1); } } }, true);
const bouffee = (x0, y0, { n = 7, c = '235,232,225', duree = 1.4, vx = 0, vy = -16, r = 4, devant = true } = {}) => { const l = Array.from({ length: n }, () => [Math.random() * 12 - 6, Math.random() * 8 - 4, Math.random() * 0.4, 0.6 + Math.random() * 0.8]);
  return anim(duree, (g, s, x) => { for (const [a, b, d, v] of l) { const u = (s - d) / (duree - d); if (u < 0 || u > 1) continue; g.fillStyle = `rgba(${c},${(0.55 * (1 - u)).toFixed(2)})`; disque(g, x0 + x + a + vx * s * v, y0 + b + vy * s * v, Math.round(r * (0.4 + u))); } }, devant); };
// Un jet : eau, café, flammes. De haut en bas, ou de côté.
const eau = (x0, y0, h, duree, c = ['#dff4ff', '#a9d8ee']) => anim(duree, (g, s, x) => { const H1 = Math.min(h, s * 90); for (let i = 0; i < H1; i++) { g.fillStyle = c[(i + Math.floor(s * 30)) % 4 < 2 ? 0 : 1]; g.fillRect(x0 + x, y0 + i, 2, 1); } if (H1 >= h) { g.fillStyle = c[0]; g.fillRect(x0 + x - 2 - Math.floor(s * 20) % 2, y0 + h - 1, 6, 1); } });
function dessinFlamme(g, x, y, w, h, t) { for (const [c, k] of [['#d8401c', 1], ['#ff9a2a', 0.68], ['#fff0a0', 0.34]]) { g.fillStyle = c; for (let i = 0; i < w; i++) { const u = i / w * 2 - 1, H1 = h * k * (1 - u * u) * (0.75 + 0.25 * Math.sin(t * 23 + i * 1.7) * Math.cos(t * 13 + i)); if (H1 > 0.5) g.fillRect(Math.round(x + (i - w / 2) * (0.4 + k * 0.6)), Math.round(y - H1), 1, Math.round(H1)); } } }
// De temps en temps : vrai pendant « duree » secondes, toutes les « tous » secondes. u va de 0 à 1.
const parfois = (tous, duree, decal = 0) => { const s = (jeu.t + decal) % tous; return s < duree ? s / duree : -1; };
// Tout le monde joue : on saute sur place, chacun son rythme, et les notes sortent des instruments.
const rythme = (id, marche) => jeu.scene && jeu.scene.rythme && !marche ? Math.round(Math.abs(Math.sin(jeu.t * 7 + (PERSOS[id].voix || 0))) * 2) : 0;
const groupeJoue = () => { if (jeu.scene) jeu.scene.rythme = true; for (const id in gens()) { const p = ou(id); if (!p.cache) notes(p.x, p.y - 92, 5); } notes(hero.x, hero.y - 96, 5); };
