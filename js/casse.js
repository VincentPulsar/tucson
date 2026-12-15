'use strict';
// Les casse-tête en gros plan : la feuille déchirée, la sauce, les câbles, les cadenas, la console, le blues de Gabriel et le cartel de Paula.
// Chaque casse-tête est un objet : fond (image), indices, resoudre(), dessiner(g), toucher(x, y), et au besoin prise, glisser(x, y), lacher(x, y), bouton (texte) et valider().
IMAGES.push('gp-cables', 'fiche-rouge', 'fiche-jaune', 'fiche-bleue', 'fiche-verte', 'fiche-violette', 'fiche-blanche', 'gp-batterie', 'gp-voix', 'gp-maracas', 'gp-harmonica', 'gp-guitare', 'gp-basse', 'gp-cadenas', 'gp-console', 'gp-sauce', 'gp-parquet');
const BARRE = { laisser: [4, HS + 4, 62, 19], bouton: [106, HS + 4, 108, 19], indice: [L - 62, HS + 4, 58, 19] };
// Ouvre un casse-tête et attend : true si c'est résolu, false si l'on abandonne. On peut toujours y revenir.
async function casseTete(c, intro) {
  const avant = jeu.scene; await fondu(true); c.t0 = jeu.t; c.aide = 0; c.bloque = true; jeu.casse = c; const p = new Promise(r => { c.fin = r; }); await fondu(false); c.bloque = false;      // pas de clic pendant l'ouverture
  if (intro) await pendant(c, () => conversation(...intro));
  if (c.debut) pendant(c, c.debut);
  const ok = await p; await fondu(true); jeu.casse = null; jeu.scene = avant; await fondu(false); return ok;
}
async function pendant(c, fn) { c.bloque = true; c.prise = null; try { await fn(); } finally { c.bloque = false; } }
async function gagneCasse(c, fn) { await pendant(c, async () => { c.fini = jeu.t; if (fn) await fn(); await attendre(700); }); c.fin(true); }
function toucherCasse(x, y) {
  const c = jeu.casse; if (c.bloque || c.fini) return;
  if (dans(x, y, BARRE.laisser)) { Son.clic(); return c.fin(false); }
  if (dans(x, y, BARRE.indice)) { Son.clic(); return void pendant(c, () => aideCasse(c)); }
  if (c.bouton && dans(x, y, BARRE.bouton)) { Son.clic(); return void c.valider(); }
  if (y < HS) c.toucher(x, y);
}
async function aideCasse(c) {                 // deux pistes, puis le saguaro propose de s'en charger
  if (c.aide < c.indices.length) return dire('saguaro', c.indices[c.aide++]);
  await dire('saguaro', 'Je peux le faire à ta place. Je ne le dirai à personne.');
  if (await choisir(['Vas-y, fais-le.', 'Non. J’ai ma fierté.']) === 0) c.auto = true; else return dire('saguaro', 'Elle est où ? Je ne la vois pas d’ici.');
  setTimeout(() => c.resoudre(), 0);
}
function dessinerCasse(g) {
  const c = jeu.casse; g.fillStyle = '#12091c'; g.fillRect(0, 0, L, H); if (c.fond) g.drawImage(img[c.fond], 0, 0, L, HS); c.dessiner(g);
  g.fillStyle = '#1a0f1e'; g.fillRect(0, HS, L, H - HS); g.fillStyle = '#8a3a4a'; g.fillRect(0, HS, L, 1);
  const b = (r, t, k = '#2b1a33') => { const s = !c.bloque && jeu.souris && dans(...jeu.souris, r); boite(g, r, s ? '#b8405a' : k, s ? '#fff27a' : '#8a3a4a'); texte(g, t, r[0] + r[2] / 2, r[1] + 7, '#f7ead0'); };
  b(BARRE.laisser, 'Plus tard'); b(BARRE.indice, 'Je sèche'); if (c.bouton) b(BARRE.bouton, c.bouton, '#8a2a44');
  if (jeu.noir > 0) { g.globalAlpha = jeu.noir; g.fillStyle = '#0b0a14'; g.fillRect(0, 0, L, H); g.globalAlpha = 1; }
}
const melange = t => { const l = t.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const derange = n => { const b = [...Array(n).keys()]; for (;;) { const l = melange(b); if (l.every((v, i) => v !== i)) return l; } };
const graine = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
// Une image agrandie deux fois, posée sur son milieu.
const gros = (g, n, x, y, k = 2) => { const i = img[n]; g.drawImage(i, Math.round(x - i.width * k / 2), Math.round(y - i.height * k / 2), i.width * k, i.height * k); };

// ------------------------------------------------------------------ la chanson déchirée de François
const CHANSON = ['EL DESIERTO', '', 'La luna se apaga', 'como la luz de un farol,', 'cuando el viento se quema', 'de tanto jugar con el sol.', '', 'Perdido en el desierto', 'de cristal, busco mi alma', 'perdida, busco el polvo', 'y la sal.'];
const FEUILLE = { w: 176, h: 150, x: 72, y: 36, c: 4, r: 3 };
function dessinFeuille() {
  const { w, h } = FEUILLE, t = toile(w, h), g = t.getContext('2d'), al = graine(77); g.fillStyle = '#efe0bd'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) { g.fillStyle = al() > 0.5 ? 'rgba(160,120,60,0.10)' : 'rgba(255,255,255,0.25)'; g.fillRect(Math.floor(al() * w), Math.floor(al() * h), 2, 1); }
  for (let y = 24; y < h - 4; y += 11) { g.fillStyle = 'rgba(90,140,190,0.28)'; g.fillRect(6, y, w - 12, 1); } g.fillStyle = 'rgba(200,70,80,0.4)'; g.fillRect(22, 0, 1, h);
  CHANSON.forEach((l, i) => { if (l) texteNu(g, l, 28, 15 + i * 11, i ? '#24408c' : '#a01c34'); });
  g.fillStyle = 'rgba(120,70,30,0.35)'; for (let k = 0; k < 90; k++) { const u = k * Math.PI / 45; g.fillRect(Math.round(146 + Math.cos(u) * 19), Math.round(30 + Math.sin(u) * 17), 2, 2); }      // le rond du verre
  g.fillStyle = '#24408c'; for (const [x, y, W, H2] of [[156, 78, 5, 36], [148, 86, 4, 12], [150, 96, 7, 3], [165, 82, 4, 12], [160, 92, 7, 3]]) g.fillRect(x, y, W, H2);      // un saguaro, barré
  g.fillStyle = '#a01c34'; for (let k = 0; k < 34; k++) { g.fillRect(142 + k, 78 + k, 2, 2); g.fillRect(175 - k, 78 + k, 2, 2); } return t;
}
const scotch = (g, F, u) => { g.fillStyle = `rgba(255,255,255,${0.34 * u})`; for (const [x, y, w, h] of [[40, 43, 34, 11], [118, 93, 34, 11], [38, 92, 12, 30], [126, 12, 12, 30], [80, 118, 12, 26]]) g.fillRect(F.x + x, F.y + y, w, h); };
function puzzleFeuille() {
  const F = FEUILLE, feuille = dessinFeuille(), src = feuille.getContext('2d').getImageData(0, 0, F.w, F.h), al = graine(4242), pw = F.w / F.c, ph = F.h / F.r;
  const dechire = n => { let v = 0; return Array.from({ length: n }, () => v = borne(v + Math.round((al() - 0.5) * 3.4), -5, 5)); };
  const ve = Array.from({ length: F.c - 1 }, (_, i) => dechire(F.h).map(v => Math.round((i + 1) * pw) + v)), ho = Array.from({ length: F.r - 1 }, (_, i) => dechire(F.w).map(v => Math.round((i + 1) * ph) + v));
  const n = (x, y) => x < 0 || y < 0 || x >= F.w || y >= F.h ? -1 : ve.filter(e => x >= e[y]).length + ho.filter(e => y >= e[x]).length * F.c;
  const P = Array.from({ length: F.c * F.r }, (_, i) => ({ i, x0: 999, y0: 999, x1: 0, y1: 0 }));
  for (let y = 0; y < F.h; y++) for (let x = 0; x < F.w; x++) { const p = P[n(x, y)]; p.x0 = Math.min(p.x0, x); p.y0 = Math.min(p.y0, y); p.x1 = Math.max(p.x1, x); p.y1 = Math.max(p.y1, y); }
  for (const p of P) {
    p.w = p.x1 - p.x0 + 1; p.h = p.y1 - p.y0 + 1; p.t = toile(p.w, p.h); p.o = toile(p.w, p.h); const g = p.t.getContext('2d'), d = g.createImageData(p.w, p.h), o = p.o.getContext('2d'); o.fillStyle = '#000';
    for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) {
      const X = x + p.x0, Y = y + p.y0; if (n(X, Y) !== p.i) continue; const bord = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([u, v]) => n(X + u, Y + v) !== p.i);
      const k = (Y * F.w + X) * 4, q = (y * p.w + x) * 4; for (let z = 0; z < 4; z++) d.data[q + z] = src.data[k + z]; if (bord) { d.data[q] = 255; d.data[q + 1] = 250; d.data[q + 2] = 235; } o.fillRect(x, y, 1, 1);
    } g.putImageData(d, 0, 0);
  }
  const cases = melange([...Array(12).keys()]); P.forEach((p, k) => { const s = cases[k]; p.x = [4, 60, 116, 172, 228, 268][s % 6] + Math.random() * 8 - 2; p.y = (s < 6 ? 30 : 150) + Math.random() * 12 - 4; p.x = borne(p.x, 2, L - p.w - 2); p.y = borne(p.y, 28, HS - p.h - 2); });
  const c = {
    fond: 'gp-parquet', P, haut: 34, indices: ['Commence par les coins. Le titre est en rouge, tout en haut. Même un cactus sait ça.', 'Suis la ligne rouge à gauche, et les bouts de mots. La feuille se pose dans le cadre, au milieu.'],
    dessiner(g) {
      g.fillStyle = 'rgba(20,8,14,0.30)'; g.fillRect(F.x, F.y, F.w, F.h); g.fillStyle = 'rgba(255,240,210,0.35)'; for (let i = 0; i < F.w; i += 6) { g.fillRect(F.x + i, F.y, 3, 1); g.fillRect(F.x + i, F.y + F.h, 3, 1); } for (let i = 0; i < F.h; i += 6) { g.fillRect(F.x, F.y + i, 1, 3); g.fillRect(F.x + F.w, F.y + i, 1, 3); }
      for (const p of this.P) { const x = Math.round(p.x), y = Math.round(p.y); if (!p.ok) { g.globalAlpha = 0.45; g.drawImage(p.o, x + (c.prise === p ? 4 : 2), y + (c.prise === p ? 5 : 2)); g.globalAlpha = 1; } g.drawImage(p.t, x, y); }
      if (c.fini) { g.globalAlpha = borne((jeu.t - c.fini) * 1.5, 0, 0.9); g.drawImage(feuille, F.x, F.y); g.globalAlpha = 1; scotch(g, F, borne((jeu.t - c.fini) * 1.5, 0, 1)); }      // une fois recollée, on peut la lire
      if (c.fini) { g.fillStyle = `rgba(255,255,220,${Math.max(0, 0.5 - (jeu.t - c.fini))})`; g.fillRect(F.x, F.y, F.w, F.h); }
    },
    toucher(x, y) { for (let k = P.length - 1; k >= 0; k--) { const p = this.P[k]; if (p.ok || x < p.x || y < p.y || x >= p.x + p.w || y >= p.y + p.h) continue; c.prise = p; c.dx = x - p.x; c.dy = y - p.y; this.P.push(this.P.splice(k, 1)[0]); Son.clic(); return; } },
    glisser(x, y) { c.prise.x = borne(x - c.dx, -10, L - 30); c.prise.y = borne(y - c.dy, 4, HS - 30); },
    lacher() { const p = c.prise, X = F.x + p.x0, Y = F.y + p.y0; if (Math.hypot(p.x - X, p.y - Y) < 11) c.fixer(p); },
    fixer(p) { p.x = F.x + p.x0; p.y = F.y + p.y0; p.ok = true; this.P.splice(this.P.indexOf(p), 1); this.P.unshift(p); Son.toc(); if (P.every(q => q.ok)) gagneCasse(c, async () => { Son.prendre(); await attendre(1400); }); },
    resoudre() { for (const p of P.slice()) if (!p.ok) c.fixer(p); },
  };
  c.P = P.slice(); return c;
}

