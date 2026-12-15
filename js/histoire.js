'use strict';
// Personnages, objets d'inventaire, indices du téléphone et du saguaro, écran titre, prologue et fin d'acte.
// Les drapeaux de l'acte 1 : matin, magneto, recetteVue, mikeReveille, morceauxPris, francoisFier, francoisSorti, vuLionel, spatulePrise (Lionel est à la voiture), clesPrises, studio,
// puis au studio : prise, cableManque, lunettesPlates, cableTrouve, cablesOk, microPris, microOk, mixOk, finActe1. (cafeOk, pancakeOk, buzzOk, sergioOk : gags facultatifs.)
IMAGES.push('titre', 'porche', 'salon', 'cuisine', 'sans-guitare', 'sans-poele', 'jardin', 'regie', 'prises', 'sans-cafe',
  ...['', '-parle', '-explique', '-hausse', '-prend', '-sursaute', '-croise', '-dos', '-joue', '-marche0', '-marche1', '-marche2', '-marche3'].map(p => 'vincent' + p),
  ...['', '-parle', '-marche', '-ecrit', '-crie', '-partition', '-gretsch'].map(p => 'francois' + p), ...['', '-parle', '-marche', '-croise', '-chaise', '-assis', '-baguettes'].map(p => 'lionel' + p), 'chaise-vide', 'vincent-pompe', 'vincent-plat', 'mike-pompe0', 'mike-pompe1',
  ...['', '-parle', '-marche', '-dort', '-boit', '-couche', '-basse', '-gollum'].map(p => 'mike' + p), ...['vincent', 'francois', 'lionel', 'mike'].flatMap(p => ['z-' + p, 'z-' + p + '-parle', 'z-' + p + '-marche']),
  'jav-chef0', 'jav-chef1', 'jav-vole', 'jav-casque', 'jav-sac', 'jav-face', 'sergio', 'sergio-parle', 'sergio-joue', 'sergio-assis', 'sergio-lunettes', 'sergio-biere', ...['', '-parle', '-menace', '-marche', '-ecoute', '-depit', '-dehors', '-cafe'].map(p => 'craig' + p),
  'magneto', 'poele', 'spatule', 'pancake', 'cles', 'jaguar', 'cafe', 'partition', 'baguettes', 'tasse', 'bonbons', 'melinda', 'punch', 'sauce', 'morceaux', 'feuille', 'lunettes', 'cable', 'micro');

// Quand on entend quelqu'un qui n'est pas dans la pièce : derrière sa porte, à sa fenêtre, de l'autre côté de la vitre.
const LOIN = { salon: { francois: [36, 34], mike: [162, 56] }, porche: { mike: [258, 64] }, prises: { craig: [92, 64] } };
const loin = id => (LOIN[etat.salle] || {})[id] || [jeu.camX + L / 2, 60];
const tete = (id, h = 97) => () => { const p = ou(id); return p ? [p.x, p.y - h] : loin(id); };
PERSOS.vincent = { couleur: '#7fe8dc', voix: 150, tete: () => [hero.x, hero.y - (/pompe|plat/.test(jeu.pose) ? 64 : 97)] };
PERSOS.francois = { couleur: '#ffd0e0', voix: 175, tete: tete('francois', 93) };
PERSOS.lionel = { couleur: '#ffd24a', voix: 200, tete: () => { const p = ou('lionel'); return !p ? loin('lionel') : [p.x, p.y - (/chaise/.test(p.pose) ? 66 : /assis/.test(p.pose) ? 78 : 91)]; } };
PERSOS.mike = { couleur: '#c9a8ff', voix: 105, tete: () => { const p = ou('mike'); return p ? [p.x, p.y - (/pompe/.test(p.pose) ? 62 : /gollum/.test(p.pose) ? 74 : 91)] : loin('mike'); } };
PERSOS.sergio = { couleur: '#ffb04a', voix: 160, tete: tete('sergio', 90) };
PERSOS.craig = { couleur: '#b8e07a', voix: 95, tete: tete('craig', 95) };
// Le gang de javelinas du quartier. Dessinés tournés vers la gauche.
PERSOS.chef = { trot: ['jav-chef0', 'jav-chef1'], couleur: '#ffb09a', voix: 70, tete: tete('chef', 50) };
PERSOS.voleur = { trot: ['jav-vole'], voix: 70 }; PERSOS.casque = { trot: ['jav-casque'], voix: 70 }; PERSOS.petit = { trot: ['jav-sac'], voix: 70 };
PERSOS.radio = { couleur: '#9ad8ff', voix: 260, tete: () => [160, 74] };

