// Bibliothèque d'exercices et programmes (musculation + natation).
// type : 'charge' (kg + reps), 'pdc' (poids du corps, reps), 'temps' (secondes), 'cardio' (minutes)

export const EXERCISES = {
  presse_cuisses: { name: 'Presse à cuisses', muscles: 'Cuisses, fessiers', type: 'charge', inc: 5, home: 'squat_gobelet',
    cues: ['Dos et bassin plaqués contre le dossier', 'Pieds largeur d’épaules, genoux dans l’axe des pieds', 'Descends jusqu’à environ 90° sans décoller le bassin', 'Pousse avec les talons, sans verrouiller les genoux en haut'] },
  squat_gobelet: { name: 'Squat gobelet (haltère)', muscles: 'Cuisses, fessiers, gainage', type: 'charge', inc: 2, home: 'squat_gobelet',
    cues: ['Haltère tenu contre la poitrine, coudes vers le bas', 'Descends comme pour t’asseoir, poitrine fière', 'Genoux vers l’extérieur, talons au sol', 'Remonte en soufflant'] },
  squat_barre: { name: 'Squat à la barre', muscles: 'Cuisses, fessiers, gainage', type: 'charge', inc: 2.5, home: 'squat_gobelet',
    cues: ['Barre sur le haut du dos, pas sur la nuque', 'Gaine le ventre avant de descendre', 'Descends contrôlé, genoux dans l’axe', 'Commence léger : la technique d’abord'] },
  souleve_roumain: { name: 'Soulevé de terre roumain (haltères)', muscles: 'Ischios, fessiers, dos', type: 'charge', inc: 2, home: 'souleve_roumain',
    cues: ['Genoux légèrement fléchis et fixes', 'Pousse les fesses en arrière, dos bien droit', 'Haltères qui frôlent les cuisses', 'Arrête-toi quand tu sens l’étirement derrière les cuisses'] },
  hip_thrust: { name: 'Pont fessier / hip thrust', muscles: 'Fessiers', type: 'charge', inc: 5, home: 'hip_thrust',
    cues: ['Haut du dos sur un banc (ou au sol à la maison)', 'Pousse avec les talons, serre les fessiers en haut', 'Menton rentré, côtes basses', 'Pause d’une seconde en haut'] },
  fentes: { name: 'Fentes arrière', muscles: 'Cuisses, fessiers, équilibre', type: 'charge', inc: 2, home: 'fentes', perSide: true,
    cues: ['Grand pas en arrière, buste droit', 'Le genou arrière descend vers le sol sans le toucher', 'Pousse sur le talon avant pour revenir', 'Sans charge au début, tiens un support si besoin'] },
  leg_curl: { name: 'Leg curl (machine)', muscles: 'Ischios', type: 'charge', inc: 5, home: 'souleve_roumain',
    cues: ['Rouleau juste au-dessus des chevilles', 'Fléchis en contrôlant, sans décoller le bassin', 'Redescends lentement (2-3 s)'] },
  dev_couche_machine: { name: 'Développé couché à la machine', muscles: 'Pectoraux, épaules, triceps', type: 'charge', inc: 5, home: 'pompes_inclinees',
    cues: ['Poignées à hauteur de poitrine', 'Omoplates serrées contre le dossier', 'Pousse en soufflant, sans verrouiller les coudes'] },
  dev_couche_halteres: { name: 'Développé couché haltères', muscles: 'Pectoraux, épaules, triceps', type: 'charge', inc: 2, home: 'pompes',
    cues: ['Pieds au sol, omoplates serrées', 'Coudes à environ 45° du corps', 'Descends jusqu’à la hauteur de la poitrine, contrôle'] },
  dev_couche_barre: { name: 'Développé couché barre', muscles: 'Pectoraux, épaules, triceps', type: 'charge', inc: 2.5, home: 'pompes',
    cues: ['Toujours avec un partenaire ou des sécurités', 'Barre qui touche le bas des pectoraux', 'Fesses et omoplates en contact avec le banc'] },
  pompes_inclinees: { name: 'Pompes inclinées (mains sur un banc/table)', muscles: 'Pectoraux, triceps, gainage', type: 'pdc', home: 'pompes_inclinees',
    cues: ['Corps gainé, aligné de la tête aux talons', 'Plus le support est haut, plus c’est facile', 'Poitrine vers le support, coudes à 45°'] },
  pompes: { name: 'Pompes', muscles: 'Pectoraux, triceps, gainage', type: 'pdc', home: 'pompes',
    cues: ['Version sur les genoux possible', 'Corps gainé, fesses alignées', 'Descends la poitrine près du sol'] },
  tirage_vertical: { name: 'Tirage vertical (poulie haute)', muscles: 'Dos, biceps', type: 'charge', inc: 5, home: 'tirage_elastique',
    cues: ['Prise un peu plus large que les épaules', 'Tire la barre vers le haut de la poitrine', 'Abaisse les épaules avant de plier les coudes', 'Remonte lentement'] },
  tirage_elastique: { name: 'Tirage avec élastique', muscles: 'Dos, biceps', type: 'pdc', home: 'tirage_elastique',
    cues: ['Élastique fixé en hauteur (porte)', 'Tire vers la poitrine en serrant les omoplates', 'Contrôle le retour'] },
  tirage_horizontal: { name: 'Rowing assis (poulie)', muscles: 'Dos, arrière d’épaules', type: 'charge', inc: 5, home: 'rowing_haltere',
    cues: ['Buste droit, léger appui des pieds', 'Tire la poignée vers le nombril', 'Serre les omoplates 1 s, puis relâche lentement'] },
  rowing_haltere: { name: 'Rowing haltère un bras', muscles: 'Dos, biceps', type: 'charge', inc: 2, home: 'rowing_haltere', perSide: true,
    cues: ['Main et genou en appui sur un banc', 'Dos plat, regard vers le sol', 'Tire le coude vers la hanche'] },
  tractions_assistees: { name: 'Tractions assistées', muscles: 'Dos, biceps', type: 'charge', inc: 5, home: 'tirage_elastique',
    cues: ['Machine assistée ou élastique : la charge indiquée = l’assistance', 'Moins d’assistance = progrès', 'Monte le menton au-dessus de la barre, redescends contrôlé'] },
  dev_militaire_halteres: { name: 'Développé épaules haltères (assis)', muscles: 'Épaules, triceps', type: 'charge', inc: 2, home: 'dev_militaire_halteres',
    cues: ['Dos calé contre le dossier', 'Haltères à hauteur d’oreilles au départ', 'Pousse vers le haut sans cambrer'] },
  elevations_laterales: { name: 'Élévations latérales', muscles: 'Épaules', type: 'charge', inc: 1, home: 'elevations_laterales',
    cues: ['Charges légères', 'Monte les bras sur les côtés jusqu’aux épaules', 'Coudes légèrement fléchis, sans élan'] },
  face_pull: { name: 'Face pull (poulie)', muscles: 'Arrière d’épaules, posture', type: 'charge', inc: 2.5, home: 'tirage_elastique',
    cues: ['Corde à hauteur du visage', 'Tire vers le front en écartant les mains', 'Excellent pour la posture'] },
  curl_halteres: { name: 'Curl biceps haltères', muscles: 'Biceps', type: 'charge', inc: 1, home: 'curl_halteres',
    cues: ['Coudes collés au corps', 'Monte sans balancer le buste', 'Redescends lentement'] },
  triceps_poulie: { name: 'Extension triceps (poulie)', muscles: 'Triceps', type: 'charge', inc: 2.5, home: 'dips_banc',
    cues: ['Coudes fixes près du corps', 'Pousse vers le bas jusqu’à bras tendus', 'Remonte contrôlé'] },
  dips_banc: { name: 'Dips sur banc/chaise', muscles: 'Triceps', type: 'pdc', home: 'dips_banc',
    cues: ['Mains sur le bord, jambes fléchies (plus facile)', 'Descends jusqu’à 90° aux coudes', 'Épaules basses, loin des oreilles'] },
  gainage: { name: 'Gainage planche', muscles: 'Abdominaux, gainage', type: 'temps', home: 'gainage',
    cues: ['Sur les avant-bras (ou genoux au sol pour débuter)', 'Corps aligné, fesses ni hautes ni basses', 'Respire normalement'] },
  gainage_lateral: { name: 'Gainage latéral', muscles: 'Obliques', type: 'temps', home: 'gainage_lateral', perSide: true,
    cues: ['Coude sous l’épaule', 'Hanches hautes, corps aligné', 'Genoux au sol pour la version facile'] },
  dead_bug: { name: 'Dead bug', muscles: 'Abdominaux profonds', type: 'pdc', home: 'dead_bug', perSide: true,
    cues: ['Sur le dos, bas du dos plaqué au sol', 'Allonge bras et jambe opposés lentement', 'Expire en allongeant'] },
  pallof: { name: 'Pallof press', muscles: 'Gainage anti-rotation', type: 'charge', inc: 2.5, home: 'dead_bug', perSide: true,
    cues: ['De profil par rapport à la poulie', 'Pousse les mains devant toi sans tourner le buste', 'Tiens 2 s bras tendus'] },
  mollets: { name: 'Mollets debout', muscles: 'Mollets', type: 'pdc', home: 'mollets',
    cues: ['Sur une marche, talons dans le vide', 'Monte sur la pointe des pieds, pause 1 s', 'Descends lentement'] },
  marche_inclinee: { name: 'Marche inclinée / vélo (cardio doux)', muscles: 'Cardio', type: 'cardio', home: 'marche_rapide',
    cues: ['Intensité où tu peux encore parler', 'Termine la séance en douceur'] },
  marche_rapide: { name: 'Marche rapide', muscles: 'Cardio', type: 'cardio', home: 'marche_rapide',
    cues: ['Rythme soutenu mais conversation possible'] },
};