// ------------------------------------------------------------------ la sauce : la « levanta-muertos »
const RECETTE = { punch: 2, bonbons: 3, melinda: 4 };
function puzzleSauce() {
  const C = { punch: 0, bonbons: 0, melinda: 0 }, vole = [], Z = { bonbons: [40, 158], punch: [90, 154], melinda: [256, 154] }, TASSE = [155, 112];
  const c = {
    fond: 'gp-sauce', bouton: 'Touiller', haut: 98, C, indices: ['Compte sur tes doigts. Une basse a quatre cordes. Un batteur a deux baguettes.', 'Deux louches de punch, trois bonbons, quatre gouttes de Malinda. Et si tu te trompes, touche la tasse : tu vides tout.'],
    dessiner(g) {
      boite(g, [14, 8, 292, 58], '#f2e3bd', '#12091c'); g.fillStyle = '#c02a2a'; g.fillRect(15, 9, 290, 13); texte(g, 'LEVANTA-MUERTOS : POUR RÉVEILLER UN MORT', L / 2, 12, '#ffe9a0');
      texteNu(g, 'Punch : une louche par baguette de batteur.', 22, 27, '#2a1d20'); texteNu(g, 'Cannelle : un bonbon par musicien, sauf le chanteur.', 22, 39, '#2a1d20'); texteNu(g, 'Malinda : une goutte par corde de basse.', 22, 51, '#2a1d20');
      for (const k in Z) { const [x, y] = Z[k], s = !c.bloque && jeu.souris && Math.hypot(jeu.souris[0] - x, jeu.souris[1] - y) < 24; ombre(g, x + jeu.camX, y + 21, 18); gros(g, k, x, y - (s ? 2 : 0)); texte(g, { punch: 'Punch', bonbons: 'Cannelle', melinda: 'Malinda' }[k], x, y + 28, s ? '#fff27a' : '#ffffff'); for (let i = 0; i < C[k]; i++) { g.fillStyle = '#12091c'; g.fillRect(x - C[k] * 3 + i * 6 - 1, y + 38, 5, 7); g.fillStyle = '#fff27a'; g.fillRect(x - C[k] * 3 + i * 6, y + 39, 3, 5); } }
      const n = C.punch + C.bonbons + C.melinda; if (n) { const u = Math.min(1, n / 9), cy = 93 + Math.round((1 - u) * 7), rouge = C.melinda / n; g.save(); g.beginPath(); g.ellipse(154.5, 93, 31.5, 5.8, 0, 0, 7); g.clip(); g.fillStyle = `rgb(${Math.round(214 - rouge * 30)},${Math.round(112 - rouge * 80)},${Math.round(24 + rouge * 6)})`; for (let y = -6; y <= 6; y++) { const w = Math.round(32 * Math.sqrt(1 - (y / 6.4) ** 2)); g.fillRect(154 - w, cy + y, w * 2, 1); } g.fillStyle = 'rgba(255,230,170,0.5)'; for (let i = 0; i < 3; i++) g.fillRect(138 + i * 13 + Math.round(Math.sin(jeu.t * 2 + i * 2) * 4), cy - 2 + i % 2 * 3, 5, 1); g.restore(); }      // la tasse se remplit
      if (n) for (let i = 0; i < 3; i++) { const u = (jeu.t * 0.5 + i / 3) % 1; g.fillStyle = `rgba(255,${200 - C.melinda * 25},90,${0.7 * (1 - u)})`; g.fillRect(Math.round(TASSE[0] - 12 + i * 11 + Math.sin(u * 8 + i) * 3), Math.round(TASSE[1] - 26 - u * 22), 3, 3); }
      for (let i = vole.length - 1; i >= 0; i--) { const v = vole[i], u = (jeu.t - v.t) / 0.4; if (u >= 1) { vole.splice(i, 1); continue; } const [x, y] = Z[v.k]; { const X = Math.round(x + (TASSE[0] - x) * u), Y = Math.round(y + (TASSE[1] - 16 - y) * u - Math.sin(u * 3.14) * 46), q = v.k === 'bonbons' ? 4 : 5; g.fillStyle = '#12091c'; g.fillRect(X - q - 1, Y - q - 1, q * 2 + 2, q * 2 + 2); g.fillStyle = { bonbons: '#b8202c', punch: '#f0962a', melinda: '#e2301c' }[v.k]; g.fillRect(X - q, Y - q, q * 2, q * 2); g.fillStyle = 'rgba(255,255,255,0.6)'; g.fillRect(X - q, Y - q, 3, 2); } }
    },
    toucher(x, y) {
      for (const k in Z) if (Math.hypot(x - Z[k][0], y - Z[k][1]) < 26) { if (C[k] >= 6) return void pendant(c, () => moi('Six, déjà. Après, il faut un permis.')); C[k]++; vole.push({ k, t: jeu.t }); if (k === 'bonbons') Son.toc(); else Son.splash(); return; }
      if (Math.abs(x - TASSE[0]) < 36 && Math.abs(y - TASSE[1] - 14) < 42 && C.punch + C.bonbons + C.melinda) { C.punch = C.bonbons = C.melinda = 0; Son.splash(); pendant(c, () => moi('Dans l’évier. ... L’évier a fait « aïe ».')); }
    },
    valider() {
      if (!(C.punch + C.bonbons + C.melinda)) return void pendant(c, () => moi('Touiller du vide. C’est ce que fait notre label.'));
      const bon = Object.keys(RECETTE).every(k => C[k] === RECETTE[k]); if (bon) return void gagneCasse(c, async () => { Son.cafe(); jeu.secousse = 3; await attendre(900); await conversation(['vincent', 'Ça fume. Il n’y a pas de feu. Ça fume quand même.'], ['vincent', 'La cuillère a raccourci. C’est prêt.']); });
      const t = C.melinda > 4 ? 'Je goûte... J’ai entendu une couleur. Trop de Malinda.' : C.melinda < 4 ? 'Je goûte... C’est doux. Mike appellerait ça « de l’eau ». Plus de Malinda.' : C.punch > 2 ? 'Je goûte... Trop de punch. Il ne se réveillerait pas, il chanterait.' : C.punch < 2 ? 'Je goûte... Ça colle au palais. Il manque du punch.' : C.bonbons > 3 ? 'Je goûte... On dirait Noël, en prison. Trop de cannelle.' : 'Je goûte... Ça brûle, mais sans politesse. Il manque de la cannelle.';
      pendant(c, async () => { Son.cafe(); await attendre(500); await moi(t); C.punch = C.bonbons = C.melinda = 0; Son.splash(); });
    },
    resoudre() { Object.assign(C, RECETTE); c.valider(); },
  }; return c;
}