// ------------------------------------------------------------------ objets
OBJETS.magneto = { nom: 'le disque dur de Craig', texte: 'Le disque dur de Craig. Il nous l’a prêté pour faire un backup. « You break it, you die, you join him. » Je n’ai pas osé demander qui était « him ».', partout: 'Le brancher là ? Craig le saurait. Craig sent les doigts.' };
OBJETS.poele = { nom: 'la poêle au pancake', texte: 'Un pancake de trois jours. La spatule est plantée dedans comme Excalibur. Je tire. Rien. Je ne suis pas l’élu.', partout: 'C’est une arme de catégorie B. Non.', avec: { baguettes: () => dongDong() } };
OBJETS.spatule = { nom: 'la spatule', texte: 'Une spatule en acier. Longue, froide, sans états d’âme. Elle ferait une bonne tourneuse.', partout: 'Je ne vais pas retourner ça.', avec: { pancake: 'Ils ont mis trois jours à se séparer. On ne va pas les remettre ensemble.' } };
OBJETS.pancake = { nom: 'le pancake', texte: 'Épais, rond, élastique. Je tape dessus : « poc ». Presque pas un bruit, et ça rebondit. La nature est bien faite. La nature, ou Mike.', partout: 'Non. Ça rebondirait.', avec: { jaguar: 'En médiator ? On manquerait d’attaque.' } };
OBJETS.cles = { nom: 'les clés de la voiture', texte: 'Les clés. Elles sentent le rhum, l’orange et la mauvaise décision.', partout: 'Ce n’est pas la bonne serrure. Ni la bonne idée.' };
OBJETS.baguettes = { nom: 'les baguettes de Lionel', texte: 'Les baguettes de Lionel. Elles ont des marques de dents. Pas les siennes.', partout: 'Toc toc. ... Non. Personne n’a envie d’entendre ça. Enfin, si : un batteur. Pour que ça s’arrête.' };
async function dongDong() { Son.toc(); await attendre(350); Son.clac(); await attendre(350); Son.toc(); await conversation(['vincent', 'Dong. Dong. Dong.'], ['vincent', 'C’est affreux. Il faut absolument que Lionel entende ça.']); }
const aCuisiner = { melinda: () => cuisinerSauce(), punch: () => cuisinerSauce(), bonbons: () => cuisinerSauce(), tasse: () => cuisinerSauce() };
OBJETS.melinda = { nom: 'la Malinda', texte: 'La recette est au dos : « LEVANTA-MUERTOS. De la Malinda, du punch, des bonbons à la cannelle. À servir dans SA tasse à lui. »', partout: 'Trois gouttes, et ça fait un trou. Non.', avec: aCuisiner };
OBJETS.punch = { nom: 'la bouteille de punch', texte: 'Du punch d’Halloween. Rhum, orange, et « tout ce qui reste ». Le « tout ce qui reste » bouge un peu.', partout: 'Non. J’ai vu ce que ça fait à une cuillère.', avec: aCuisiner };
OBJETS.bonbons = { nom: 'les bonbons à la cannelle', texte: 'Une poignée de bonbons rouges. Les enfants du quartier nous les ont RENDUS.', partout: 'Offrir ça ? On a déjà assez peu d’amis.', avec: aCuisiner };
OBJETS.tasse = { nom: 'la tasse de Mike', texte: 'La tasse de Mike. Dessous, au feutre : « MIKE ». Sur l’anse, au feutre : « J’AI DIT MIKE ».', partout: 'Mike refuserait de reboire dedans. Il la mettrait en quarantaine.', avec: aCuisiner };
OBJETS.sauce = { nom: 'la Levanta-Muertos', texte: 'Dans la tasse de Mike. Ça fume. Ça fait des bulles. Une bulle m’a appelé par mon prénom.', partout: 'Non. C’est pour Mike. Lui, il a signé.' };
OBJETS.morceaux = { nom: 'la chanson déchirée', texte: 'Douze morceaux. Il l’a déchirée en rythme.', utiliser: () => recoller(), partout: 'En morceaux, ça ne sert à personne. Il faut d’abord la recoller.' };
OBJETS.feuille = { nom: 'la chanson recollée', texte: '« El Desierto ». Recollée avec le scotch de Mike. Il l’a vu. Il n’a rien dit. Il a mesuré ce qui reste.', utiliser: () => lireFeuille(), partout: 'C’est François qui doit la lire. Il doit savoir qu’il est bon. Pour une fois que c’est vrai.' };
OBJETS.lunettes = { nom: 'mes lunettes de soleil', texte: 'Mes lunettes. Plates. Sergio s’est assis dessus avec tout son amour. On pourrait les envoyer par la poste.', partout: 'C’est trop large. Mes lunettes ne vont plus que dans les fentes.' };
OBJETS.cable = { nom: 'le câble des maracas', texte: 'Le sixième câble. Il a passé trente ans derrière la console. Il a des choses à raconter, mais en soixante hertz.', partout: 'Je ne vais pas brancher ça là. Sergio en serait capable, lui.' };
OBJETS.micro = { nom: 'le bon micro', texte: 'Un micro à ruban, dans un mouchoir. Craig m’a dit combien il coûte. J’ai dû m’asseoir.', partout: 'Si je le pose là, Craig va pleurer. Et il pleure par la bouche.' };
OBJETS.cafe = { nom: 'la cafetière pleine', texte: 'Deux litres de café. Il est là depuis l’ouverture du studio. Il a un fond, mais on ne sait pas où.', partout: 'Non. Ça attaquerait le vernis.' };
OBJETS.partition = { nom: 'la partition', texte: '« Silence pour un homme seul. » Seize mesures de rien, avec des nuances. François a écrit « avec regret » au-dessus de la neuvième.', partout: 'Ça demande un vrai musicien.' };
OBJETS.jaguar = {
  nom: 'ma Jaguar',
  texte: 'Ma Fender Jaguar. Enfin, celle de Naïm. Il me l’a prêtée. Des interrupteurs partout. Personne ne sait ce qu’ils font, même pas Fender.',
  partout: 'Ma Jaguar n’est pas un outil. C’est un membre du groupe. Le seul qui se lève.',
  utiliser: () => jouerJaguar(), avec: { spatule: 'Je connais un guitariste qui joue à la spatule. Il est en noise. Il est seul.' },
};
async function jouerJaguar() {                // sans ampli : on entend qu'elle est fausse, mais à peine
  jeu.pose = 'vincent-joue'; Son.faux(); jeu.effets.push({ type: 'legende', texte: 'bloïng', t0: jeu.t, duree: 1.4 }); await attendre(1300); jeu.pose = null;
  await moi('Toujours aussi fausse. Je l’accorderai devant Craig. Il adore attendre.');
}

