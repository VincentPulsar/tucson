'use strict';
IMAGES.push('tas', 'boitier', 'bout-cable');
// Le studio : tout est débranché, l'armoire à micros est fermée, et Craig mixe à l'harmonica. Trois casse-tête, puis la première prise.
// Les petits bruits (cafetière, Lionel qui tape, ampli, Sergio) sont des gags facultatifs : ils ne bloquent rien.
const BRUITS = ['cafeOk', 'pancakeOk', 'buzzOk', 'sergioOk'];
const enPrise = () => f('prise') || jeu.scene && jeu.scene.prise;
const sergioEnRegie = () => f('prise') && !f('lunettesPlates');
LIEUX.regie = () => Object.assign({ craig: [192, 184, 1] }, f('prise') ? (sergioEnRegie() ? { sergio: [446, 182, 1] } : {}) : { sergio: [326, 182, -1], lionel: [440, 186, -1], francois: [480, 184, -1], mike: [520, 188, -1, 'mike-dort'] });
LIEUX.prises = () => !enPrise() ? {} : Object.assign({ mike: [134, 174, 1, f('cafeOk') ? 'mike-basse' : 'mike-dort'], francois: [180, 170, 1, f('francoisEcrit') ? null : 'francois-gretsch'], lionel: [366, 164, -1] },
  sergioEnRegie() ? {} : { sergio: [430, 170, -1, f('prise') && !f('sergioOk') && Math.floor(jeu.t * 3) % 2 ? 'sergio-joue' : null] });
async function arriveeStudio() {
  jeu.focus = 170; await conversation(['craig', 'Twelve-oh-one. It’s OK. || Midi une. C’est OK.']); jeu.focus = 300; await conversation(['sergio', '¡Mis franceses! You look terrible! I love it! || Mes Français ! Vous avez une tête affreuse ! J’adore !']); jeu.focus = null;
  await conversation(['vincent', 'Le studio : deux containers collés. Le plafond est à la hauteur de nos ambitions.'], ['francois', 'SERGIO LA PUTAIN !'], ['vincent', 'Sergio. C’est chez lui. Il joue de tout, tout le temps, même quand il n’y a rien.'], ['vincent', 'Et Craig, l’ingé-son. Il a enregistré tout le monde. Il n’a aimé personne.'], ['craig', 'My hard drive. || Mon disque dur.'], ['vincent', 'Le backup est fait ! Il est juste un peu... frais.']);
  perdre('magneto'); poser('craig', { pose: 'craig-depit' }); await attendre(900); await conversation(['craig', 'It’s OK. It smells like ham now. || C’est OK. Il sent le jambon, maintenant.'], ['lionel', 'T’inquiète, gros. Il s’en remettra.']); poser('craig', { pose: null });
  await conversation(['craig', 'Why do they call each other « gross »? || « Gross » ? Pourquoi ils se traitent de dégueulasses ?'], ['vincent', '« Gros ». C’est affectueux.'], ['craig', 'No. It’s accurate. || Non. C’est précis.']);
  jeu.focus = 400; await attendre(400); await conversation(['sergio', 'Francisco! My lyrics in Spanish! All twelve? || Francisco ! Mes textes en espagnol ! Les douze ?'], ['francois', 'J’en ai une.'], ['sergio', '... Almost there! || ... On y est presque !']); jeu.focus = null;
  sauver();
}
// Craig lance la bande. Rien. Sergio a passé l'aspirateur.
// Le vrai morceau du groupe, « El Desierto ». debut : on reprend au premier couplet ; sinon, là où on s'était arrêté.
function chanson(debut = false) { if (typeof SONS === 'undefined' || !SONS.m_titre) return Son.groupe(); const m = SONS.m_desierto ? 'desierto' : 'titre'; if (debut) Son.musique.debut(m); jeu.musique = m; }      // sans l'accord du groupe, la version en ligne joue le thème du jeu à la place
function couper() { Son.musique('', { d: 0.07 }); jeu.musique = ''; }
async function premierePrise() {
  await conversation(['craig', 'Take one. Try not to be French. || Première prise. Essayez de ne pas être français.']);
  await fondu(true); for (const k in troupe) delete troupe[k]; etat.salle = 'prises'; hero.x = 232; hero.y = 190; hero.dir = 1; jeu.camX = 100; jeu.scene = { prise: true, craig: 'craig-ecoute' }; jeu.pose = 'vincent-joue'; jeu.musique = ''; poser('mike', { pose: 'mike-basse' }); await fondu(false);
  for (let i = 0; i < 4; i++) { Son.toc(); await attendre(380); } await attendre(900); await dire('craig', '...'); await conversation(['craig', 'That’s the best thing you ever did. || C’est ce que vous avez fait de mieux.'], ['vincent', 'On n’entend rien.'], ['craig', 'Exactly. || Exactement.']); jeu.pose = null;
  await conversation(['lionel', 'C’est débranché.'], ['vincent', 'Quoi donc ?'], ['lionel', 'Tout.']); jeu.focus = 430; await conversation(['sergio', 'I vacuumed! For you! || J’ai passé l’aspirateur ! Pour vous !'], ['vincent', 'Il a fait un tas avec les câbles. Un seul tas.']);
  jeu.focus = 150; jeu.scene.craig = 'craig-menace'; await conversation(['craig', 'So. Plug them back. My labels are on the box. || Bon. Rebranchez. Mes étiquettes sont sur le boîtier.'], ['craig', 'And the screamer needs a real mic. It’s in my cabinet. Locked. || Et le hurleur a besoin d’un vrai micro. Dans mon armoire. Fermée.'], ['francois', 'C’est qui, le hurleur ?']);
  jeu.scene.craig = null; await conversation(['vincent', 'C’est quoi, le code ?'], ['craig', 'The most important time of the day. || L’heure la plus importante de la journée.'], ['vincent', 'Le petit déjeuner ?'], ['craig', '... No. || ... Non.']); jeu.focus = null; jeu.musique = null; drapeau('prise'); if (troupe.mike) delete troupe.mike;
  await conversation(['vincent', 'Rebrancher les câbles. Ouvrir l’armoire. Et ensuite, la console. On n’a jamais été aussi près d’un disque.'], ['mike', 'Zzz...']);
}
const pasEncore = () => conversation(['craig', 'We’re not there yet. || On n’en est pas là.'], ['vincent', 'On fait d’abord une prise. Je vais voir Craig.']);