// ------------------------------------------------------------------ des roues à aligner : les cadenas, et le cartel de la galerie
// roues : une liste de choix par roue. bon : la bonne réponse. essai(valeurs) : ce qui se passe quand c'est faux.
function puzzleRoues({ fond, roues, depart, bon, boites, indices, bouton, essai, joli, haut, decor }) {
  const V = depart.slice(), mv = V.map(() => [0, -9]);
  const c = {
    fond, bouton, indices, haut: haut || 34, V,
    dessiner(g) {
      if (decor) decor(g);
      boites.forEach(([x, y, w, h], i) => {
        const R = roues[i], n = R.length, s = !c.bloque && jeu.souris && dans(...jeu.souris, [x, y - 16, w, h + 32]), haut2 = s && jeu.souris[1] < y + h / 2; const glisse = mv[i][0] * borne(1 - (jeu.t - mv[i][1]) / 0.14, 0, 1);
        if (joli) joli(g, x, y, w, h); g.save(); g.beginPath(); g.rect(x + 1, y + 1, w - 2, h - 2); g.clip();
        for (let d = -1; d <= 1; d++) { const t = String(R[(V[i] + d + n) % n]), k = w < 50 ? 2 : 1, Y = y + h / 2 + (d + glisse) * h * 0.72; g.globalAlpha = d ? 0.35 : 1; const m = Police.image(t, '#2a1d20', null); g.drawImage(m, Math.round(x + w / 2 - m.width * k / 2), Math.round(Y - m.height * k / 2), m.width * k, m.height * k); } g.restore(); g.globalAlpha = 1;
        if (w > 100) { const v = !c.bloque && jeu.souris && dans(...jeu.souris, [x - 22, y, w + 44, h]), k = v && jeu.souris[0] > x + w / 2; if (v) { g.fillStyle = 'rgba(255,242,122,0.22)'; g.fillRect(k ? x + w / 2 : x, y, w / 2, h); } fleche(g, x - 11, y + (h >> 1), 'gauche'); fleche(g, x + w + 11, y + (h >> 1), 'droite'); return; }
        fleche(g, x + (w >> 1), y - 8, 'haut'); fleche(g, x + (w >> 1), y + h + 8, 'bas'); if (s) { g.fillStyle = 'rgba(255,242,122,0.18)'; g.fillRect(x, haut2 ? y - 16 : y + h / 2, w, h / 2 + 16); }
      });
    },
    toucher(x, y) { boites.forEach(([X, Y, w, h], i) => { if (w > 100 ? !dans(x, y, [X - 22, Y - 4, w + 44, h + 8]) : x < X - 2 || x >= X + w + 2 || y < Y - 22 || y >= Y + h + 22) return; const d = (w > 100 ? x < X + w / 2 : y < Y + h / 2) ? -1 : 1; V[i] = (V[i] + d + roues[i].length) % roues[i].length; mv[i] = [d, jeu.t]; Son.clic(); }); },
    valider() { const v = V.map((k, i) => roues[i][k]); if (v.join('|') === bon.join('|')) return void gagneCasse(c, async () => { Son.clac(); jeu.secousse = 2; await attendre(500); }); pendant(c, () => essai(v)); },
    resoudre() { bon.forEach((b, i) => { V[i] = roues[i].indexOf(b); }); c.valider(); },
  }; return c;
}
const CHIFFRES = [...'0123456789'];
const BOITES_CADENAS = [0, 1, 2, 3].map(i => [74 + i * 44, 119, 40, 29]);
const laiton = (g, x, y, w, h) => { g.fillStyle = '#12091c'; g.fillRect(x - 1, y - 1, w + 2, h + 2); g.fillStyle = '#e8d9a8'; g.fillRect(x, y, w, h); g.fillStyle = '#b89a55'; g.fillRect(x, y, w, 4); g.fillRect(x, y + h - 4, w, 4); g.fillStyle = '#f8efcf'; g.fillRect(x, y + (h >> 1) - 4, w, 5); };
const puzzleCadenas = (code, indices, essai) => puzzleRoues({ fond: 'gp-cadenas', roues: Array(4).fill(CHIFFRES), depart: [0, 0, 0, 0], bon: [...code], boites: BOITES_CADENAS, indices, bouton: 'Tirer dessus', joli: laiton, haut: 46, essai: v => essai(v.join('')) });