// ------------------------------------------------------------------ le téléphone
const etapeCables = () => a('cable') || f('cableTrouve') ? 'cables2' : !f('cableManque') ? 'cables' : a('lunettes') ? 'derriere' : 'lunettes';
const etapeMike = () => a('sauce') ? 'servir' : !f('recetteVue') ? 'recette' : a('punch') && a('bonbons') && a('tasse') ? 'touiller' : 'ingredients';
// Les problèmes encore ouverts : [ce qu'on lit dans le choix du saguaro, la clé dans INDICES]. Le téléphone parle du premier.
const quetes = () => {
  if (f('acte3')) return quetes3();
  if (f('acte2')) return quetes2();
  if (f('studio')) return !f('prise') ? [['La première prise', 'prise']] : !f('cablesOk') || !f('microOk') ? [!f('cablesOk') && ['Le sac de câbles', etapeCables()], !f('microOk') && ['L’armoire à micros', a('micro') ? 'poser' : 'code']].filter(Boolean) : [['La console', 'mix']];
  const l = [!f('magneto') && ['Le disque dur de Craig', 'magneto'],
    !f('mikeReveille') && ['Mike, qui dort', etapeMike()],
    !f('francoisSorti') && ['François, derrière sa porte', f('francoisFier') ? 'skate' : a('feuille') ? 'glisser' : a('morceaux') ? 'recoller' : 'morceaux'],
    !f('spatulePrise') && ['Lionel, sur sa chaise longue', !a('baguettes') ? 'baguettes' : !a('poele') ? 'poele' : 'massacre'],
    !f('clesPrises') && ['Les clés de la voiture', f('spatulePrise') ? 'cles' : 'spatule']].filter(Boolean);
  return l.length ? l : [['Partir', 'partir']];
};
const etape = () => quetes()[0][1];
const setlist = () => f('acte3') ? setlist3() : f('acte2') ? setlist2() : !f('studio') ? [['Disque dur', f('magneto')], ['Mike', f('mikeReveille')], ['François', f('francoisSorti')], ['Lionel', f('spatulePrise')], ['Les clés', f('clesPrises')]].concat(pretAPartir() ? [['En voiture !']] : [])
  : !f('prise') ? [['Parler à Craig']] : [['Les câbles', f('cablesOk')], ['Le bon micro', f('microOk')], ['La console', f('mixOk')]];
