'use strict';
// Bruitages, ambiances et musiques. Les vrais sons sont dans jeu/sons.
// S'il en manque un, le navigateur en fabrique un de secours : le jeu marche toujours, même sans aucun fichier.
const Son = (() => {
  let ctx = null, maitre, busBruit, busFond, coupe = false;
  try { coupe = localStorage.getItem('tucson-muet') === '1'; } catch (e) {}
  const index = typeof SONS === 'undefined' ? {} : SONS;
  const bruts = {}, prets = {}, dernier = {}; let feule = 0;
  const enCours = new Set(), tenus = {};

  // ---------------------------------------------------------------- démarrage (le navigateur exige un premier toucher)
  function ouvrir() {
    if (!ctx) {
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ctx = new A();
      const g = (v, vers) => { const n = ctx.createGain(); n.gain.value = v; n.connect(vers); return n; };
      const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -9; lim.knee.value = 6; lim.ratio.value = 14; lim.attack.value = 0.002; lim.release.value = 0.18; lim.connect(ctx.destination);   // rien ne sature quand tout sonne à la fois
      maitre = g(coupe ? 0 : 0.75, lim); busBruit = g(1, maitre); busFond = g(1, maitre);
      for (const id in bruts) if (!long(id)) decoder(id);
    }
    if (ctx.state !== 'running' && !document.hidden) ctx.resume();
    return ctx;
  }
  const passe = () => typeof jeu !== 'undefined' && jeu.passe;       // scène sautée : on ne joue pas tout d'un coup
  const pret = () => coupe || passe() ? null : ouvrir();
  document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume(); });

  // ---------------------------------------------------------------- fichiers
  const long = id => /^[am]_/.test(id);                              // ambiances et musiques : décodées seulement au besoin
  function recevoir(id, b64) {
    const s = atob(b64), o = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) o[i] = s.charCodeAt(i);
    bruts[id] = o.buffer; if (ctx && !long(id)) decoder(id);
  }
  function decoder(id) {
    if (!prets[id]) prets[id] = ctx.decodeAudioData(bruts[id].slice(0)).then(b => { prets[id].son = b; return b; }).catch(e => { console.warn('son illisible : ' + id, e); });
    return prets[id];
  }
  function charger() {                                               // les petits d'abord, sans bloquer le jeu
    const l = Object.values(index).flatMap(s => s.f).sort((a, b) => long(a) - long(b));
    const suivant = () => { const id = l.shift(); if (!id) return; const s = document.createElement('script'); s.src = 'sons/' + id + '.js'; s.onload = s.onerror = () => { s.remove(); suivant(); }; document.head.append(s); };
    suivant(); suivant();
  }
  addEventListener('load', charger);

  // ---------------------------------------------------------------- jouer un bruitage
  function tirer(nom) {
    const l = (index[nom] ? index[nom].f : []).filter(id => prets[id] && prets[id].son); if (!l.length) return null;
    const c = l.length > 1 ? l.filter(id => id !== dernier[nom]) : l, id = c[Math.floor(Math.random() * c.length)]; dernier[nom] = id; return prets[id].son;
  }
  function joue(nom, secours, { vol = 1, duree = 0 } = {}) {
    const c = pret(); if (!c) return; const b = tirer(nom); if (!b) { if (secours) secours(); return; }
    const i = index[nom], s = c.createBufferSource(), g = c.createGain(), t = c.currentTime; s.buffer = b;
    if (i.hauteur) s.playbackRate.value = 1 + (Math.random() * 2 - 1) * i.hauteur;
    g.gain.value = i.vol * vol; s.connect(g).connect(busBruit);
    if (i.boucle) { s.loop = true; [s.loopStart, s.loopEnd] = i.boucle; }
    if (duree) { g.gain.setValueAtTime(i.vol * vol, t + Math.max(0, duree - 0.12)); g.gain.linearRampToValueAtTime(0, t + duree); }
    const e = { s, g }; enCours.add(e); s.onended = () => enCours.delete(e); s.start(t); if (duree) s.stop(t + duree + 0.02);
  }
  // Un roulement : il dure tant que le jeu le redemande, puis s'éteint tout seul.
  function tenir(nom, secours) {
    const c = pret(); if (!c) return; if (!tirer(nom)) { secours(); return; }
    const t = c.currentTime, i = index[nom]; let k = tenus[nom];
    if (!k || t > k.fin) {
      const s = c.createBufferSource(), g = c.createGain(); s.buffer = tirer(nom); s.loop = true; if (i.boucle) [s.loopStart, s.loopEnd] = i.boucle;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(i.vol, t + 0.08); s.connect(g).connect(busBruit); s.start(t, i.boucle ? i.boucle[0] : 0); k = tenus[nom] = { s, g }; enCours.add(k); s.onended = () => enCours.delete(k);
    } else { k.g.gain.cancelScheduledValues(t); k.g.gain.setValueAtTime(k.g.gain.value, t); k.g.gain.linearRampToValueAtTime(i.vol, t + 0.05); }
    k.g.gain.setValueAtTime(i.vol, t + 0.22); k.g.gain.linearRampToValueAtTime(0, t + 0.34); k.fin = t + 0.36; k.s.stop(k.fin);
  }
  function taire() { if (ctx) for (const e of enCours) { const t = ctx.currentTime; e.g.gain.cancelScheduledValues(t); e.g.gain.setTargetAtTime(0, t, 0.03); try { e.s.stop(t + 0.2); } catch (x) {} } for (const n in tenus) delete tenus[n]; }

  // ---------------------------------------------------------------- fonds sonores : musique et ambiance, en boucle et en fondu
  function piste(prefixe, fondu) {
    let joueur = null, attend = null; const reprise = {}, gardes = [];
    const place = j => { const i = index[j.nom].boucle, p = j.de + ctx.currentTime - j.t0; return i && p > i[1] ? i[0] + (p - i[0]) % (i[1] - i[0]) : p; };
    function arreter(d) { if (!joueur) return; const j = joueur, t = ctx.currentTime; reprise[j.nom] = place(j); j.g.gain.cancelScheduledValues(t); j.g.gain.setValueAtTime(j.g.gain.value, t); j.g.gain.linearRampToValueAtTime(0, t + d); j.s.stop(t + d + 0.05); joueur = null; }
    // Appelée à chaque image avec ce qu'on devrait entendre ; ne fait quelque chose que si ça change.
    const p = (nom, { debut = false, d = fondu } = {}) => {
      if (!ctx || ctx.state !== 'running') return;
      const cle = nom && index[prefixe + nom] ? prefixe + nom : null;
      if (cle === (joueur ? joueur.nom : null)) { attend = null; return; }
      if (!cle) { attend = null; arreter(d); return; }
      const id = index[cle].f[0]; if (!bruts[id] || attend === cle) return;
      attend = cle;
      decoder(id).then(b => {
        if (!b || attend !== cle) return; attend = null; arreter(d);
        const i = index[cle], s = ctx.createBufferSource(), g = ctx.createGain(), t = ctx.currentTime, de = debut ? 0 : reprise[cle] || 0; s.buffer = b;
        if (i.boucle) { s.loop = true; [s.loopStart, s.loopEnd] = i.boucle; }
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(i.vol, t + (debut ? 0.05 : d)); s.connect(g).connect(busFond); s.start(t, de); joueur = { nom: cle, s, g, t0: t, de };
        if (gardes.includes(id)) gardes.splice(gardes.indexOf(id), 1); gardes.push(id); if (gardes.length > 2) delete prets[gardes.shift()];      // deux morceaux en mémoire au plus
      });
    };
    p.debut = nom => { delete reprise[prefixe + nom]; };                // la prochaine fois, il repart du début
    Object.defineProperty(p, 'titre', { get: () => joueur && joueur.nom }); return p;
  }

  // ---------------------------------------------------------------- sons de secours, fabriqués par le navigateur
  function note(f, d = 0.1, { type = 'square', vol = 0.05, vers = f, dans = 0 } = {}) {
    const c = pret(); if (!c) return;
    const t = c.currentTime + dans, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, vers), t + d);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g).connect(busBruit); o.start(t); o.stop(t + d + 0.02);
  }
  function bruit(d = 0.3, { vol = 0.1, f = 800, vers = f, dans = 0 } = {}) {
    const c = pret(); if (!c) return;
    const t = c.currentTime + dans, n = Math.floor(c.sampleRate * d), b = c.createBuffer(1, n, c.sampleRate), x = b.getChannelData(0);
    for (let i = 0; i < n; i++) x[i] = Math.random() * 2 - 1;
    const s = c.createBufferSource(), q = c.createBiquadFilter(), g = c.createGain();
    s.buffer = b; q.type = 'lowpass'; q.frequency.setValueAtTime(f, t); q.frequency.exponentialRampToValueAtTime(Math.max(30, vers), t + d);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(q).connect(g).connect(busBruit); s.start(t);
  }
  const clac = () => { bruit(0.12, { vol: 0.4, f: 2200, vers: 200 }); note(220, 0.12, { vol: 0.12, vers: 60 }); };
  const toc = () => { note(900, 0.06, { type: 'triangle', vol: 0.2 }); note(700, 0.08, { type: 'triangle', vol: 0.15, dans: 0.07 }); };
  const boum = () => { bruit(0.9, { vol: 0.5, f: 300, vers: 40 }); note(80, 0.8, { type: 'sine', vol: 0.3, vers: 30 }); };
  // Une corde pincée, et une trompette de mariachi bouchée : de quoi tenir jusqu'aux vrais enregistrements.
  const corde = (f, dans = 0, d = 1.1) => [[1, 0.1], [2, 0.05], [3, 0.025]].forEach(([k, vol]) => note(f * k, d / k, { type: 'triangle', vol, dans }));
  const cuivre = (f, d, dans) => { note(f, d, { type: 'sawtooth', vol: 0.05, dans }); note(f * 1.005, d, { type: 'square', vol: 0.015, dans }); };

  const bruitages = {
    reveiller: ouvrir, recevoir, taire,
    musique: piste('m_', 0.9), ambiance: piste('a_', 1.2),
    get muet() { return coupe; },
    basculer() {
      coupe = !coupe; try { localStorage.setItem('tucson-muet', coupe ? '1' : '0'); } catch (e) {}
      if (ouvrir()) maitre.gain.setTargetAtTime(coupe ? 0 : 0.75, ctx.currentTime, 0.03); if (coupe) taire(); else this.clic();
    },
    corde: f => { try { corde(f); } catch (e) {} },
    pas: ou => joue(ou ? 'pas_' + ou : 'pas', () => bruit(0.05, { vol: 0.05, f: ou === 'gravier' ? 2600 : 500 })),
    clic: () => joue('clic', () => note(520, 0.05, { vol: 0.03 })),
    prendre: () => joue('prendre', () => [330, 415, 494, 659].forEach((f, i) => corde(f, i * 0.06, 0.6))),
    non: () => joue('non', () => { note(200, 0.12); note(150, 0.2, { dans: 0.12 }); }),
    porte: () => joue('porte', () => { note(140, 0.25, { type: 'sawtooth', vol: 0.025, vers: 220 }); bruit(0.08, { vol: 0.15, f: 400, dans: 0.25 }); }),
    toquer: () => joue('toquer', () => { toc(); setTimeout(toc, 200); }),
    rec: () => joue('rec', () => { clac(); bruit(1.1, { vol: 0.03, f: 4000, dans: 0.1 }); }),
    lecture: () => joue('lecture', () => { clac(); bruit(0.2, { vol: 0.05, f: 900, vers: 5000, dans: 0.05 }); }),
    message: () => joue('message', () => { note(880, 0.09, { type: 'sine', vol: 0.12 }); note(1320, 0.14, { type: 'sine', vol: 0.12, dans: 0.1 }); }),
    clac: () => joue('clac', clac), toc: () => joue('toc', toc),
    os: () => joue('os', () => { for (let i = 0; i < 5; i++) bruit(0.05, { vol: 0.5, f: 3500, vers: 900, dans: i * 0.045 }); }),
    roule: () => joue('roule', () => bruit(1.6, { vol: 0.16, f: 500, vers: 1400 })),
    gerbe: () => joue('gerbe', () => { note(130, 0.5, { type: 'sawtooth', vol: 0.06, vers: 70 }); for (let i = 0; i < 5; i++) bruit(0.16, { vol: 0.22, f: 1100, vers: 250, dans: 0.35 + i * 0.1 }); }),
    boum: () => joue('boum', boum),
    frigo: () => joue('frigo', () => { bruit(0.2, { vol: 0.15, f: 500 }); note(60, 1, { type: 'sawtooth', vol: 0.04 }); }),
    splash: () => joue('splash', () => { for (let i = 0; i < 4; i++) bruit(0.18, { vol: 0.2, f: 900 + i * 300, vers: 300, dans: i * 0.17 }); }),
    arrache: () => joue('arrache', () => { bruit(0.5, { vol: 0.12, f: 500, vers: 2500 }); clac(); }),
    accord: () => joue('accord', () => [110, 165, 220, 277, 330].forEach((f, i) => corde(f, i * 0.03, 1.6))),
    faux: () => joue('faux', () => [104, 161, 205, 277, 301].forEach((f, i) => corde(f, i * 0.03, 1.6))),
    radio: () => joue('radio', () => { bruit(0.5, { vol: 0.06, f: 2600 }); [392, 494, 587].forEach((f, i) => corde(f, 0.3 + i * 0.12, 0.6)); }),
    friture: () => joue('friture', () => bruit(1.2, { vol: 0.1, f: 5000, vers: 3000 })),
    cri: () => joue('cri', () => { note(300, 1.4, { type: 'sawtooth', vol: 0.09, vers: 900 }); note(306, 1.4, { type: 'square', vol: 0.04, vers: 880 }); }),
    sansmoi: () => joue('sansmoi', () => { note(260, 0.2, { type: 'sawtooth', vol: 0.06, vers: 220 }); note(200, 0.3, { type: 'sawtooth', vol: 0.06, vers: 150, dans: 0.22 }); }),
    trompette: () => joue('trompette', () => [[440, 0.18], [554, 0.18], [659, 0.5], [622, 0.16], [659, 0.7]].reduce((t, [f, d]) => { cuivre(f, d * 1.2, t); return t + d; }, 0)),
    harmonica: () => joue('harmonica', () => [[392, 0.3], [466, 0.3], [440, 0.9]].reduce((t, [f, d]) => { for (const k of [1, 1.26, 0.994]) note(f * k, d * 1.1, { type: 'square', vol: 0.02, vers: f * k * 0.96, dans: t }); return t + d; }, 0)),
    alarme: () => joue('alarme', () => { for (let i = 0; i < 9; i++) note(i % 3 === 2 ? 1175 : 988, 0.12, { type: 'square', vol: 0.045, dans: i * 0.16 + Math.floor(i / 3) * 0.2 }); }),
    voiture: () => joue('voiture', () => { for (let i = 0; i < 5; i++) bruit(0.12, { vol: 0.2, f: 300, dans: i * 0.16 }); note(50, 2, { type: 'sawtooth', vol: 0.08, vers: 95, dans: 0.9 }); }),
    groupe: () => joue('groupe', () => { for (let i = 0; i < 8; i++) { const t = i * 0.22; if (i % 2) bruit(0.12, { vol: 0.25, f: 3000, vers: 800, dans: t }); else note(110, 0.14, { type: 'sine', vol: 0.4, vers: 45, dans: t }); corde(i < 4 ? 110 : 98, t, 0.4); corde(i < 4 ? 277 : 247, t, 0.3); } }),
    cafe: () => joue('cafe', () => { for (let i = 0; i < 6; i++) note(120 + (i % 3) * 40, 0.14, { type: 'sine', vol: 0.15, vers: 260, dans: i * 0.13 }); }),
    ronfle: () => joue('ronfle', () => { bruit(0.8, { vol: 0.07, f: 120, vers: 320 }); bruit(0.7, { vol: 0.03, f: 2500, vers: 900, dans: 1 }); }),
    crisse: () => joue('crisse', () => { note(900, 0.7, { type: 'sawtooth', vol: 0.05, vers: 640 }); bruit(0.8, { vol: 0.12, f: 4200, vers: 1500 }); }),
    cloche: () => joue('cloche', () => [0, 0.35, 0.7].forEach(t => [1318, 2093, 2960].forEach((f, i) => note(f, 1.1, { type: 'sine', vol: 0.1 / (i + 1), dans: t })))),
    critique: () => joue('critique', () => note(150, 1.1, { type: 'sawtooth', vol: 0.05, vers: 190 })),
    groin: () => joue('groin', () => { note(95, 0.3, { type: 'sawtooth', vol: 0.12, vers: 60 }); bruit(0.25, { vol: 0.15, f: 500, vers: 150 }); }),
    bravo: () => joue('bravo', () => { for (let i = 0; i < 26; i++) bruit(0.05, { vol: 0.1, f: 2600, vers: 900, dans: Math.random() * 2.4 }); }),
    train: () => joue('train', () => { for (const k of [311, 370, 466]) note(k, 1.8, { type: 'triangle', vol: 0.05, vers: k * 0.97 }); }),
    rape: () => joue('rape', () => { for (let i = 0; i < 4; i++) bruit(0.18, { vol: 0.16, f: 3600, vers: 1800, dans: i * 0.25 }); }),
    courant: () => joue('courant', () => { clac(); note(400, 1.1, { type: 'sawtooth', vol: 0.06, vers: 30 }); }),
  };
  // Un son raté ne doit jamais arrêter une scène : l'erreur est notée, et le jeu continue.
  for (const n of Object.keys(bruitages)) {
    const d = Object.getOwnPropertyDescriptor(bruitages, n), v = d.value; if (typeof v !== 'function' || n === 'musique' || n === 'ambiance') continue;
    bruitages[n] = function (...x) { try { return v.apply(bruitages, x); } catch (e) { console.warn('son « ' + n + ' »', e); } };
  }
  return bruitages;
})();