// ------------------------------------------------------------------ les câbles du studio
// Les étiquettes sont de Craig. Dans l'ordre : ce que chaque entrée attend.
const ENTREES = [['NOISE', 'batterie'], ['MORE|NOISE', 'guitare'], ['SLEEP', 'basse'], ['COM-|PLAINTS', 'voix'], ['TCHIKI', 'maracas'], ['HARMO-|NICA', 'harmonica']];
const INSTRUMENTS = {
  batterie: ['Batterie', 'lionel', 'Toc. ... Toc.'], guitare: ['Ma guitare', 'vincent', 'Ça, c’est ma guitare. Elle s’excuse.'], basse: ['Basse', 'mike', 'Zzz... en sol... zzz...'], voix: ['Voix', 'francois', 'POURQUOI ÇA TOMBE TOUJOURS SUR MOI ?!'],
  maracas: ['Maracas', 'sergio', '¡Tchiki tchiki tchiki!'], harmonica: ['Harmonica', 'craig', 'That one is perfect. || Celui-là, il est parfait.'],
};
const ORDRE_BAS = ['voix', 'maracas', 'batterie', 'harmonica', 'guitare', 'basse'];
// Un câble rond : une ombre au sol, un contour, la couleur, et un reflet. Les points se suivent, au pixel près.
const FIL = { rouge: ['#7c1a14', '#d8402e', '#ff9a7c'], jaune: ['#8a5a0c', '#eea81e', '#ffe08a'], bleue: ['#1c557e', '#4aa4dc', '#b4e4ff'], verte: ['#245a28', '#4fa34a', '#b4f0a0'], violette: ['#45286e', '#8e62c4', '#d8b8ff'], blanche: ['#77727a', '#d9d4cc', '#ffffff'] };
function fil(g, l, [sombre, clair, reflet], sol = 3) {
  const trait = (c, x0, y0, w, h) => { g.fillStyle = c; for (const [x, y] of l) g.fillRect(x + x0, y + y0, w, h); };
  if (sol) trait('rgba(10,4,16,0.16)', -2, sol, 5, 3);
  trait('#12091c', -3, -2, 7, 5); trait('#12091c', -2, -3, 5, 7); trait(sombre, -2, -1, 5, 3); trait(sombre, -1, -2, 3, 5); trait(clair, -2, -1, 4, 2); trait(clair, -1, -2, 2, 3); trait(reflet, -1, -1, 1, 1);
}
const contours = {};
function contour(g, nom, x, y, c = '#fff27a') {     // un liseré de couleur autour d'une image
  let t = contours[nom + c]; if (!t) { const i = img[nom]; t = contours[nom + c] = toile(i.width, i.height); const o = t.getContext('2d'); o.drawImage(i, 0, 0); o.globalCompositeOperation = 'source-in'; o.fillStyle = c; o.fillRect(0, 0, i.width, i.height); }
  for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) g.drawImage(t, x + a, y + b);
}
function puzzleCables(manque) {
  const sx = i => Math.round(32.5 + i * 51), SY = 56, bx = i => 28 + i * 53, BY = 186, al = graine(1 + Math.floor(Math.random() * 1e6)), d = derange(6), coul = ['rouge', 'jaune', 'blanche', 'verte', 'bleue', 'violette'];
  const K = ORDRE_BAS.map((id, i) => ({ id, i, c: coul[i], n1: [bx(i) + (al() - 0.5) * 50, 146 - al() * 8], n2: [50 + al() * 220, 116 + al() * 28], n3: [50 + al() * 220, 108 + al() * 30] }));
  const bonne = id => ENTREES.findIndex(e => e[1] === id); K.forEach(k => { k.s = d[bonne(k.id)]; });
  const bout = k => c.prise === k ? [c.X, c.Y + 22] : [sx(k.s), SY + 33];      // là où le câble sort de la fiche
  const chemin = k => {                       // une courbe qui passe par tous les points, en pixels
    const p = [[bx(k.i), 174], k.n1, k.n2, k.n3, [bout(k)[0], bout(k)[1] + 14], bout(k)], l = []; for (let s = 0; s < p.length - 1; s++) { const [a0, b0, c0, d0] = [p[Math.max(0, s - 1)], p[s], p[s + 1], p[Math.min(p.length - 1, s + 2)]]; for (let u = 0; u < 1; u += 0.03) { const f1 = q => 0.5 * (2 * b0[q] + (c0[q] - a0[q]) * u + (2 * a0[q] - 5 * b0[q] + 4 * c0[q] - d0[q]) * u * u + (3 * b0[q] - a0[q] - 3 * c0[q] + d0[q]) * u * u * u); const P = [Math.round(f1(0)), Math.round(f1(1))], Q = l[l.length - 1] || P, m = Math.ceil(Math.max(Math.abs(P[0] - Q[0]), Math.abs(P[1] - Q[1])) / 2); for (let z = 1; z < m; z++) l.push([Math.round(Q[0] + (P[0] - Q[0]) * z / m), Math.round(Q[1] + (P[1] - Q[1]) * z / m)]); l.push(P); } } return l;
  };
  const vu = k => !(c.manque && k.id === 'maracas');
  const c = {
    fond: 'gp-cables', bouton: 'Faire un essai', haut: 96, K, manque, verts: [], indices: ['Craig a écrit ce qu’il pense de vous. « NOISE », le bruit. « SLEEP », le sommeil. « COMPLAINTS », les plaintes. Qui dort ? Qui se plaint ?', 'Noise : batterie. More noise : ta guitare. Sleep : la basse. Complaints : la voix. Tchiki : les maracas. Et l’harmonica... tu as trouvé tout seul.'],
    dessiner(g) {
      ENTREES.forEach(([t], i) => {            // l'étiquette sur le scotch, et le voyant
        const x = sx(i), l = t.split('|'); l.forEach((m, n) => texteNu(g, m, x - (Police.largeur(m) >> 1), (l.length > 1 ? 14 : 19) + n * 9, '#2a1410')); if (c.verts[i] === undefined) return;
        g.fillStyle = c.verts[i] ? 'rgba(108,240,122,0.28)' : 'rgba(255,74,58,0.28)'; disque(g, x + 16, 39, 7); g.fillStyle = c.verts[i] ? '#5ae06a' : '#f0402e'; disque(g, x + 16, 39, 3); g.fillStyle = '#ffffff'; g.fillRect(x + 15, 37, 2, 1);
      });
      const pres = !c.bloque && jeu.souris && c.sous(...jeu.souris);
      for (const k of c.K) if (vu(k) && c.prise !== k) fil(g, chemin(k), FIL[k.c]);
      ORDRE_BAS.forEach((id, i) => {
        const x = bx(i), m = img['gp-' + id], absent = c.manque && id === 'maracas', w = Police.largeur(INSTRUMENTS[id][0]) + 6; g.fillStyle = 'rgba(10,4,16,0.35)'; g.fillRect(x - (m.width >> 1) + 3, 186, m.width - 6, 3);
        if (absent) g.globalAlpha = 0.45; g.drawImage(m, x - (m.width >> 1), 188 - m.height); g.globalAlpha = 1;
        g.fillStyle = '#12091c'; g.fillRect(x - (w >> 1) - 1, BY + 5, w + 2, 15); g.fillStyle = absent ? '#b8a890' : '#f2e3bd'; g.fillRect(x - (w >> 1), BY + 6, w, 13); texteNu(g, INSTRUMENTS[id][0], x - (w >> 1) + 3, BY + 9, '#2a1d20');
      });
      for (const k of c.K) if (vu(k) && c.prise !== k) {      // branchée : le métal est dans le trou, on ne voit que le manche
        const x = sx(k.s) - 8; if (pres === k) { g.save(); g.beginPath(); g.rect(x - 2, SY - 4, 21, 40); g.clip(); contour(g, 'fiche-' + k.c, x, SY - 25); g.restore(); } g.drawImage(img['fiche-' + k.c], 0, 22, 17, 36, x, SY - 3, 17, 36);
      }
      const k = c.prise; if (k) { fil(g, chemin(k), FIL[k.c], 9); contour(g, 'fiche-' + k.c, c.X - 8, c.Y - 35); g.drawImage(img['fiche-' + k.c], c.X - 8, c.Y - 35); }
    },
    sous(x, y) { return c.K.slice().reverse().find(k => vu(k) && Math.abs(x - sx(k.s)) < 22 && y > SY - 16 && y < SY + 42); },
    toucher(x, y) { const k = c.sous(x, y); if (!k) return; c.prise = k; c.glisser(x, y); c.K.push(c.K.splice(c.K.indexOf(k), 1)[0]); c.verts = []; Son.clic(); },
    glisser(x, y) { c.X = Math.round(borne(x, 10, L - 10)); c.Y = Math.round(borne(y, 38, 140)); },
    lacher(x) { const k = c.prise, i = borne(Math.round((x - 32.5) / 51), 0, 5), o = c.K.find(q => q !== k && q.s === i); if (i !== k.s) { if (o) o.s = k.s; k.s = i; Son.clac(); } },
    async valider() {
      if (c.manque) return void pendant(c, async () => { await conversation(['craig', 'Five cables. Six inputs. I can count. || Cinq câbles. Six entrées. Je sais compter.'], ['vincent', 'Il manque celui des maracas.'], ['sergio', 'No maracas, no record! || Pas de maracas, pas de disque !']); }).then(() => c.fin(false));
      c.verts = ENTREES.map((e, i) => c.K.find(k => k.s === i).id === e[1]); const n = c.verts.filter(Boolean).length;
      if (n === 6) return void gagneCasse(c, async () => { Son.groupe(); await attendre(1500); await conversation(['craig', 'Everybody’s where I put them. || Chacun est là où je l’ai mis.'], ['francois', 'Attends. C’est QUI, « Complaints » ?']); });
      const i = hasard(ENTREES.map((_, q) => q).filter(q => !c.verts[q]).map(String)), q = ENTREES[i], I = INSTRUMENTS[c.K.find(k => k.s === +i).id], nom = q[0].replace('-|', '').replace('|', ' ');
      pendant(c, () => conversation(['craig', `« ${nom} ». Go. || « ${nom} ». Vas-y.`], [I[1], I[2]], ['craig', hasard(['Wrong hole. || Mauvais trou.', 'That’s not what I wrote. || C’est pas ce que j’ai écrit.', 'No. But it’s OK. || Non. Mais c’est OK.'])], ['vincent', n ? n + ' sur 6. ' + (n > 2 ? 'On y est presque.' : 'C’est un début.') : 'Zéro sur six. On est constants.']));
    },
    resoudre() { if (c.manque) return void pendant(c, () => dire('saguaro', 'Il te manque un câble, gros. Même moi, je ne peux rien y faire. Cherche derrière la console.')); c.K.forEach(k => { k.s = bonne(k.id); }); c.valider(); },
  }; return c;
}