const INDICES = {                            // [ce que Vincent demande, Mike (vague), Lionel (peu de mots), le saguaro (une piste), le saguaro (la solution)]
  magneto: ['Quelqu’un a vu le disque dur de Craig ?', 'Ce qui est précieux se conserve au frais.', 'Au frigo. À côté des bières.', 'Il fait soif, non ?', 'Ouvre le frigo de la cuisine. Le disque dur est dedans.'],
  recette: ['Mike ne se réveille pas. Qui répond, d’ailleurs ?', 'Je dors.', 'Il aime ce qui pique. Va voir la Malinda.', 'Un café n’y suffira pas. Votre sauce piquante, par contre... Retourne donc la bouteille.', 'Prends la Malinda, sur l’étagère de la cuisine. Il y a une recette au dos.'],
  ingredients: ['Il me manque des ingrédients.', 'Cannelle, rhum, et le bon récipient. C’est toute une vie.', 'Punch : devant. Cannelle : au salon. Tasse : au jardin.', 'Deux citrouilles et une tasse. La liste est au dos de la bouteille.', 'Le punch : la citrouille devant la maison. La cannelle : la petite citrouille du salon. La tasse de Mike : la table du jardin.'],
  touiller: ['J’ai tous les ingrédients.', 'La cuisine est faite pour ça. Nettoie après.', 'Sur le plan de travail.', 'On cuisine dans une cuisine. En général.', 'Va au plan de travail de la cuisine. Deux louches de punch, trois bonbons, quatre gouttes de Malinda.'],
  servir: ['La sauce est prête.', '... mmh... ça sent bon...', 'Donne-la à Mike. Je regarde de loin.', 'Elle fume. C’est le moment de servir.', 'Utilise la Levanta-Muertos sur Mike, dans le salon.'],
  morceaux: ['François ne veut pas sortir.', 'Ce qu’il a cassé, c’est lui.', 'Il a déchiré sa chanson. Par terre.', 'Il a perdu confiance. Elle est en morceaux, d’ailleurs. Devant sa porte.', 'Parle à la porte de François, puis ramasse les bouts de papier, juste devant.'],
  recoller: ['J’ai douze bouts de papier.', 'Commence par les coins.', 'C’est un puzzle, gros.', 'Un puzzle de douze pièces. Le titre est en rouge, en haut.', 'Touche la chanson déchirée deux fois, dans ton inventaire, et recolle-la.'],
  glisser: ['J’ai recollé la chanson de François.', 'Un miroir, ça se glisse aussi sous une porte.', 'Rends-la-lui.', 'Il ne sait plus qu’il est bon. Toi, tu as la preuve dans la poche.', 'Utilise la chanson recollée sur la porte de François.'],
  skate: ['François va mieux, mais il ne sort pas.', 'Une seule chose fait lever un chanteur. La peur.', 'Il flippe pour tes poignets. Fais du skate.', 'Il sort « que si quelqu’un se pète un truc ». Tu as bien un objet dangereux, sur ton matelas.', 'Prends ton skate, sur ton matelas, dans le salon.'],
  baguettes: ['Lionel, tu te lèves ?', 'Un batteur ne se lève que pour sauver la batterie.', 'T’as pas de baguettes. Moi, si. Sur ma porte.', 'Il n’a pas peur qu’on parte sans lui. Il a peur que tu joues à sa place.', 'Prends les baguettes en croix, sur la porte de sa chambre, dans la cuisine.'],
  poele: ['J’ai les baguettes de Lionel.', 'Le métal réveille le métal.', 'Faut un truc qui sonne. La poêle.', 'Des baguettes, c’est bien. Encore faut-il taper sur un truc bien laid.', 'Prends la poêle au pancake, sur la cuisinière.'],
  massacre: ['J’ai les baguettes, j’ai la poêle.', 'Ne joue pas bien. Surtout pas.', '... Non.', 'Va jouer devant lui. Comme un guitariste. Tu sais faire.', 'Utilise les baguettes sur Lionel, au jardin, et joue « comme un guitariste ».'],
  spatule: ['Elles sont où, les clés ?', 'Au fond. Comme tout le monde.', 'Dans la citrouille. Prends un truc long. La spatule.', 'Au fond du punch, devant la maison. Il te faut un bras plus long que le tien. En cuisine, il y a une spatule. Coincée. Un batteur saurait.', 'Fais lever Lionel, au jardin, avec ses baguettes et la poêle. Il décoincera la spatule.'],
  cles: ['J’ai la spatule. Et maintenant ?', 'Touille. La vie est une citrouille.', 'Citrouille. Devant la maison.', 'Tu as mis les clés dans la boisson. Toi. Personne d’autre.', 'Utilise la spatule sur la citrouille de punch, devant la maison.'],
  partir: ['Tout le monde est debout ?', 'C’est une question de point de vue.', 'On est à la voiture. Je suis devant.', 'Ils sont tous dehors. À côté de moi, d’ailleurs. Je ne bouge pas.', 'Utilise les clés sur la voiture, devant la maison.'],
  prise: ['On fait quoi, maintenant ?', 'Ce pour quoi nous sommes nés.', 'Vois avec Craig.', 'Le type à la casquette. C’est lui qui décide.', 'Parle à Craig, dans la régie.'],
  cables: ['Tout est débranché.', 'Tout est toujours débranché. Au fond.', 'Les câbles. Par terre. Dans la salle de prises.', 'Il y a un sac de nœuds par terre, dans la salle de prises. Et Craig a tout étiqueté. À sa façon.', 'Touche le tas de câbles, dans la salle de prises. « Noise » : batterie. « More noise » : ta guitare. « Sleep » : la basse. « Complaints » : la voix.'],
  lunettes: ['Il manque un câble.', 'Ce qui tombe tombe derrière.', 'Derrière la console. C’est étroit.', 'Il est derrière la console. Il te faudrait un truc tout plat. Retourne voir en régie : Sergio a l’air fatigué.', 'Retourne dans la régie. Sergio va s’en occuper. À sa façon.'],
  derriere: ['Mes lunettes sont plates.', 'Rien n’est perdu. Tout est aplati.', 'Derrière la console, ça passe.', 'Tu cherchais un truc plat, non ?', 'Utilise tes lunettes aplaties sur la console, dans la régie.'],
  cables2: ['J’ai le sixième câble.', 'Six fils, six solitudes.', 'Retourne brancher.', 'Suis chaque câble avec le doigt. Même moi, j’y arrive, et je n’ai pas de doigts. Enfin, si. Un.', 'Retourne au tas de câbles. Noise : batterie. More noise : ta guitare. Sleep : la basse. Complaints : la voix. Tchiki : les maracas.'],
  code: ['C’est quoi, le code de l’armoire à micros ?', 'L’heure où un homme devient lui-même.', 'Regarde son réveil.', '« L’heure la plus importante de la journée. » Pas la tienne. La sienne. Il a un réveil, tu sais.', 'Son réveil est réglé sur quatre heures de l’après-midi. En chiffres : 1600.'],
  poser: ['J’ai le bon micro.', 'Un micro sans pied, c’est un caillou.', 'Au milieu. Devant François.', 'Il y a un vieux micro, au milieu de la salle de prises. Il serait temps de le relever.', 'Utilise le micro sur le pied du milieu, dans la salle de prises.'],
  mix: ['Tout est branché. Et maintenant ?', 'L’équilibre. Moi d’abord.', 'Les curseurs. Mets-moi pas trop bas.', 'Cinq musiciens, cinq curseurs, cinq ego. Demande à chacun ce qu’il veut.', 'Touche la console. François sur 5, toi sur 4, Mike sur 3, Lionel sur 2, Sergio sur 1. Et l’harmonica à zéro.'],
};
// Le saguaro en haut à droite : un doigt d'honneur, puis une piste. On insiste : la solution.
PERSOS.saguaro = { couleur: '#9be07a', voix: 0, tete: () => [jeu.camX + 250, 46] };
async function demanderSaguaro() {
  if (!f('vuSaguaro')) { drapeau('vuSaguaro'); await conversation(['vincent', 'Un saguaro ! Mon préféré !'], ['saguaro', 'Oui, bon. Tu sèches ? Moi, c’est mon métier.'], ['vincent', 'Il parle ! Les gars, IL PARLE !'], ['saguaro', 'Ils s’en foutent. Moi, par contre, je t’écoute.']); }
  else await dire('saguaro', hasard(['Encore toi ? Je te réponds avec le doigt.', 'Tu sèches ? Bienvenue en Arizona.', 'Ce n’est pas un bras levé. Regarde mieux.', 'Toi, tu me parles d’eau. Moi, je te parle d’indice.', 'Cent ans que je bouge pas, et c’est toi qui es coincé.']));
  const Q = quetes(); let i = 0;
  if (Q.length > 1) { await dire('saguaro', 'Tu bloques sur quoi ?'); i = await choisir([...Q.map(x => x[0]), 'Non, rien. Je passais te voir.']); if (i >= Q.length) return dire('saguaro', '... Personne ne passe jamais me voir.'); }
  const e = Q[i][1], I = INDICES[e]; if (!f('saguaro_' + e)) { drapeau('saguaro_' + e); return dire('saguaro', I[3]); }
  await conversation(['saguaro', hasard(['Tu insistes. J’aime bien. Tiens.', 'Bon. Je te le dis sans piquer.'])], ['saguaro', I[4]]);
}