// ------------------------------------------------------------------ 1. le sac de câbles
let cablesEnCours = null;
async function brancherCables() {
  if (!f('prise')) return moi('Un tas de câbles. Je n’y touche pas. C’est peut-être une œuvre.'); if (f('cablesOk')) return moi('Tout est branché. Je ne respire plus à côté.');
  const c = cablesEnCours = cablesEnCours && !cablesEnCours.fini ? cablesEnCours : puzzleCables(!f('cableTrouve') && !a('cable'));
  if (a('cable')) { perdre('cable'); drapeau('cableTrouve'); } c.manque = !f('cableTrouve'); c.bloque = false; c.verts = [];
  const intro = f('cablesVus') ? null : [['vincent', 'En bas, nos instruments. En haut, les entrées, étiquetées par Craig.'], ['vincent', 'Je suis chaque câble avec le doigt, et je mets la bonne fiche dans la bonne entrée.']]; drapeau('cablesVus');
  if (await casseTete(c, intro)) { drapeau('cablesOk'); return avancer(); }
  if (c.manque && !f('cableManque')) { drapeau('cableManque'); await conversation(['vincent', 'Il a dû tomber quelque part, le câble des maracas.'], ['craig', 'Behind my console. Since nineteen ninety-one. || Derrière ma console. Depuis 1991.']); }
}
// Le câble est derrière la console, dans une fente d'un centimètre. Et Sergio est fatigué.
async function derriereConsole() {
  if (f('cableTrouve') || a('cable')) return moi('J’ai déjà sorti ce qu’il y avait à sortir. Il reste un sandwich. Je l’ai salué.');
  if (a('lunettes')) return pecherCable();
  await conversation(['vincent', 'Je vois le câble ! Il est coincé derrière. La fente fait un centimètre.'], ['vincent', 'Ma main ne passe pas. Il me faudrait un truc long, avec un crochet. Et complètement plat.']);
}
async function sergioSassoit() {
  jeu.scene = {}; poser('sergio', { x: 446, y: 182, dir: 1 }); await attendre(300); jeu.focus = 450; await conversation(['sergio', 'I vacuumed so much! I must sit! || J’ai tellement aspiré ! Il faut que je m’assoie !'], ['vincent', 'Attends, il y a mes lunettes sur le b-...']);
  await fondu(true); poser('sergio', { x: 506, y: 178, dir: -1, pose: 'sergio-assis' }); hero.x = 440; hero.y = 188; hero.dir = 1; jeu.focus = 480; jeu.camX = 234; await fondu(false); await attendre(200); Son.os(); jeu.secousse = 5; jeu.effets.push({ type: 'legende', texte: 'CRRRAC', t0: jeu.t, duree: 1.4 }); await attendre(1500);
  await conversation(['vincent', '...'], ['sergio', '...'], ['sergio', 'This bench is very modern. || Il est très moderne, ce banc.'], ['vincent', 'C’étaient mes lunettes de soleil, Sergio.']);
  poser('sergio', { x: 486, y: 184, dir: -1, pose: 'sergio-lunettes' }); await attendre(700); await conversation(['sergio', 'They are... more tight! || Elles sont... plus serrées !'], ['vincent', 'Elles sont PLATES. Complètement plates.'], ['craig', 'It’s OK. || C’est OK.']);
  drapeau('lunettesPlates'); await gagner('lunettes'); poser('sergio', { pose: null }); await conversation(['sergio', 'I go play maracas. To forget. || Je vais jouer des maracas. Pour oublier.']); await marcher('sergio', 392, 180); Son.porte(); troupe.sergio.cache = true; jeu.focus = null;
  await moi('Des lunettes épaisses comme une carte postale. Avec deux branches en crochet. ... Tiens.');
}
async function pecherCable() {
  if (!f('cableManque')) return moi('Je pourrais les glisser derrière. Mais pour quoi faire ?');
  jeu.pose = 'vincent-prend'; await moi('Ça passe ! Elles sont tellement plates que ça passe !'); Son.arrache(); await attendre(900); await conversation(['vincent', 'Un médiator. Un pigeon en papier. Un chèque de 1994.'], ['craig', 'I was looking for that. || Je le cherchais.']); Son.clac(); await attendre(500); jeu.pose = null;
  perdre('lunettes'); await gagner('cable'); await conversation(['vincent', 'Le sixième câble ! Et mes lunettes sont restées derrière.'], ['craig', 'See you in thirty years. || On se revoit dans trente ans.']);
}

// ------------------------------------------------------------------ 2. l'armoire à micros
async function ouvrirArmoire() {
  if (f('microPris')) return moi('L’armoire est ouverte. Douze micros, une photo de Craig jeune, et trois harmonicas de secours.'); if (!f('prise')) return dire('craig', 'That’s where the good ones live. || C’est là que vivent les bons.');
  const R = { '0400': ['craig', 'At four in the morning, I sleep. Like a person. || À quatre heures du matin, je dors. Comme une personne.'], '1200': ['craig', 'Noon? Noon is for musicians. || Midi ? Midi, c’est pour les musiciens.'], '1201': ['craig', 'I will never forget it. But no. || Je ne l’oublierai jamais. Mais non.'], '0000': ['craig', 'Try harder. || Fais un effort.'], '0420': ['craig', 'Cute. || Mignon.'], '1620': ['craig', 'Twenty minutes late. Like your drummer. || Vingt minutes de retard. Comme ton batteur.'], '1234': ['craig', 'That’s the code of my bank. || Ça, c’est le code de ma banque.'], '0900': ['mike', 'C’est l’heure des pompes, ça.'], '6969': ['craig', 'Grow up. || Grandis.'] };
  const ok = await casseTete(puzzleCadenas('1600', ['« L’heure la plus importante de la journée. » Pas la tienne. La sienne. Il a un réveil, sur la console.', 'Son réveil sonne à quatre heures de l’après-midi. En France, on dit seize heures. 1-6-0-0.'], async v => { Son.non(); jeu.secousse = 2; await (R[v] ? dire(...R[v]) : conversation(['craig', hasard(['No. || Non.', 'Is that when YOU wake up? || C’est l’heure où TU te lèves ?', 'Nothing good ever happens at that time. || Il ne se passe jamais rien de bien à cette heure-là.'])], ...(Math.random() < 0.5 ? [['vincent', 'L’heure la plus importante de SA journée... Il doit bien avoir une habitude.']] : []))); }), f('cadenasVu') ? null : (drapeau('cadenasVu'), [['vincent', 'Quatre chiffres. Une heure, donc.'], ['craig', 'The most important one. Of my day. || La plus importante. De ma journée.']]));
  if (!ok) return; drapeau('microPris'); await gagner('micro'); await conversation(['vincent', 'Seize heures. L’heure où Craig va fumer son herbe.'], ['craig', 'It’s medical. I have musicians. || C’est médical. J’ai des musiciens.'], ['vincent', 'J’ai le bon micro. Sur le pied du milieu, devant François.']);
}
async function poserMicro() {
  if (f('microOk')) return moi('Il est en place. François lui a déjà postillonné dessus. Ils sont mariés.'); if (!a('micro')) return f('prise') ? conversation(['vincent', 'Celui-là est décoratif. Comme notre manager.'], ['craig', 'The real one is in my cabinet. || Le vrai est dans mon armoire.']) : pasEncore();
  perdre('micro'); Son.clac(); await conversation(['vincent', 'Le bon micro. À dix centimètres de la bouche de François.'], ['craig', 'Thirty. || Trente.'], ['francois', 'UN, DEUX !'], ['craig', 'Forty. || Quarante.']); drapeau('microOk'); await avancer();
}
async function avancer() {                    // après une victoire : ce qui reste
  if (!f('cablesOk')) return moi('Le micro, c’est fait. Il reste le sac de câbles.');
  if (!f('microOk')) return moi(a('micro') ? 'Les câbles, c’est fait. J’ai le micro : il faut le poser sur le pied du milieu.' : 'Les câbles, c’est fait. Il reste le bon micro. Dans l’armoire de Craig.');
  await conversation(['craig', 'I have signal. God help us. Come to the console. || J’ai du signal. Dieu nous aide. Viens à la console.']);
}