const e = (id, sets, min, max, rest) => ({ id, sets, min, max, rest });

export const LEVELS = { debutant: 'Débutant', intermediaire: 'Intermédiaire', avance: 'Avancé' };

export const MUSCU = {
  debutant: [
    { id: 'A', name: 'Corps complet A', difficulty: 1, ex: [
      e('presse_cuisses', 3, 10, 12, 90), e('dev_couche_machine', 3, 10, 12, 90), e('tirage_vertical', 3, 10, 12, 90),
      e('hip_thrust', 2, 12, 15, 75), e('gainage', 3, 20, 30, 45), e('marche_inclinee', 1, 8, 10, 0)] },
    { id: 'B', name: 'Corps complet B', difficulty: 1, ex: [
      e('squat_gobelet', 3, 8, 12, 90), e('tirage_horizontal', 3, 10, 12, 90), e('dev_militaire_halteres', 2, 10, 12, 90),
      e('souleve_roumain', 2, 10, 12, 90), e('dead_bug', 3, 6, 10, 45), e('mollets', 2, 12, 15, 60)] },
    { id: 'C', name: 'Corps complet C', difficulty: 1, ex: [
      e('fentes', 2, 8, 10, 90), e('pompes_inclinees', 3, 6, 12, 90), e('rowing_haltere', 3, 10, 12, 75),
      e('elevations_laterales', 2, 12, 15, 60), e('gainage_lateral', 2, 15, 30, 45), e('marche_inclinee', 1, 8, 10, 0)] },
  ],
  intermediaire: [
    { id: 'A', name: 'Force — bas du corps & poussée', difficulty: 2, ex: [
      e('squat_barre', 4, 8, 10, 120), e('dev_couche_halteres', 4, 8, 12, 105), e('tirage_vertical', 3, 8, 12, 90),
      e('souleve_roumain', 3, 8, 10, 105), e('face_pull', 3, 12, 15, 60), e('gainage', 3, 30, 45, 45)] },
    { id: 'B', name: 'Dos & épaules', difficulty: 2, ex: [
      e('presse_cuisses', 3, 10, 12, 105), e('tractions_assistees', 4, 6, 10, 105), e('dev_militaire_halteres', 3, 8, 12, 90),
      e('hip_thrust', 3, 10, 12, 90), e('curl_halteres', 3, 10, 12, 60), e('triceps_poulie', 3, 10, 12, 60), e('pallof', 2, 10, 12, 45)] },
    { id: 'C', name: 'Corps complet volume', difficulty: 2, ex: [
      e('fentes', 3, 10, 12, 90), e('dev_couche_barre', 3, 8, 10, 120), e('rowing_haltere', 4, 8, 12, 75),
      e('elevations_laterales', 3, 12, 15, 60), e('leg_curl', 3, 10, 12, 75), e('dead_bug', 3, 8, 10, 45)] },
  ],
  avance: [
    { id: 'A', name: 'Haut du corps', difficulty: 3, ex: [
      e('dev_couche_barre', 4, 6, 8, 150), e('tractions_assistees', 4, 6, 10, 120), e('dev_militaire_halteres', 3, 8, 10, 105),
      e('rowing_haltere', 3, 8, 10, 90), e('elevations_laterales', 3, 12, 15, 60), e('curl_halteres', 3, 10, 12, 60), e('triceps_poulie', 3, 10, 12, 60)] },
    { id: 'B', name: 'Bas du corps', difficulty: 3, ex: [
      e('squat_barre', 4, 6, 8, 150), e('souleve_roumain', 4, 8, 10, 120), e('fentes', 3, 10, 12, 90),
      e('leg_curl', 3, 10, 12, 75), e('mollets', 4, 12, 15, 60), e('gainage', 3, 45, 60, 45)] },
    { id: 'C', name: 'Corps complet', difficulty: 3, ex: [
      e('presse_cuisses', 3, 10, 12, 105), e('dev_couche_halteres', 3, 8, 10, 105), e('tirage_horizontal', 3, 8, 12, 90),
      e('hip_thrust', 4, 8, 10, 105), e('face_pull', 3, 12, 15, 60), e('pallof', 3, 10, 12, 45)] },
  ],
};