// ------------------------------------------------------------------ prologue : la nuit d'Halloween
async function prologue() {
  jeu.occupe = true; jeu.scene = { passer: true, nuit: true }; poser('lionel', { x: 152, y: 180, dir: -1 }); poser('mike', { x: 244, y: 190, dir: -1 }); poser('francois', { x: 292, y: 178, dir: -1 }); jeu.nuit = jeu.nuitCible = 1; jeu.musique = ''; etat.salle = 'porche'; hero.x = 92; hero.y = 194; hero.dir = 1; jeu.camX = 0; jeu.noir = 1;
  await fondu(false); await attendre(700);
  await conversation(
    ['vincent', 'On a joué devant combien de personnes, ce soir ?'], ['mike', 'Quatre.'], ['vincent', 'On est quatre, nous.'], ['mike', 'Voilà.'], ['francois', '« Je comprends pas. D’habitude, c’est plein. »'], ['lionel', 'Ils disent tous ça.'],
    ['vincent', 'On devait pas aller voir Naïm, après ?'], ['mike', 'C’est un bar de riches.'], ['francois', 'On va se faire chier. Demain.'], ['vincent', 'Grave. Demain.'],
    ['francois', 'Attendez. J’ai une chanson. Elle est là. ELLE EST LÀ.'], ['lionel', 'Elle peut attendre demain ?'], ['francois', '« Les OISEAUUUX... »']);
  Son.accord(); await attendre(900); await dire('francois', '« ... FERMEZ VOS GUEUUU-... »'); Son.faux(); jeu.secousse = 5; await attendre(500); Son.boum(); jeu.secousse = 8; await attendre(1300);
  await conversation(['mike', 'C’était pas un la mineur, ça.'], ['francois', 'C’était une INTENTION.']);
  await passageGang();
  await conversation(['lionel', 'Au fait. Les clés de la voiture ?'], ['vincent', 'Je les ai mises en lieu sûr.'], ['lionel', 'Où ça ?'], ['vincent', '... En lieu sûr.'], ['vincent', 'Allez, Holy Bones la putain. Au lit. Studio à midi.']);
  await fondu(true); jeu.scene = null; for (const k in troupe) delete troupe[k]; jeu.nuit = jeu.nuitCible = 0; etat.salle = 'salon'; hero.x = 366; hero.y = 182; hero.dir = 1; jeu.camX = 206; drapeau('matin'); jeu.musique = null; jeu.passe = false;
  await attendre(500); await fondu(false);
  await conversation(['vincent', 'J’ai dormi par terre, sur mon matelas, en costard de zombie, avec un burrito.'], ['vincent', 'J’ai pris un t-shirt sur le tas. Je me suis démaquillé. Je n’ai pas vu de différence.']);
  Son.message(); await conversation(['vincent', 'Message de Craig : « Noon. Not 12:01. Bring my hard drive. »'], ['vincent', 'Son disque dur. Il nous l’a prêté hier, pour faire un backup du disque.'], ['vincent', 'Midi, au studio. Quatre musiciens, réveillés, dans une voiture. On n’a jamais tenté ça.'], ['vincent', 'Bon. Réveiller François. Réveiller Mike. Lever Lionel. Retrouver les clés. Et le disque dur.']);
  jeu.occupe = false; sauver();
}
// Les javelinas : ils tiennent le quartier, la nuit. Citrouilles, poubelles, regards.
async function passageGang() {
  Son.clac(); Son.boum(); jeu.secousse = 3; jeu.musique = 'nuit'; await attendre(700); await dire('mike', 'Chut. C’est eux.');
  poser('chef', { x: 360, y: 204, dir: -1 }); poser('voleur', { x: 440, y: 202, dir: -1 }); poser('casque', { x: 510, y: 205, dir: -1 }); poser('petit', { x: 590, y: 203, dir: -1 });
  const suite = Promise.all([marcher('voleur', 250, 202, 3), marcher('casque', 320, 205, 3)]); await marcher('chef', 166, 204, 3); troupe.chef.pose = 'jav-face'; await suite;
  await conversation(['chef', '...'], ['lionel', 'Les javelinas.'], ['vincent', 'Ils ont les citrouilles du voisin. Baisse les yeux. BAISSE LES YEUX.'], ['francois', 'Ils n’ont pas pris la nôtre ?'], ['vincent', 'Ils l’ont goûtée. Ils l’ont laissée.'], ['chef', '... groin.']);
  troupe.chef.pose = null; Son.clac(); await Promise.all([marcher('chef', -60, 204, 4), marcher('voleur', -60, 202, 4), marcher('casque', -60, 205, 4), marcher('petit', -70, 203, 6)]); for (const i of ['chef', 'voleur', 'casque', 'petit']) delete troupe[i];
  await conversation(['mike', 'Ils sont mieux organisés que nous.']);
}
async function finActe1() {
  await fondu(true); drapeau('finActe1'); jeu.mode = 'fin'; jeu.finT0 = jeu.t; jeu.noir = jeu.noirCible = 0; jeu.nuit = jeu.nuitCible = 0; jeu.scene = null;
  try { localStorage.setItem(CLE + jeu.place, JSON.stringify(Object.assign(etat, { x: hero.x, y: hero.y, quand: Date.now() }))); } catch (e) {}
}