// ------------------------------------------------------------------ 3. la console, et la première prise
async function mixer() {
  if (!f('prise')) return conversation(['craig', 'Touch it and I’ll mix you in mono. || Touche, et je te mixe en mono.']);
  if (!f('cablesOk') || !f('microOk')) return conversation(['craig', 'Nothing to mix yet. Enjoy it. || Rien à mixer pour l’instant. Profite.'], ['vincent', f('cablesOk') ? 'Il manque le bon micro, devant François.' : 'Il faut d’abord brancher tout le monde.']);
  const ok = await casseTete(puzzleConsole(), f('consoleVue') ? null : (drapeau('consoleVue'), [['craig', 'Five faders. Five egos. You do it. I’m retired. || Cinq curseurs. Cinq ego. À toi. Moi, je suis à la retraite.'], ['vincent', 'Je touche un nom : il me dit ce qu’il veut. Je bouge les curseurs. Et j’écoute.'], ['craig', 'Don’t touch the sixth one. || Touche pas au sixième.']]));
  jeu.musique = null; if (!ok) return moi('Je reviens. Avec un médiateur.'); drapeau('mixOk'); await laPrise();
}
async function laPrise() {
  jeu.musique = ''; await fondu(true); for (const k in troupe) delete troupe[k]; etat.salle = 'prises'; hero.x = 232; hero.y = 190; hero.dir = 1; jeu.camX = 100; jeu.scene = { prise: true, craig: 'craig-ecoute' }; jeu.pose = 'vincent-joue'; poser('mike', { x: 134, y: 174, dir: 1, pose: 'mike-basse' }); poser('francois', { x: 180, y: 170, dir: 1, pose: 'francois-gretsch' }); await fondu(false);
  await conversation(['craig', '« El Desierto ». Take one. || « El Desierto ». Première prise.']); for (let i = 0; i < 4; i++) { Son.toc(); await attendre(380); } chanson(true); groupeJoue(); jeu.secousse = 4; await attendre(2100); await conversation(['francois', '« La luna se apaga... » || « La lune s’éteint... »'], ['francois', '« ... como la luz de un farol... » || « ... comme un réverbère... »']); groupeJoue(); await attendre(3500);
  await dire('vincent', 'C’est beau. On est en train de faire un truc beau.'); couper(); Son.faux(); jeu.scene.rythme = false; jeu.secousse = 3; await attendre(900); await conversation(['vincent', 'Pardon.'], ['sergio', 'Sooooo close! Could you play it more tight? || Siiiii près du but ! Vous pouvez la jouer plus serré ?']);
  await fondu(true); await fondu(false); chanson(); groupeJoue(); jeu.secousse = 4; jeu.effets.push({ type: 'legende', texte: 'PRISE 14', t0: jeu.t, duree: 1.8 }); await attendre(3200); couper(); Son.boum(); jeu.scene.rythme = false; await attendre(500); await conversation(['lionel', 'J’ai tapé dans le pied du micro.'], ['mike', 'Je dormais, j’avoue.'], ['sergio', 'Almost there! || On y est presque !']);
  await fondu(true); await fondu(false); Son.faux(); jeu.scene.rythme = false; jeu.secousse = 6; jeu.effets.push({ type: 'legende', texte: 'PRISE 31', t0: jeu.t, duree: 1.8 }); await attendre(1900); await conversation(['francois', 'J’AI MANGÉ LE MICRO !'], ['craig', 'You know what it needs? Harmonica. || Vous savez ce qu’il manque ? De l’harmonica.']); Son.harmonica(); await attendre(1500); await conversation(['francois', 'Non.'], ['mike', 'Non.'], ['lionel', 'Non.'], ['craig', 'It’s OK. || C’est OK.']);
  jeu.scene.rythme = false; jeu.pose = null; jeu.focus = 400; poser('sergio', { x: 426, y: 174, dir: -1, pose: null }); await conversation(['sergio', '...'], ['vincent', 'Sergio ne dit plus rien. C’est mauvais signe.']);
  poser('sergio', { pose: 'sergio-biere' }); await attendre(500); await conversation(['sergio', 'I think it’s time to go smoke some weed and drink a beer. || Je crois que c’est le moment d’aller fumer de l’herbe et boire une bière.'], ['francois', 'C’est la critique la plus gentille qu’on ait jamais eue.']);
  jeu.focus = null; Son.alarme(); await attendre(1700); jeu.scene.craigParti = true; await conversation(['mike', 'C’est quoi, ça ?'], ['craig', 'Four o’clock. My alarm. || Seize heures. Mon réveil.'], ['lionel', 'La régie est vide.'], ['vincent', 'Il a laissé tourner la bande. Et l’harmonica.']);
  await fondu(true); jeu.musique = null; etat.salle = 'regie'; for (const k in troupe) delete troupe[k]; hero.x = 300; hero.y = 190; hero.dir = 1; jeu.camX = 180; jeu.scene = {}; poser('craig', { x: 192, y: 184, cache: true }); poser('sergio', { x: 350, y: 184, dir: -1, pose: 'sergio-biere' }); poser('francois', { x: 392, y: 186, dir: -1 }); poser('mike', { x: 424, y: 182, dir: -1 }); poser('lionel', { x: 458, y: 188, dir: -1 }); await fondu(false);
  await conversation(['vincent', 'Alors, Sergio ? Franchement ?'], ['sergio', 'The song is beautiful. The record is naked. || La chanson est belle. Le disque est tout nu.'], ['sergio', 'It needs an OLD guitar. Yours are too clean. || Il lui faut une VIEILLE guitare. Les vôtres sont trop propres.'], ['sergio', 'It needs a slide. A sad one. And a cover! || Il lui faut du bottleneck. Triste. Et une pochette !'],
    ['vincent', 'Les vieilles guitares, c’est chez Naïm.'], ['francois', 'Faudrait qu’on passe le voir.'], ['vincent', 'Le bottleneck, c’est Gabriel. La pochette... Paula a une galerie.'], ['mike', 'On fait ça ce soir ?'], ['lionel', 'Ou tequilas au Che’s.'], ['vincent', 'Les deux. Dans quel ordre ?'], ['francois', 'Tu connais la réponse, amigo.']);
  await finActe1();
}
// Les petits bruits : quand on en règle un, Craig s'adoucit. Un peu.
async function regle(n) {
  drapeau(n); const k = BRUITS.filter(b => !f(b)).length; await attendre(300); await dire('craig', ['Silence. In my studio. First time since nineteen ninety-four. || Le silence. Dans mon studio. Une première depuis 1994.', 'Better. One more noise. || Mieux. Plus qu’un bruit.', 'Less awful. || Moins affreux.', 'Hm. Nobody asked. But thanks. || Mouais. Personne n’a demandé. Mais merci.'][k]);
  if (!k) await conversation(['craig', '...'], ['craig', 'I hate it. Turn something on. || Je déteste. Rallumez quelque chose.']);
}