export const WARMUP_MUSCU = [
  '5 à 8 min de vélo, rameur ou marche rapide (intensité douce)',
  'Mobilité : 10 rotations d’épaules, 10 cercles de hanches, 10 squats sans charge',
  '1 série légère (≈ 50 % de la charge) du premier exercice',
];
export const COOLDOWN_MUSCU = 'Retour au calme : 3-5 min de marche lente + étirements doux (cuisses, pectoraux, dos), sans forcer.';

// ------------------------------------------------------------- Natation
// bloc : { t: titre, items: [{ n: répétitions, d: distance (m), what, rest: s }] }
const b = (t, ...items) => ({ t, items });
const s = (n, d, what, rest = 0) => ({ n, d, what, rest });

export const SWIM = {
  debutant: [
    { id: 'N1', name: 'Découverte & souffle', min: 30, blocks: [
      b('Échauffement', s(4, 25, 'nage au choix, très lent', 30)),
      b('Éducatifs', s(4, 25, 'battements de jambes avec planche', 40)),
      b('Corps de séance', s(6, 25, 'crawl ou brasse, régulier', 45)),
      b('Retour au calme', s(1, 100, 'dos ou brasse lente', 0))] },
    { id: 'N2', name: 'Régularité', min: 35, blocks: [
      b('Échauffement', s(2, 50, 'nage au choix, souple', 30)),
      b('Éducatifs', s(4, 25, 'crawl « rattrapé » (une main attend l’autre)', 40)),
      b('Corps de séance', s(4, 50, 'crawl ou brasse, allure confortable', 45)),
      b('Retour au calme', s(2, 50, 'dos crawlé ou brasse lente', 20))] },
    { id: 'N3', name: 'Endurance douce', min: 35, blocks: [
      b('Échauffement', s(1, 100, 'nage au choix, souple', 0)),
      b('Éducatifs', s(4, 25, 'respiration tous les 3 temps', 40)),
      b('Corps de séance', s(3, 100, 'nage continue lente', 60)),
      b('Retour au calme', s(1, 100, 'dos ou brasse lente', 0))] },
    { id: 'N4', name: 'Rythme', min: 40, blocks: [
      b('Échauffement', s(2, 100, 'nage au choix', 30)),
      b('Éducatifs', s(4, 25, 'battements sur le dos, bras le long du corps', 30)),
      b('Corps de séance', s(8, 50, 'alterne 1 rapide (mais contrôlé) / 1 lent', 40)),
      b('Retour au calme', s(1, 100, 'souple', 0))] },
  ],
  intermediaire: [
    { id: 'N1', name: 'Technique crawl', min: 45, blocks: [
      b('Échauffement', s(1, 200, 'crawl/dos alterné', 0), s(4, 50, 'battements avec planche', 20)),
      b('Éducatifs', s(4, 50, 'rattrapé + respiration bilatérale', 20)),
      b('Corps de séance', s(8, 50, 'crawl allure moyenne', 20)),
      b('Retour au calme', s(1, 200, 'souple au choix', 0))] },
    { id: 'N2', name: 'Endurance', min: 45, blocks: [
      b('Échauffement', s(1, 300, 'progressif', 0)),
      b('Corps de séance', s(4, 200, 'crawl régulier', 30), s(4, 50, 'pull-buoy', 20)),
      b('Retour au calme', s(1, 100, 'dos', 0))] },
    { id: 'N3', name: 'Fractionné', min: 45, blocks: [
      b('Échauffement', s(1, 200, 'souple', 0), s(4, 25, 'accélérations progressives', 20)),
      b('Corps de séance', s(10, 50, 'allure soutenue', 30), s(4, 50, 'brasse ou dos récupération', 15)),
      b('Retour au calme', s(1, 200, 'souple', 0))] },
    { id: 'N4', name: 'Pyramide', min: 50, blocks: [
      b('Échauffement', s(1, 300, 'progressif', 0)),
      b('Corps de séance', s(1, 50, 'pyramide 50', 15), s(1, 100, 'pyramide 100', 20), s(1, 150, 'pyramide 150', 25), s(1, 200, 'pyramide 200', 30), s(1, 150, 'pyramide 150', 25), s(1, 100, 'pyramide 100', 20), s(1, 50, 'pyramide 50', 0)),
      b('Retour au calme', s(1, 200, 'souple', 0))] },
  ],
  avance: [
    { id: 'N1', name: 'Seuil', min: 60, blocks: [
      b('Échauffement', s(1, 400, 'nages variées', 0), s(4, 50, 'éducatifs au choix', 15)),
      b('Corps de séance', s(10, 100, 'crawl allure seuil', 20)),
      b('Retour au calme', s(1, 300, 'souple', 0))] },
    { id: 'N2', name: 'Longue distance', min: 60, blocks: [
      b('Échauffement', s(1, 400, 'progressif', 0)),
      b('Corps de séance', s(3, 400, 'crawl régulier', 45), s(4, 100, 'pull-buoy', 20)),
      b('Retour au calme', s(1, 200, 'dos', 0))] },
    { id: 'N3', name: 'Vitesse', min: 60, blocks: [
      b('Échauffement', s(1, 400, 'souple', 0), s(6, 50, 'accélérations', 20)),
      b('Corps de séance', s(16, 50, 'rapide', 30), s(4, 100, 'récupération active', 20)),
      b('Retour au calme', s(1, 300, 'souple', 0))] },
    { id: 'N4', name: 'Pyramide 4 nages', min: 60, blocks: [
      b('Échauffement', s(1, 400, 'progressif', 0)),
      b('Corps de séance', s(1, 100, 'pyramide', 15), s(1, 200, 'pyramide', 20), s(1, 300, 'pyramide', 30), s(1, 400, 'pyramide', 40), s(1, 300, 'pyramide', 30), s(1, 200, 'pyramide', 20), s(1, 100, 'pyramide', 0)),
      b('Retour au calme', s(1, 200, 'souple', 0))] },
  ],
};

export function swimDistance(session) {
  return session.blocks.reduce((t, bl) => t + bl.items.reduce((a, it) => a + it.n * it.d, 0), 0);
}

export const DAY_TYPES = {
  muscu: { label: 'Musculation', icon: '🏋️' },
  natation: { label: 'Natation', icon: '🏊' },
  actif: { label: 'Activité légère', icon: '🚶' },
  repos: { label: 'Récupération', icon: '😌' },
};
export const DAYS = ['lun', 'mar', 'mer', 'jeu', 'ven', 'sam', 'dim'];
export const DAY_NAMES = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
export const DEFAULT_SCHEDULE = { lun: 'muscu', mar: 'natation', mer: 'actif', jeu: 'muscu', ven: 'repos', sam: 'natation', dim: 'muscu' };

export const RECOVERY_TIPS = [
  'Marche 20 à 30 min à allure tranquille',
  'Étirements doux ou mobilité 10 min',
  'Vise 7 à 9 h de sommeil',
  'Bois régulièrement dans la journée',
];