// ------------------------------------------------------------------ écran titre et parties
const MENU = { un: [85, 168, 150, 20], deux: [85, 192, 150, 20], cartes: [0, 1, 2].map(i => [30, 58 + i * 45, 260, 40]), retour: [110, 200, 100, 20] };
const croix = i => { const r = MENU.cartes[i]; return [r[0] + r[2] - 28, r[1] + 8, 22, 24]; };
const duree = s => { const m = Math.floor((s || 0) / 60); return m < 1 ? 'moins d’une minute' : m < 60 ? m + ' min' : Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0'); };
function versTitre() { sauver(); lireParties(); jeu.mode = 'titre'; jeu.ecranTitre = 'accueil'; jeu.noir = 1; jeu.noirCible = 0; jeu.effacer = -1; jeu.tel = jeu.choix = jeu.parole = jeu.scene = jeu.pose = null; for (const k in troupe) delete troupe[k]; jeu.occupe = false; jeu.nuit = jeu.nuitCible = 0; jeu.musique = null; }
function ouvrirMenu() { versTitre(); }
function lireParties() { jeu.parties = Array.from({ length: PLACES }, (_, i) => charger(i)); jeu.derniere = jeu.parties.reduce((m, s, i) => s && (m < 0 || (s.quand || 0) > (jeu.parties[m].quand || 0)) ? i : m, -1); }
function ouvrirPartie(i) {
  Son.clic(); jeu.place = i; etat = charger(i); jeu.mode = 'jeu'; jeu.objetEnMain = null; jeu.coin = null; jeu.effets = []; feuilleEnCours = cablesEnCours = null; jeu.elephant = null; jeu.setQ = null;
  if (etat && f('finActe3')) { jeu.mode = 'fin'; jeu.finT0 = jeu.t; return; }
  if (etat && f('finActe2') && !f('acte3')) return void acte3();
  if (etat && f('finActe1') && !f('acte2')) { if (SUITE) return void acte2(); jeu.mode = 'fin'; jeu.finT0 = jeu.t; return; }
  if (!etat) { etat = neuf(); prologue(); return; }
  if (!SALLES[etat.salle]) { etat.salle = 'regie'; etat.x = 76; etat.y = 184; }      // vieille sauvegarde, du temps où le studio n'avait qu'une pièce
  hero.x = etat.x; hero.y = etat.y; hero.cible = null; hero.fini = null; jeu.camX = borne(hero.x - L / 2, 0, salle().largeur - L); jeu.noir = 1; jeu.noirCible = 0; majNuit();
}
function toucherTitre(x, y) {
  if (jeu.ecranTitre !== 'parties') {
    if (dans(x, y, MENU.un)) return ouvrirPartie(jeu.derniere >= 0 ? jeu.derniere : 0);
    if (jeu.derniere >= 0 && dans(x, y, MENU.deux)) { Son.clic(); jeu.ecranTitre = 'parties'; } return;
  }
  if (dans(x, y, MENU.retour)) { Son.clic(); jeu.ecranTitre = 'accueil'; jeu.effacer = -1; return; }
  for (let i = 0; i < PLACES; i++) {
    if (jeu.parties[i] && dans(x, y, croix(i))) { Son.clic(); if (jeu.effacer === i) { oublier(i); lireParties(); jeu.effacer = -1; } else jeu.effacer = i; return; }
    if (dans(x, y, MENU.cartes[i])) { if (jeu.effacer === i) { jeu.effacer = -1; return; } return ouvrirPartie(i); }
  }
  jeu.effacer = -1;
}
// Les cartons de fin. Ceux des actes 2 et 3 sont écrits dans leur fichier. En ligne, l'acte 1 sort seul : sans acte2.js, pas de suite.
let SUITE = false; const CARTONS = {};      // SUITE passe à vrai dans acte2.js
function dessinerCarton() {
  const g = U; g.imageSmoothingEnabled = false; g.fillStyle = '#12091c'; g.fillRect(0, 0, L, H); g.drawImage(img.titre, 0, 0);
  const s = (r, t, fort) => { const v = jeu.souris && dans(...jeu.souris, r); boite(g, r, v ? '#b8405a' : fort ? '#8a2a44' : '#2b1a33', v || fort ? '#ffd24a' : '#8a3a4a'); texte(g, t, r[0] + r[2] / 2, r[1] + r[3] / 2 - 3, '#ffffff'); };
  if (jeu.mode === 'fin') {
    const trois = f('finActe3'), deux = f('finActe2'); if (trois) { g.fillStyle = '#12091c'; g.fillRect(0, 0, L, H); g.drawImage(img.final, 0, 14); } g.fillStyle = 'rgba(14,6,22,0.8)'; g.fillRect(0, 0, L, H); texte(g, trois ? 'FIN' : 'FIN DE L’ACTE ' + (deux ? 2 : 1), L / 2, 52, '#ffd24a', { k: 2 });
    (trois ? CARTONS[3] : deux ? CARTONS[2] : ['« Ce soir, on va voir Naïm. »', '« C’est un bar de riches. »', '« On va se faire chier. »', '« Tequilas au Che’s ? » « Grave. »', '', 'Ils n’y allèrent pas.', '', ...(SUITE ? ['À suivre : une guitare qui cale une porte,', 'un bluesman, une galerie et un sac poubelle.'] : ['L’ACTE 2 ARRIVE BIENTÔT.', 'Une guitare, un bluesman et un sac poubelle.'])]).forEach((t, i) => t && texte(g, t, L / 2, 80 + i * 13, i === 5 ? trois ? '#7fe8dc' : '#ff9a8a' : i === 7 && !SUITE ? '#ffd24a' : '#f7ead0'));
    texte(g, 'Temps de jeu : ' + duree(etat.temps), L / 2, 204, '#7fe8dc'); if (!trois && jeu.t - jeu.finT0 > 2) texte(g, SUITE ? 'Toucher pour jouer l’acte ' + (deux ? 3 : 2) : 'Merci d’avoir joué', L / 2, 222, '#ffd24a');
  } else {
    texte(g, 'THE TUCSON FILES', 112, 18, '#ffd24a', { k: 2 }); texte(g, 'L’OS SACRÉ', 112, 40, '#ff7a8a', { k: 2 });
    if (jeu.ecranTitre !== 'parties') { s(MENU.un, jeu.derniere >= 0 ? 'Reprendre' : 'Jouer', true); if (jeu.derniere >= 0) s(MENU.deux, 'Choisir une partie'); texte(g, SUITE ? 'Version de travail' : 'Acte 1', L / 2, 226, '#a88aa8'); } else {
      MENU.cartes.forEach((r, i) => {
        const p = jeu.parties[i], v = jeu.souris && dans(...jeu.souris, r), e = jeu.effacer === i; boite(g, r, v ? '#5a2438' : '#2b1a33', '#8a3a4a'); texte(g, 'Partie ' + (i + 1), r[0] + 12, r[1] + 9, '#ffd24a', { centre: false });
        texte(g, e ? 'Encore une fois sur la croix pour l’effacer' : p ? (p.f.finActe3 ? 'Jeu terminé' : p.f.acte3 ? 'Acte 3 : ' + (p.f.concertVu ? 'sur scène' : p.f.coupable ? 'dix mètres' : 'l’enquête') : p.f.finActe2 ? 'Acte 2 terminé' : p.f.acte2 ? 'Acte 2 : ' + ['une nuit à Tucson', '1 sur 3', '2 sur 3', '3 sur 3'][['os1', 'os2', 'os3'].filter(k => p.f[k]).length] : p.f.finActe1 ? 'Acte 1 terminé' : p.f.studio ? 'Au studio' : 'Gueule de bois') + ', ' + duree(p.temps) : 'Vide', r[0] + 12, r[1] + 24, e ? '#ff8a8a' : '#f7ead0', { centre: false });
        if (p) { const c = croix(i); boite(g, c, '#3a1822', '#a8404a'); texte(g, 'X', c[0] + 11, c[1] + 9, '#ff9a8a'); }
      });
      s(MENU.retour, 'Retour');
    }
  }
  const k = echelle; E.imageSmoothingEnabled = false; E.setTransform(1, 0, 0, 1, 0, 0); E.drawImage(cUI, 0, 0, L * k, H * k); if (jeu.noir > 0) { E.globalAlpha = Math.ceil(jeu.noir * 6) / 6; E.fillStyle = '#0b0a14'; E.fillRect(0, 0, L * k, H * k); E.globalAlpha = 1; }
}