// Deux containers, deux pièces. À gauche la régie (Craig, la console, le café), à droite la salle de prises. Une vitre entre les deux.
const presDe = id => () => { const p = ou(id) || hero, g = hero.x < p.x; return [p.x + (g ? -38 : 38), borne(p.y + 10, 168, 200), g ? 1 : -1]; };
// Dessine quelqu'un de l'autre côté de la vitre, coupé par le cadre et par ce qui est devant.
function derriere(g, cadre, devant, l, k = 1, sol = 160) {
  const cx = Math.round(jeu.camX); g.save(); g.beginPath(); g.rect(cadre[0] - cx, cadre[1], cadre[2], cadre[3]); g.rect(devant[0] - cx, devant[1], devant[2], devant[3]); g.clip('evenodd');
  for (const [id, x, dir, pose] of l) { g.save(); g.translate(x - cx, sol); g.scale(k, k); g.translate(cx - x, -sol); dessinPerso(g, id, x, sol, { x, y: sol, dir, pose }); g.restore(); } g.fillStyle = 'rgba(160,190,220,0.12)'; g.fillRect(cadre[0] - cx, cadre[1], cadre[2], cadre[3]); g.restore();
}
// Le tas de câbles, par terre, et le réveil de Craig, sur la console.
function dessinerTas(g) {
  if (!f('prise') || f('cablesOk')) return;
  const x = -Math.round(jeu.camX); ombre(g, 336, 184, 20); g.drawImage(img.boitier, 318 + x, 165); ombre(g, 283, 191, 34); g.drawImage(img.tas, 246 + x, 156);
}
// Le sixième câble, tombé entre la console et l'armoire : on en voit le bout.
function dessinerBout(g) {
  if (!f('cableManque') || f('cableTrouve') || a('cable')) return;
  const x = -Math.round(jeu.camX), l = []; for (let t = 0; t <= 1; t += 0.03) l.push([Math.round(307 + 9 * Math.sin(t * Math.PI / 2)) + x, Math.round(141 + 5 * t * t)]); fil(g, l, FIL.jaune, 0); g.drawImage(img['bout-cable'], 313 + x, 145);
}
function dessinerReveil(g) {
  const x = 262 - Math.round(jeu.camX), y = 130; g.fillStyle = '#0d0714'; g.fillRect(x, y, 25, 12); g.fillStyle = '#3a2028'; g.fillRect(x + 1, y + 1, 23, 10); texteNu(g, '4 PM', x + 3, y + 2, '#ff6b5a');
}
// Le panneau doré au-dessus du banc, un peu de biais : chaque colonne descend d'un cran de moins vers la droite.
let panneau;
function dessinerPanneau(g, x) {
  if (!panneau) {
    const c = document.createElement('canvas'), o = c.getContext('2d'); c.width = 51; c.height = 41; o.fillStyle = '#1c130d'; o.fillRect(0, 0, 51, 41); o.strokeStyle = '#d9a520'; o.strokeRect(1.5, 1.5, 48, 38);
    o.fillStyle = '#2f6f8a'; for (const [i, j] of [[1, 1], [48, 1], [1, 38], [48, 38]]) o.fillRect(i, j, 2, 2);
    ['HOME IS', 'WHERE', 'CUMBIA', 'SOUNDS'].forEach((t, i) => { const m = Police.image(t, i % 2 ? '#e8b92e' : '#ffd75a', null); o.drawImage(m, Math.round(25.5 - m.width / 2), i * 9); }); panneau = c;
  }
  for (let i = 0; i < 51; i++) { const h = Math.round(5 * i / 50); g.fillStyle = '#1c130d'; g.fillRect(491 + i + x, 63 - h, 1, 41 + h); g.drawImage(panneau, i, 0, 1, 41, 491 + i + x, 63 - h + Math.round(h / 2), 1, 41); }
}
const LES_QUATRE = [                          // les mêmes dans les deux pièces
  { id: 'lionel', nom: 'Lionel', zone: zoneDe('lionel'), si: () => ou('lionel'), pos: presDe('lionel'), regarder: () => moi(f('pancakeOk') ? 'Lionel tape sur son pancake. « Pof. » Il a l’air heureux. Enfin, pareil que d’habitude.' : 'Lionel est assis à la batterie. Lui, il ne dit rien. Ses mains, par contre, elles n’arrêtent pas.'), prendre: 'Je ne mets pas les doigts près des baguettes.',
    parler: () => !f('prise') ? dire('lionel', 'Quand tu veux.') : f('pancakeOk') ? dire('lionel', 'Pof.') : conversation(['vincent', 'Lionel, il faut du silence.'], ['lionel', 'Je dis rien.'], ['vincent', 'Tu tapes.'], ['lionel', 'C’est pas moi. C’est mes mains.'], ['lionel', 'Faudrait leur donner un truc mou.'], ...(a('pancake') ? [['vincent', 'Un truc mou... J’ai un pancake de trois jours.']] : [])), ecouter: () => moi(f('pancakeOk') ? 'Pof. Pof. À cette distance, c’est de la neige.' : 'Tac. Tac tac. Même quand il dort, il fait ça.'),
    avec: { pancake: () => donnerPancake(), cafe: () => conversation(['vincent', 'Du café ?'], ['lionel', 'Non. Ça va m’énerver.'], ['vincent', 'J’aimerais voir ça, une fois.']), partition: () => conversation(['lionel', 'Seize mesures de rien.'], ['lionel', 'C’est toute ma vie, ça.'], ['vincent', 'Rends-la. Elle est pour Sergio.']), lunettes: () => dire('lionel', 'Elles te vont mieux comme ça.') } },
  { id: 'mike', nom: 'Mike', zone: zoneDe('mike'), si: () => ou('mike'), pos: presDe('mike'), regarder: () => moi(f('cafeOk') ? 'Mike, réveillé. Il a les yeux ouverts. On découvre qu’ils sont deux.' : 'Mike s’est endormi debout. Il a joué toute la prise comme ça. Personne n’a vu la différence. Un café lui ferait du bien.'), prendre: 'Il est lourd, quand il dort. Il est lourd.', parler: () => f('cafeOk') ? conversation(['mike', 'J’entends tout. Les murs. Le sang.'], ['vincent', 'Et à part ça ?'], ['mike', 'J’ai entendu Naïm. Il nous cherche, gros.']) : conversation(['vincent', 'Mike ?'], ['mike', 'Zzz... en sol... zzz...'], ['vincent', !f('prise') ? 'On le réveillera au refrain.' : a('cafe') ? 'J’ai deux litres de café. Il ne sait pas encore qu’il a soif.' : 'Il lui faudrait un café. Un grand.']), ecouter: () => moi(f('cafeOk') ? 'Il ne ronfle plus. Il vibre.' : 'Il ronfle juste. Ça, Craig veut bien le garder.'),
    avec: { cafe: () => boireCafe(), lunettes: () => dire('mike', 'Je vais pas te jeter la pierre, mon joufflu. Mais on ne laisse rien traîner sur un banc.'), pancake: () => f('cafeOk') ? dire('mike', 'Je t’avais dit qu’il compterait.') : moi('Il dort. Et Lionel en a plus besoin que lui.'), partition: () => dire('mike', 'C’est déjà ce que je joue.') } },
  { id: 'francois', nom: 'François', zone: zoneDe('francois'), si: () => ou('francois'), pos: presDe('francois'), regarder: 'François. La Gretsch jaune, la mèche haute. Il écrit la deuxième chanson en espagnol. Il n’en reste que dix après.', prendre: 'Il est encore fragile.', parler: () => parlerFrancoisStudio(), ecouter: 'Il cherche une rime à « tequila ». Il la cherche dans un verre vide.', avec: { lunettes: () => dire('francois', 'On dirait un coléoptère. Mort. Dans un accident.'), partition: () => dire('francois', 'C’est mon œuvre la plus aboutie. Donne-la à quelqu’un qui a besoin de se taire.') } },
  { id: 'sergio', nom: 'Sergio', zone: zoneDe('sergio'), si: () => ou('sergio'), pos: presDe('sergio'), regarder: () => moi(f('sergioOk') ? 'Sergio joue le silence. Avec les yeux fermés. Il en fait presque trop.' : 'Sergio Mendoza. Il joue du piano, de la trompette, de l’accordéon, des maracas. Là, il fait les quatre dans sa tête et ça déborde.'), prendre: 'On ne touche pas Sergio. Il se met à sonner.',
    parler: () => !f('prise') ? conversation(...hasard([[['sergio', 'We record with the heart! And Craig records with the hate! || On enregistre avec le cœur ! Et Craig, avec la haine !'], ['vincent', 'Ça s’équilibre.']], [['sergio', 'You went by the taqueria? || Vous êtes passés par la taqueria ?'], ['vincent', 'Non.'], ['sergio', 'It is not too late! || Il n’est pas trop tard !']]])) : sergioEnRegie() ? conversation(['sergio', 'My back! The vacuum cleaner plays in F! || Mon dos ! L’aspirateur joue en fa !'], ['vincent', 'Assieds-toi cinq minutes.'], ['sergio', 'Later! When something beautiful is waiting on the bench! || Plus tard ! Quand quelque chose de beau m’attendra sur le banc !']) : f('sergioOk') ? dire('sergio', '... ... ... || (Il joue la mesure neuf. Avec regret.)') : conversation(['vincent', 'Sergio, il nous faudrait un silence.'], ['sergio', 'Of course! In what key? || Bien sûr ! Dans quelle tonalité ?'], ['vincent', 'Non, un vrai. Arrête de jouer.'], ['sergio', 'I can’t stop! I play what is written! Write me something! || Je ne peux pas ! Je joue ce qui est écrit ! Écrivez-moi quelque chose !'], ['vincent', 'Écrire un silence. Je connais un chanteur qui n’attend que ça.']), ecouter: () => moi(f('sergioOk') ? 'Il ne joue rien. Mais alors, très bien.' : 'Tchiki tchiki. Je pourrais. Mais on ne veut pas PLUS de bruit.'),
    avec: { partition: () => donnerPartition(), lunettes: () => dire('sergio', 'Don’t show me! I have a heart! || Ne me montre pas ça ! J’ai un cœur !'), cafe: () => conversation(['sergio', 'Coffee? I stopped. I was too calm. || Du café ? J’ai arrêté. J’étais trop calme.']), pancake: () => dire('sergio', 'A tortilla! With depression! || Une tortilla ! En dépression !') } },
];
SALLES.regie = {
  image: 'regie', largeur: 554, solX: [30, 528], sol: () => [174, 206], musique: 'studio', ambiance: 'studio', pas: 'bois',
  dessin(g) {
    const x = -Math.round(jeu.camX); dessinerPanneau(g, x); if (f('cafePris')) g.drawImage(img['sans-cafe'], 418 + x, 82);
    dessinerReveil(g); dessinerBout(g); const V = [[181, 64, 100, 52], [213, 97, 36, 19]]; if (!f('prise')) return;
    derriere(g, ...V, [['francois', 197, 1], ...(sergioEnRegie() ? [] : [['sergio', 266, -1, !f('sergioOk') && Math.floor(jeu.t * 3) % 2 ? 'sergio-joue' : undefined]]), ['lionel', 231, -1]].filter(l => !troupe[l[0]]), 0.78, 141);      // personne n'est à la fois devant et derrière la vitre
  },
  dessus(g) {
    if (jeu.scene || jeu.parole || jeu.casse) return;
    if (!f('prise')) fleche(g, 192 - Math.round(jeu.camX), 74, 'bas'); else if (f('cablesOk') && f('microOk') && !f('mixOk')) fleche(g, 232 - Math.round(jeu.camX), 102, 'bas');
  },
  entree: async () => { if (f('cableManque') && !f('lunettesPlates')) await sergioSassoit(); },
  objets: [
    { id: 'plafond', nom: 'le plafond', zone: [0, 0, 554, 30], regarder: ['Le plafond. Je le touche sans tendre le bras. Le studio, c’est deux containers collés. On est de la marchandise.', 'François y laisse des cheveux. Il dit que c’est de l’usure normale.'], prendre: () => (Son.toc(), poussiere(), moi('Je le touche. Voilà. C’est ma seule victoire de la journée.')), ecouter: 'Ça vibre. C’est le toit, ou c’est Craig.' },
    { id: 'porte', nom: 'la terrasse', zone: [15, 54, 57, 116], pos: [76, 182, -1], regarder: ['Une porte en fer forgé, avec des SAGUAROS ! Deux ! J’ai prévenu les autres. Personne ne s’est retourné.', 'Une porte en fer forgé : des cactus, un soleil, des nuages. Quand la lumière passe au travers, on dirait une pochette de disque. Pas la nôtre.'], prendre: () => conversation(['craig', 'Nobody leaves until I get a take. || Personne ne sort tant que je n’ai pas une prise.'], ['vincent', 'Il a garé sa voiture contre la porte. Enfin, dans la porte.'], ['craig', 'It’s OK! The door shifted! || C’est OK ! C’est la porte qui s’est décalée !'], ['sergio', 'If you go out: taqueria! Two al pastor! || Si tu sors : taqueria ! Deux al pastor !']) },
    { id: 'claviers2', nom: 'l’étagère', zone: [84, 88, 54, 52], pos: [112, 182, -1], regarder: 'Des claviers sur une étagère. Sergio les range par ordre d’affection. Celui du bas a fait une bêtise.', prendre: () => dire('sergio', 'Not this one! She is sleeping! || Pas celui-là ! Elle dort !') },
    { id: 'horchata', nom: 'l’horchata', zone: [125, 62, 10, 21], petit: true, pos: [128, 182, 1], regarder: 'Une bouteille d’horchata. Du lait de riz à la cannelle. Elle a toujours été là. Personne ne l’a jamais ouverte ni vue se vider. Et pourtant.', prendre: () => dire('sergio', 'Not that one! That one is for the dead! || Pas celle-là ! Celle-là, elle est pour les morts !') },
    { id: 'vitre', nom: 'la vitre', zone: [181, 64, 100, 34], pos: [262, 188, -1], regarder: 'La vitre. De l’autre côté, les musiciens. De ce côté, la vérité.' },
    { id: 'lampe', nom: 'la lampe', zone: [145, 28, 35, 42], pos: [150, 186, 1], regarder: 'Une lampe faite dans un vieux haut-parleur de juke-box. Elle passe au rouge quand on joue mal. Elle est bloquée au rouge.', prendre: () => dire('craig', 'That lamp is the only one here who keeps time. || Cette lampe est la seule, ici, à tenir le tempo.') },
    { id: 'cables', nom: 'les câbles', zone: [303, 61, 23, 42], pos: [314, 182, 1], regarder: 'Des câbles noirs, enroulés comme il faut. Craig a frappé un homme, une fois, qui les enroulait autour du coude.', prendre: 'Je tiens à mes coudes.' },
    { id: 'archives', nom: 'les boîtes de bandes', zone: [327, 58, 35, 24], pos: [344, 182, 1], regarder: () => conversation(['vincent', 'Trente ans de bandes. « Session 12, harmonica ». « Session 40, ENCORE l’harmonica ». « Session 88, NE PAS DIRE AU GROUPE ».'], ['vincent', 'Craig a la patience d’un moine. Et son vocabulaire, les jours fériés.']), prendre: () => dire('craig', 'Put. It. Back. || Repose. Ça.') },
    { id: 'bandes', nom: 'le magnétophone à bandes', zone: [325, 86, 39, 34], pos: [322, 184, 1], regarder: 'Un magnétophone à bandes. « L’ordinateur, c’est pour les mails », dit Craig. « Si tu te trompes, tu recommences. » On recommence beaucoup.', prendre: () => dire('craig', 'You had my hard drive. You made it ham. || Tu avais mon disque dur. Tu l’as mis au jambon.') },
    { id: 'armoire', nom: 'l’armoire à micros', zone: [325, 121, 39, 46], pos: [318, 184, 1], regarder: () => moi(f('microPris') ? 'L’armoire est ouverte. Craig a compté les micros. Deux fois.' : 'L’armoire à micros de Craig. Un cadenas à quatre chiffres. « L’heure la plus importante de la journée », il a dit. Mais laquelle ?'), prendre: () => ouvrirArmoire(), parler: () => conversation(['vincent', 'Sésame...'], ['craig', 'Four digits. Not poetry. || Quatre chiffres. Pas de poésie.']), ecouter: 'Les micros chuchotent. Ils répètent tout.' , avec: { lunettes: 'Le cadenas est plus solide que mes lunettes. Tout est plus solide que mes lunettes.', baguettes: 'Forcer ? Craig forcerait aussi. Sur moi.' } },
    { id: 'fauteuil', nom: 'le fauteuil de Craig', zone: [138, 123, 36, 57], pos: [150, 190, 1], regarder: 'Le fauteuil de Craig. Le cuir a pris sa forme. Et son caractère.', prendre: () => dire('craig', 'That chair is older than your band. Show respect. || Ce fauteuil est plus vieux que ton groupe. Du respect.') },
    { id: 'enceintes', nom: 'les grosses enceintes', zone: [[148, 88, 21, 27], [282, 88, 22, 27]], pos: [286, 186, -1], regarder: 'Des enceintes énormes. En 1998, elles ont tué un pigeon. Sur le toit.', prendre: 'Elles sont vissées. Dans la roche, je crois.' },
    { id: 'console', get nom() { return f('cableManque') && !f('cableTrouve') && !a('cable') ? 'derrière la console' : 'la console'; }, zone: [[170, 114, 42, 26], [249, 114, 44, 26], [180, 140, 126, 32], [213, 97, 36, 24], [304, 136, 20, 36]], pos: [268, 188, -1], regarder: 'Des dizaines de boutons, des câbles de toutes les couleurs. Craig en touche deux. Les autres, c’est pour nous faire peur.', prendre: () => f('cableManque') && !f('cableTrouve') && !a('cable') ? derriereConsole() : mixer(), parler: 'Elle me répondrait en décibels.', ecouter: 'Un souffle chaud. Comme Craig, mais gentil.',
      avec: { cafe: () => dire('craig', 'DON’T. YOU. DARE. || N’Y. PENSE. MÊME. PAS.'), lunettes: () => derriereConsole(), jaguar: () => dire('craig', 'That goes in the other room. With you. || Ça, ça va dans l’autre pièce. Avec toi.') } },
    { id: 'reveil', nom: 'le réveil de Craig', zone: [260, 128, 29, 16], petit: true, pos: [276, 188, -1], regarder: () => conversation(['vincent', 'Son réveil. Réglé sur « 4 PM ». Quatre heures de l’après-midi. Seize heures, chez nous.'], ['craig', 'Every day. Four o’clock. I go outside. I breathe. Sort of. || Tous les jours. Seize heures. Je sors. Je respire. En quelque sorte.'], ['vincent', 'Il va fumer son herbe. Ça ne se déplace pas. C’est sacré.']), prendre: () => dire('craig', 'Touch that clock and you’ll be the one ringing. || Touche à ce réveil, et c’est toi qui sonnes.'), ecouter: 'Tic. Tac. Tic. On dirait un homme qui attend.' },
    { id: 'bouton', nom: 'le gros bouton rouge', zone: [220, 121, 24, 19], petit: true, pos: [254, 188, -1], regarder: 'Un gros bouton rouge. Dessous, un bout de scotch : « NO ». Le mot est souligné quatre fois.', prendre: async () => { jeu.pose = 'vincent-prend'; jeu.bouton = jeu.t + 1.6; Son.non(); await attendre(500); await conversation(['craig', 'No. || Non.'], ['vincent', 'Je regardais juste.'], ['craig', 'With your finger? || Avec le doigt ?']); jeu.pose = null; }, avec: { } },
    { id: 'orgue', nom: 'l’orgue', zone: [413, 110, 55, 58], pos: [446, 184, -1], regarder: 'Un vieil orgue. Il sert de table à la cafetière. Il a joué avec des stars, et maintenant il a des auréoles.', prendre: async () => { await groinDOrgue(); await moi('... J’ai appuyé sur un sol. Ça a fait « groin ».'); } },
    { id: 'cafetiere', nom: 'la cafetière', zone: [420, 83, 23, 28], pos: [448, 184, -1], regarder: () => moi(f('cafePris') ? 'La machine, sans son pot. Elle a l’air soulagée.' : 'La cafetière gargouille comme un évier qui a des souvenirs. Tant qu’elle est pleine, elle ne s’arrêtera pas. Il faut que quelqu’un se dévoue.'),
      prendre: async () => { if (f('cafePris')) return moi('J’ai déjà pris le pot. La machine, elle est soudée par la crasse.'); if (!f('prise')) return moi('On n’est pas venus pour ça. Enfin, pas tout de suite.'); drapeau('cafePris'); await gagner('cafe'); await moi('Deux litres. Brûlant. Ça gargouille encore dans le pot. Il faut que quelqu’un le boive. En entier. Quelqu’un qui dort debout.'); }, ecouter: 'Glou. Glou. Blorp. Le blorp m’inquiète.', avec: { cafe: 'Si je le remets, ça repart.' } },
    { id: 'classique', nom: 'la guitare classique', zone: [443, 50, 19, 52], pos: [470, 184, -1], regarder: 'Une guitare classique, au mur. Elle ne branche rien, elle ne grésille pas, elle ne se plaint pas. On n’a rien à se dire.', prendre: () => dire('craig', 'That one is for professionals. || Celle-là, c’est pour les professionnels.') },
    { id: 'enseigne', nom: 'le panneau doré', zone: [487, 53, 59, 54], pos: [472, 186, 1], regarder: () => conversation(['vincent', '« Home is where cumbia sounds. » En lettres dorées, au-dessus du banc.'], ['vincent', '« La maison, c’est là où sonne la cumbia. » Chez nous, c’est là où gargouille l’évier.']), prendre: () => dire('sergio', 'Not the sign! Take Craig! || Pas le panneau ! Prends Craig !'), ecouter: 'Tchiki tchiki. Le panneau dit vrai.' },
    { id: 'banc', nom: 'le banc', zone: [471, 112, 80, 66], pos: [470, 186, 1], regarder: 'Un vieux banc d’église. On s’y assoit pour écouter ses propres erreurs. C’est bien pensé.', prendre: 'Si je m’assois, je m’endors. J’ai vu Mike le faire.', ecouter: 'Il grince. En la. Il a fait plus de messes que de disques.' },
    { id: 'lunettes', nom: 'mes lunettes de soleil', zone: [496, 130, 24, 12], petit: true, si: () => f('prise') && !f('lunettesPlates'), pos: [480, 186, 1], regarder: 'Mes lunettes de soleil. Je les ai posées là en arrivant. Elles ont survécu à quinze ans de tournée, deux divorces et un chameau.', prendre: 'Je les laisse là. Dans un studio, c’est le seul endroit sûr. Personne n’a le temps de s’asseoir.' },
    ...LES_QUATRE,
    { id: 'craig', nom: 'Craig', zone: zoneDe('craig'), si: () => ou('craig'), pos: presDe('craig'), regarder: ['Craig, ingénieur du son. Il a enregistré des légendes. Il en parle comme de gens qui lui doivent du scotch.', 'Pour Craig, tout est « OK ». Une fausse note, une panne, un incendie. Le mot ne veut plus rien dire, mais il rassure.', 'Une bosse dans sa poche de chemise. C’est l’harmonica. Il attend son heure.'], prendre: 'J’ai déjà peur quand il me regarde.', parler: () => parlerCraig(), ecouter: 'Il grogne à soixante hertz. Il dit que c’est le secteur.',
      avec: { cafe: async () => { poser('craig', { pose: 'craig-cafe' }); await dire('craig', 'I bring my own. That pot’s been on since nineteen eighty-seven. || J’apporte le mien. Cette cafetière tourne depuis 1987.'); }, micro: () => dire('craig', 'In front of the screamer. Not in front of me. || Devant le hurleur. Pas devant moi.'), lunettes: () => dire('craig', 'Nice. Very mono. || Joli. Très mono.'), partition: () => dire('craig', 'Finally. A French song I like. || Enfin. Une chanson française que j’aime.'), pancake: () => dire('craig', 'Use it on the drums. Trust me. || Mets-le sur la batterie. Crois-moi.') } },
    { id: 'versPrises', nom: 'la salle de prises', zone: [366, 54, 43, 114], pos: [384, 178, 1], fleche: [386, 72, 'haut'], sortie: () => changerSalle('prises', 48, 166, 1) },
  ],
};
SALLES.prises = {
  image: 'prises', largeur: 511, solX: [34, 486], sol: () => [160, 206], musique: 'studio', ambiance: 'studio', pas: 'bois',
  dessin(g) {
    if (f('pancakeOk')) g.drawImage(img.pancake, 0, 0, img.pancake.width, img.pancake.height, 359 - Math.round(jeu.camX), 97, 19, 9);
    derriere(g, [67, 68, 49, 48], [77, 94, 27, 22], jeu.scene && jeu.scene.craigParti ? [] : [['craig', 92, 1, jeu.scene && jeu.scene.craig]]); dessinerTas(g);
  },
  dessus(g) { if (a('micro') && !jeu.scene && !jeu.parole && !jeu.casse) fleche(g, 306 - Math.round(jeu.camX), 58, 'bas'); },
  objets: [
    { id: 'tas', nom: 'le sac de câbles', zone: [[246, 162, 74, 30], [318, 163, 38, 24]], si: () => f('prise') && !f('cablesOk'), pos: [250, 190, 1], regarder: 'Six câbles. Un seul nœud. Sergio a passé l’aspirateur « pour nous ». À côté, le boîtier, avec les étiquettes de Craig.', prendre: () => brancherCables(), parler: 'Je lui demande par où ça commence. Il ne sait plus non plus.', ecouter: 'Bzz. Il y en a un qui est vivant.', avec: { cable: () => brancherCables(), jaguar: 'Chaque chose en son temps. D’abord le nœud.' } },
    { id: 'plafond', nom: 'le plafond', zone: [0, 0, 511, 42], regarder: ['Le plafond est si bas que Lionel a dû apprendre à taper de côté.', 'On est dans un container. Le précédent contenu, c’était des mangues. Elles se plaignaient moins.'], prendre: () => (Son.toc(), poussiere(), moi('Je le touche du bout des doigts. Et du bout du crâne.')), ecouter: 'Quand il pleut, on joue avec la pluie. Il ne pleut jamais. On attend.' },
    { id: 'fenetres', nom: 'la lucarne', zone: [207, 50, 203, 17], regarder: ['Une fente, tout en haut, avec un tissu bleu. Derrière, il y a le désert, le soleil, la vie. On a préféré l’harmonica de Craig.', 'La lumière baisse. Il va y avoir un coucher de soleil. Je n’ai encore rien dit, et ils soupirent déjà.'] },
    { id: 'vitre', nom: 'la vitre de la régie', zone: [63, 64, 57, 56], pos: [116, 170, -1], regarder: 'La vitre de la régie. Derrière, Craig. Il ne cligne pas des yeux. Je crois que c’est un réglage.', prendre: 'Je fais coucou. Il note quelque chose.', parler: () => parlerCraig(), ecouter: 'Le micro d’ordres est ouvert. On l’entend soupirer. En stéréo.', avec: { cafe: () => dire('craig', 'Not in my control room. || Pas dans ma régie.') } },
    { id: 'piano', nom: 'le piano', zone: [121, 64, 80, 92], pos: [184, 172, -1], regarder: 'Un piano à queue. Dans une pièce où on ne peut pas ouvrir la porte à fond. Les priorités sont bonnes.', prendre: () => (Son.faux(), notes(150, 110, 3), moi('C’était un do. Historiquement.')), ecouter: 'Il craque. En rythme. Il est mieux que Lionel.' },
    { id: 'tableau', nom: 'le tableau', zone: [210, 74, 37, 37], pos: [228, 168, 1], regarder: 'Un tableau abstrait, sur du contreplaqué. François y voit un cul. Il voit des culs partout.', prendre: 'C’est la seule chose ici qui ne fait pas de bruit. Je la respecte.' },
    { id: 'combo', nom: 'mon ampli', zone: [210, 118, 32, 34], pos: [256, 176, -1], regarder: () => moi(f('buzzOk') ? 'Muet. Beau. Un ampli comme on en rêve, dans les immeubles.' : 'Un ampli de 1963. Il grésille. Ça vient de ma guitare : les interrupteurs. Il faudrait que je les essaie tous.'), prendre: () => interrupteurs(), ecouter: () => moi(f('buzzOk') ? 'Rien. La perfection.' : 'Bzzzz. C’est exactement ce qu’il ne faut pas.'), avec: { jaguar: () => interrupteurs(), cafe: 'Du café dans un ampli à lampes. Lionel l’a fait, une fois. On a joué acoustique.' } },
    { id: 'trompettes', nom: 'les trompettes', zone: [251, 73, 32, 37], pos: [268, 168, 1], regarder: 'Trois trompettes au mur. Sergio joue des trois. En même temps, si on ne l’arrête pas.', prendre: () => (tremble([251, 88, 32, 10], 0.8, 2), dire('sergio', 'The middle one is my wife! || Celle du milieu, c’est ma femme !')), ecouter: 'Un fond de mambo. Il doit en rester dans les tuyaux.' },
    { id: 'batterie', nom: 'la batterie', zone: [312, 89, 92, 64], pos: [334, 180, 1], regarder: () => moi(f('pancakeOk') ? 'La batterie, avec un pancake sur la caisse claire. Le premier pad au sirop d’érable.' : 'Une vieille batterie rouge, sur un tapis à carreaux. Lionel lui a dit « enchanté ». Puis il l’a frappée.'), prendre: () => (Son.clac(), tremble([312, 89, 92, 20], 0.8, 2), dire('lionel', 'Doucement.')), avec: { pancake: () => donnerPancake() } },
    { id: 'congas', nom: 'les congas', zone: [408, 104, 36, 43], pos: [404, 178, 1], regarder: 'Des congas. Lionel les regarde depuis tout à l’heure. Il ne faut pas les laisser seuls.', prendre: 'Non. J’ai des mains de guitariste. Elles sont syndiquées.' },
    { id: 'claviers', nom: 'les claviers', zone: [446, 81, 56, 70], pos: [462, 178, 1], regarder: 'Trois claviers, l’un sur l’autre. Sergio en joue avec les mains, les coudes et, une fois, avec un taco.', prendre: () => (saute([446, 108, 56, 14], 5, 0.3), notes(470, 100, 2), dire('sergio', 'Careful! The red one bites! || Attention ! Le rouge, il mord !')) },
    { id: 'photo', nom: 'la photo de voiture', zone: [429, 58, 36, 26], pos: [440, 176, 1], regarder: 'Une vieille voiture dans le désert. Sergio dit qu’elle roule encore. Il ne dit pas où.', prendre: 'On en a déjà une. Elle aussi, on ne sait pas où elle va.' },
    ...LES_QUATRE,
    { id: 'micro', nom: 'le micro du milieu', zone: [294, 68, 24, 98], pos: [328, 184, -1], regarder: () => moi(f('microOk') ? 'Le bon micro, sur son pied. Craig le regarde comme on regarde un enfant sur un plongeoir.' : 'Un vieux micro, sur son pied. Il a tout entendu. Depuis, il ne veut plus rien savoir. Il faudrait le remplacer.'), prendre: () => poserMicro(), parler: () => conversation(['vincent', 'Un, deux. Un, deux.'], ['craig', 'Congratulations. You can count. || Bravo. Tu sais compter.']), ecouter: 'Je colle l’oreille. ... On entend 1940.', avec: { micro: () => poserMicro(), jaguar: 'Ma guitare chante. Mais pas là-dedans.' } },
    { id: 'versRegie', nom: 'la régie', zone: [10, 51, 51, 102], pos: [46, 166, -1], fleche: [44, 66, 'haut'], sortie: () => changerSalle('regie', 386, 180, -1) },
  ],
};
async function boireCafe() {
  if (f('cafeOk')) return; if (!f('prise')) return pasEncore(); jeu.scene = {}; await conversation(['vincent', 'Mike. Café.'], ['mike', '... mmh.']); poser('mike', { pose: 'mike-boit' }); Son.cafe(); await attendre(1000); Son.cafe(); await attendre(1000); await dire('vincent', 'Il a tout bu. Deux litres. Sans respirer.'); perdre('cafe'); poser('mike', { pose: null }); jeu.secousse = 2; Son.boum();
  await conversation(['mike', '...'], ['mike', 'J’ai vu une couleur. Elle m’a vu aussi.']); await regle('cafeOk');
}
async function donnerPancake() {
  if (f('pancakeOk')) return; if (!f('prise')) return dire('lionel', 'Pas faim.');
  jeu.scene = {}; await conversation(['vincent', 'Tiens. C’est mou, c’est rond, ça rebondit.'], ['lionel', 'C’est le pancake de Mike ?']); perdre('pancake'); drapeau('pancakeOk'); Son.toc(); await conversation(['lionel', 'Pof.'], ['lionel', '...'], ['lionel', 'Pof. Pof pof.'], ['vincent', 'Il sourit ! Je crois qu’il sourit !'], ['mike', 'Je l’avais raté exprès.']); await regle('pancakeOk');
}
async function interrupteurs() {
  if (f('buzzOk')) return moi('On ne touche plus à rien. C’est la règle numéro un de la Jaguar.'); if (!f('prise')) return moi('Je me branche. Ça grésille. C’est normal, c’est du vintage.');
  await conversation(['vincent', 'Le grésillement vient des interrupteurs. Il y en a partout.'], ['craig', 'Not that one. The other one. || Pas celui-là. L’autre.'], ['vincent', 'L’autre ?'], ['craig', 'No. The OTHER other one. || Non. L’AUTRE autre.']);
  for (;;) {
    const i = await choisir(['Celui-là.', 'L’autre.', 'L’autre autre.', 'Je réfléchis.']);
    if (i === 0) { Son.friture(); await conversation(['vincent', 'Bzzz. Et maintenant, on capte une radio mexicaine.'], ['sergio', 'Leave it! It’s my cousin! || Laisse ! C’est mon cousin !']); }
    else if (i === 1) { Son.courant(); jeu.nuitCible = 0.7; await attendre(700); await dire('craig', 'That’s the LIGHTS. || Ça, c’est la LUMIÈRE.'); jeu.nuitCible = 0; await moi('Comment ma guitare peut-elle éteindre la lumière ?'); }
    else if (i === 2) { Son.clac(); await conversation(['vincent', '...'], ['vincent', 'Plus rien. Je ne savais même pas qu’il existait, celui-là.']); return regle('buzzOk'); }
    else return;
  }
}
async function parlerFrancoisStudio() {
  if (!f('prise')) return dire('francois', 'J’ai la voix d’un chiotte de festival. C’est parfait. On enregistre.');
  if (f('francoisEcrit')) return conversation(['francois', 'J’ai écrit un silence. Je n’arrive pas à redescendre.'], ...(a('partition') ? [['francois', 'Donne-le à Sergio. Avant que je le relise.']] : []));
  if (f('sergioOk') || sergioEnRegie()) return dire('francois', hasard(['« Tequila » rime avec « ya no más ». C’est pas moi, c’est la vie.', 'En espagnol, j’ai l’air profond. En français, j’ai l’air bourré.']));
  const i = await choisir(['Ça avance, les textes ?', 'Tu saurais écrire un silence ? Pour Sergio.']); if (!i) return conversation(['vincent', 'Ça avance, les textes ?'], ['francois', 'Deux sur douze. Le troisième parle d’un chat qui vomit.'], ['vincent', 'Océane ?'], ['francois', 'Elle sera touchée. Ou elle me quittera. Il pleut, de toute façon.']);
  await conversation(['vincent', 'François, tu saurais écrire un silence ? Pour Sergio.'], ['francois', 'Pour que vous fermiez tous vos gueules ? J’en rêve depuis vingt ans.']); await ecrireSilence();
}
async function ecrireSilence() {
  jeu.scene = {}; await conversation(['francois', 'Un silence...'], ['francois', 'Enfin un texte que Lionel pourra chanter.']); poser('francois', { pose: 'francois-ecrit' }); await attendre(1200); drapeau('francoisEcrit'); poser('francois', { pose: 'francois-partition' });
  await conversation(['francois', '« Silence pour un homme seul ». Seize mesures.'], ['francois', 'La neuvième se joue avec regret.']); await gagner('partition'); poser('francois', { pose: null }); await moi('C’est ce qu’il a fait de mieux. Sergio va adorer.');
}
async function donnerPartition() {
  if (f('sergioOk')) return; jeu.scene = {}; await conversation(['vincent', 'Sergio. C’est écrit.'], ['sergio', 'A score?! ... || Une partition ?! ...'], ['sergio', 'Sixteen bars of nothing. With NUANCES. || Seize mesures de rien. Avec des NUANCES.']); perdre('partition'); drapeau('sergioOk');
  await conversation(['sergio', '... ... ...'], ['vincent', 'Il pleure. En mesure.']); await regle('sergioOk');
}
async function parlerCraig() {
  if (!f('prise')) return premierePrise();
  if (f('cablesOk') && f('microOk')) return etat.salle === 'regie' ? mixer() : dire('craig', 'In HERE. On the console. || ICI. Sur la console.');
  await conversation(...hasard([
    ...(!f('cablesOk') ? [f('cableManque') && !f('cableTrouve') && !a('cable') ? [['craig', 'The sixth cable fell behind my console. I let it go. You should too. || Le sixième câble est tombé derrière ma console. J’ai fait mon deuil. Fais le tien.']] : [['vincent', 'Tes étiquettes, sur le boîtier... « Complaints » ?'], ['craig', 'The plaintiff knows. || Le plaignant se reconnaîtra.'], ['vincent', 'Et « Sleep » ?'], ['craig', 'Look at your bass player. || Regarde ton bassiste.']]] : []),
    ...(!f('microPris') ? [[['vincent', 'L’heure la plus importante de la journée... C’est midi ?'], ['craig', 'Noon is when you people wake up. || Midi, c’est quand vous vous levez.'], ['craig', 'Mine rings. || La mienne, elle sonne.']]] : []),
    ...(a('micro') ? [[['craig', 'The middle stand. In front of the screamer. || Le pied du milieu. Devant le hurleur.']]] : []),
    [['vincent', 'Tu as déjà entendu un vrai silence ?'], ['craig', 'My divorce. || Mon divorce.']],
    [['vincent', 'Le son est comment ?'], ['craig', 'It’s OK. || C’est OK.'], ['vincent', 'Et le bâtiment d’à côté qui brûle ?'], ['craig', 'It’s OK. || C’est OK.']],
  ]));
}