// ------------------------------------------------------------------ la console de Craig
const CURSEURS = [['Lionel', 'lionel', 'Je m’en fous. Mais pas tout en bas.'], ['Mike', 'mike', 'Un cran au-dessus de Lionel. Un seul.'], ['Moi', 'vincent', 'Moi ? Juste en dessous de François. Un cran. Sinon, il boude.'], ['François', 'francois', 'Personne au-dessus de moi. PERSONNE.'], ['Sergio', 'sergio', 'All of me! Everywhere! || Tout moi ! Partout !']];
const MIX = [2, 3, 4, 5, 1];
const CONSOLE = { x: [63, 111, 160, 209, 257], y0: 90, pas: 20 };      // où sont les cinq fentes sur le dessin
function puzzleConsole() {
  const N = [3, 3, 3, 3, 3], Y = n => CONSOLE.y0 + (5 - n) * CONSOLE.pas; let harmo = 0, vuT = jeu.t;
  const HX = 303, HY = n => 178 - n * 12;
  const c = {
    fond: 'gp-console', bouton: 'Écouter', haut: 60, N, debut: async () => { Son.lecture(); await attendre(400); chanson(); },      // Craig lance la bande : le groupe joue pendant qu'on règle
    indices: ['Touche les noms, en bas : chacun te redit ce qu’il veut. Et Craig ne veut pas deux fois le même niveau.', 'François sur 5. Toi sur 4. Mike sur 3. Lionel sur 2. Et Sergio sur 1, le pauvre. N’oublie pas de redescendre l’harmonica.'],
    dessiner(g) {
      if (!c.bloque && !c.fini) harmo = Math.min(5, harmo + Math.min(0.1, jeu.t - vuT) * 0.16); vuT = jeu.t; const h = Math.floor(harmo);
      CURSEURS.forEach(([nom], i) => {
        const x = CONSOLE.x[i], y = c.prise === i ? c.Y : Y(N[i]); for (let n = 1; n <= 5; n++) { g.fillStyle = 'rgba(242,227,189,0.5)'; g.fillRect(x - 13, Y(n), 5, 1); texte(g, String(n), x - 17, Y(n) - 3, N[i] === n ? '#fff27a' : '#8a8494'); }
        g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillRect(x - 9, y - 5, 22, 14); g.fillStyle = c.prise === i ? '#fff27a' : '#0d0714'; g.fillRect(x - 11, y - 8, 22, 15); g.fillStyle = ['#59b4d8', '#9a7ae0', '#f0bd3a', '#e2503c', '#6cc070'][i]; g.fillRect(x - 10, y - 7, 20, 13); g.fillStyle = 'rgba(255,255,255,0.45)'; g.fillRect(x - 10, y - 7, 20, 2); g.fillStyle = '#ffffff'; g.fillRect(x - 10, y - 1, 20, 1);
        const w = Police.largeur(nom) + 6, s = !c.bloque && jeu.souris && dans(...jeu.souris, [x - 23, 188, 46, 18]); g.fillStyle = '#0d0714'; g.fillRect(x - (w >> 1) - 1, 190, w + 2, 15); g.fillStyle = s ? '#fff27a' : '#f2e3bd'; g.fillRect(x - (w >> 1), 191, w, 13); texteNu(g, nom, x - (w >> 1) + 3, 194, '#2a1d20');
      });
      g.fillStyle = '#05030a'; g.fillRect(HX - 2, 116, 4, 66); const y = HY(h); g.fillStyle = '#0d0714'; g.fillRect(HX - 9, y - 5, 18, 10); g.fillStyle = h ? '#ff6b6b' : '#b8b8c8'; g.fillRect(HX - 8, y - 4, 16, 8); texte(g, 'harmonica', 292, 102, h ? '#ff9a8a' : '#b8b8c8');
      if (h > 1 && Math.floor(jeu.t * 2) % 2) texte(g, '♪', HX - 14, y - 12, '#ff9a8a');
    },
    toucher(x, y) {
      if (x > 284 && y > 96) { if (harmo >= 1) { Son.clac(); harmo = 0; pendant(c, () => dire('craig', hasard(['Who touched that? || Qui a touché à ça ?', 'It’s OK. I can wait. || C’est OK. J’ai le temps.', 'It was doing something. || Il servait à quelque chose.']))); } return; }
      const i = CONSOLE.x.findIndex(X => Math.abs(x - X) < 23); if (i < 0) return; if (y >= 186) return void pendant(c, () => dire(CURSEURS[i][1], CURSEURS[i][2])); if (y < 84) return; c.prise = i; c.Y = borne(y, Y(5), Y(1)); Son.clic();
    },
    glisser(x, y) { c.Y = borne(y, Y(5), Y(1)); N[c.prise] = borne(5 - Math.round((c.Y - CONSOLE.y0) / CONSOLE.pas), 1, 5); },
    lacher(x, y) { c.glisser(x, y); Son.toc(); },
    valider() {
      const [l, m, v, fr, s] = N;
      if (new Set(N).size < 5) return void pendant(c, () => conversation(['craig', 'Five people, five levels. No ties. This isn’t a democracy. || Cinq personnes, cinq niveaux. Pas d’ex æquo. On n’est pas en démocratie.']));
      const pas = fr !== 5 ? 3 : v !== 4 ? 2 : l === 1 ? 0 : m !== l + 1 ? 1 : -1; Son.lecture(); chanson();
      if (pas >= 0) return void pendant(c, async () => { await attendre(900); await conversation([CURSEURS[pas][1], ['Pas tout en bas, j’ai dit.', 'Un cran au-dessus de Lionel, mon joufflu. Pas deux. Pas zéro. UN.', 'On ne m’entend pas. Enfin, on m’entend trop. Je dois être juste sous François.', 'JE M’ENTENDS PAS !'][pas]]); });
      if (harmo >= 1) return void pendant(c, async () => { await attendre(700); Son.harmonica(); await attendre(1400); await conversation(['francois', 'Non.'], ['mike', 'Non.'], ['lionel', 'Non.'], ['craig', 'It’s OK. || C’est OK.']); harmo = 0; await moi('L’harmonica est redescendu. Vite, on réécoute avant qu’il remonte.'); });
      gagneCasse(c, async () => { await attendre(3500); await conversation(['craig', '...'], ['craig', 'It’s OK. || C’est OK.'], ['vincent', 'Il l’a dit en souriant ! Vous avez vu ?'], ['sergio', 'I can’t hear me! || Je ne m’entends pas !'], ['mike', 'Moi non plus. C’est parfait.']); });
    },
    resoudre() { MIX.forEach((n, i) => { N[i] = n; }); harmo = 0; c.valider(); },
  }; return c;
}

