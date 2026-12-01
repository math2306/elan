// Base d'aliments. Quantités en poids d'achat (cru / sec / égoutté).
// g : groupe d'équivalence (permet le remplacement)
// c : rayon de la liste de courses
// u : unité ('g' | 'ml' | 'pc')
// eq : quantité correspondant à 1 portion du groupe (sert aux équivalences)
// k / p : kcal et protéines (g) approximatifs pour 100 g/ml, ou par pièce si u = 'pc'
// al : allergènes ; t : étiquettes de régime ; $ : coût relatif (1-3)
// m : mois de saison (légumes et fruits frais), absent = toute l'année
// cook : consigne de préparation

export const GROUPS = {
  proteine: 'Protéines',
  feculent: 'Féculents',
  legume: 'Légumes',
  fruit: 'Fruits',
  laitier: 'Produits laitiers / alternatives',
  mg: 'Matières grasses & oléagineux',
  autre: 'Assaisonnement',
};

export const SHOP_CATS = {
  fruits: '🍎 Fruits', legumes: '🥦 Légumes', viandes: '🍗 Viandes / poissons', oeufs: '🥚 Œufs',
  legumineuses: '🫘 Légumineuses', feculents: '🍚 Féculents', laitiers: '🥛 Produits laitiers / alternatives',
  epicerie: '🫙 Épicerie', autres: '🧺 Autres',
};

export const ALLERGENS = {
  gluten: 'Gluten', lactose: 'Lactose', oeuf: 'Œufs', poisson: 'Poisson', crustaces: 'Crustacés',
  arachide: 'Arachide', fruits_a_coque: 'Fruits à coque', soja: 'Soja',
};

export const DIETS = {
  omnivore: 'Je mange de tout', sans_porc: 'Sans porc', pescetarien: 'Pescétarien (poisson, pas de viande)',
  vegetarien: 'Végétarien', vegetalien: 'Végétalien (100 % végétal)',
};

const ALL = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

export const FOODS = {
  // ---------------- Protéines
  poulet: { n: 'Blanc de poulet', g: 'proteine', c: 'viandes', u: 'g', eq: 110, k: 120, p: 23, t: ['viande'], $: 2, cook: 'Coupe le poulet en morceaux et fais-le dorer 8-10 min à la poêle avec un filet d’huile, sel, poivre.' },
  dinde: { n: 'Escalope de dinde', g: 'proteine', c: 'viandes', u: 'g', eq: 110, k: 110, p: 24, t: ['viande'], $: 2, cook: 'Émince la dinde et saisis-la 6-8 min à feu vif.' },
  boeuf5: { n: 'Steak haché 5 %', g: 'proteine', c: 'viandes', u: 'g', eq: 100, k: 125, p: 21, t: ['viande'], $: 2, cook: 'Cuis le steak haché 2-4 min de chaque côté selon la cuisson souhaitée.' },
  porc: { n: 'Filet mignon de porc', g: 'proteine', c: 'viandes', u: 'g', eq: 110, k: 140, p: 22, t: ['viande', 'porc'], $: 2, cook: 'Coupe le filet en médaillons et fais-les cuire 5 min de chaque côté.' },
  jambon: { n: 'Jambon blanc (tranche)', g: 'proteine', c: 'viandes', u: 'pc', eq: 2, k: 45, p: 8, t: ['viande', 'porc'], $: 1, cook: 'Le jambon se mange tel quel.' },
  saumon: { n: 'Pavé de saumon', g: 'proteine', c: 'viandes', u: 'g', eq: 110, k: 200, p: 20, al: ['poisson'], t: ['poisson'], $: 3, cook: 'Cuis le saumon 4 min côté peau puis 2 min de l’autre côté, ou 15 min au four à 180 °C.' },
  cabillaud: { n: 'Cabillaud / colin', g: 'proteine', c: 'viandes', u: 'g', eq: 130, k: 80, p: 18, al: ['poisson'], t: ['poisson'], $: 2, cook: 'Cuis le poisson blanc 12-15 min au four à 180 °C avec citron et herbes (ou en papillote).' },
  thon: { n: 'Thon au naturel (égoutté)', g: 'proteine', c: 'epicerie', u: 'g', eq: 100, k: 110, p: 25, al: ['poisson'], t: ['poisson'], $: 1, cook: 'Égoutte le thon et émiette-le.' },
  sardines: { n: 'Sardines (boîte, égouttées)', g: 'proteine', c: 'epicerie', u: 'g', eq: 100, k: 190, p: 22, al: ['poisson'], t: ['poisson'], $: 1, cook: 'Égoutte les sardines.' },
  crevettes: { n: 'Crevettes décortiquées', g: 'proteine', c: 'viandes', u: 'g', eq: 130, k: 90, p: 20, al: ['crustaces'], t: ['crustace'], $: 3, cook: 'Saisis les crevettes 3-4 min à la poêle avec un peu d’ail.' },
  oeufs: { n: 'Œufs', g: 'proteine', c: 'oeufs', u: 'pc', eq: 2, k: 75, p: 6.5, al: ['oeuf'], t: ['oeuf'], $: 1, cook: 'Prépare les œufs : brouillés (3 min), en omelette (4 min) ou durs (10 min dans l’eau bouillante).' },
  tofu: { n: 'Tofu ferme', g: 'proteine', c: 'legumineuses', u: 'g', eq: 150, k: 120, p: 13, al: ['soja'], t: ['vegetal'], $: 2, cook: 'Coupe le tofu en dés et fais-le dorer 8 min avec un peu de sauce soja ou d’épices.' },
  lentilles: { n: 'Lentilles (sèches)', g: 'proteine', c: 'legumineuses', u: 'g', eq: 70, k: 330, p: 24, t: ['vegetal'], $: 1, cook: 'Rince les lentilles et cuis-les 20-25 min dans 3 fois leur volume d’eau (sel en fin de cuisson).' },
  pois_chiches: { n: 'Pois chiches (conserve, égouttés)', g: 'proteine', c: 'legumineuses', u: 'g', eq: 200, k: 120, p: 7, t: ['vegetal'], $: 1, cook: 'Rince les pois chiches ; fais-les rôtir 15 min au four avec épices ou réchauffe-les à la poêle.' },
  haricots_rouges: { n: 'Haricots rouges (conserve, égouttés)', g: 'proteine', c: 'legumineuses', u: 'g', eq: 200, k: 100, p: 7, t: ['vegetal'], $: 1, cook: 'Rince les haricots rouges et ajoute-les en fin de cuisson pour les réchauffer.' },

  // ---------------- Féculents (poids cru/sec)
  riz: { n: 'Riz (cru)', g: 'feculent', c: 'feculents', u: 'g', eq: 65, k: 350, p: 7, t: ['vegetal'], $: 1, cook: 'Cuis le riz 10-12 min dans un grand volume d’eau bouillante salée.' },
  riz_complet: { n: 'Riz complet (cru)', g: 'feculent', c: 'feculents', u: 'g', eq: 65, k: 350, p: 7.5, t: ['vegetal'], $: 1, cook: 'Cuis le riz complet 20-25 min dans l’eau bouillante salée.' },
  pates: { n: 'Pâtes (crues)', g: 'feculent', c: 'feculents', u: 'g', eq: 70, k: 355, p: 12, al: ['gluten'], t: ['vegetal'], $: 1, cook: 'Cuis les pâtes selon le paquet (8-11 min) dans l’eau bouillante salée.' },
  pates_completes: { n: 'Pâtes complètes (crues)', g: 'feculent', c: 'feculents', u: 'g', eq: 70, k: 345, p: 13, al: ['gluten'], t: ['vegetal'], $: 1, cook: 'Cuis les pâtes complètes 10-12 min dans l’eau bouillante salée.' },
  semoule: { n: 'Semoule (sèche)', g: 'feculent', c: 'feculents', u: 'g', eq: 65, k: 360, p: 12, al: ['gluten'], t: ['vegetal'], $: 1, cook: 'Verse le même volume d’eau bouillante sur la semoule, couvre 5 min puis égraine à la fourchette.' },
  quinoa: { n: 'Quinoa (cru)', g: 'feculent', c: 'feculents', u: 'g', eq: 65, k: 365, p: 14, t: ['vegetal'], $: 2, cook: 'Rince le quinoa et cuis-le 12-15 min dans 2 fois son volume d’eau.' },
  boulgour: { n: 'Boulgour (sec)', g: 'feculent', c: 'feculents', u: 'g', eq: 65, k: 340, p: 12, al: ['gluten'], t: ['vegetal'], $: 1, cook: 'Cuis le boulgour 10-12 min dans 2 fois son volume d’eau.' },
  pdt: { n: 'Pommes de terre', g: 'feculent', c: 'legumes', u: 'g', eq: 250, k: 80, p: 2, t: ['vegetal'], $: 1, cook: 'Cuis les pommes de terre 20 min à la vapeur, ou en quartiers 30 min au four à 200 °C avec un filet d’huile.' },
  patate_douce: { n: 'Patate douce', g: 'feculent', c: 'legumes', u: 'g', eq: 250, k: 86, p: 1.6, t: ['vegetal'], $: 2, cook: 'Coupe la patate douce en cubes et fais-la rôtir 25 min au four à 200 °C.' },
  pain_complet: { n: 'Pain complet', g: 'feculent', c: 'feculents', u: 'g', eq: 80, k: 250, p: 9, al: ['gluten'], t: ['vegetal'], $: 1, cook: 'Coupe le pain en tranches (grillées si tu préfères).' },
  avoine: { n: 'Flocons d’avoine', g: 'feculent', c: 'feculents', u: 'g', eq: 50, k: 370, p: 13, al: ['gluten'], t: ['vegetal'], $: 1, cook: 'Fais chauffer les flocons 3-4 min avec le liquide (porridge) ou laisse-les tremper la veille.' },
  muesli: { n: 'Muesli sans sucres ajoutés', g: 'feculent', c: 'feculents', u: 'g', eq: 50, k: 370, p: 10, al: ['gluten', 'fruits_a_coque'], t: ['vegetal'], $: 2, cook: 'Verse le muesli dans le bol.' },

  // ---------------- Légumes
  courgette: { n: 'Courgettes', g: 'legume', c: 'legumes', u: 'g', eq: 200, k: 18, p: 1.2, t: ['vegetal'], $: 1, m: [5, 6, 7, 8, 9, 10], cook: 'Coupe les courgettes en rondelles et poêle-les 8 min.' },
  tomate: { n: 'Tomates', g: 'legume', c: 'legumes', u: 'g', eq: 200, k: 18, p: 0.9, t: ['vegetal'], $: 1, m: [6, 7, 8, 9], cook: 'Coupe les tomates en dés, assaisonne d’huile d’olive et de basilic.' },
  brocoli: { n: 'Brocoli', g: 'legume', c: 'legumes', u: 'g', eq: 200, k: 30, p: 3, t: ['vegetal'], $: 1, m: [1, 2, 3, 6, 7, 8, 9, 10, 11, 12], cook: 'Cuis le brocoli en fleurettes 6-8 min à la vapeur.' },
  carotte: { n: 'Carottes', g: 'legume', c: 'legumes', u: 'g', eq: 200, k: 36, p: 0.8, t: ['vegetal'], $: 1, m: ALL, cook: 'Coupe les carottes en rondelles et cuis-les 15 min à la vapeur (ou râpe-les crues).' },
  haricots_verts: { n: 'Haricots verts (surgelés ou frais)', g: 'legume', c: 'legumes', u: 'g', eq: 200, k: 30, p: 2, t: ['vegetal'], $: 1, cook: 'Cuis les haricots verts 8-10 min à la vapeur ou dans l’eau bouillante.' },
  epinards: { n: 'Épinards (surgelés ou frais)', g: 'legume', c: 'legumes', u: 'g', eq: 200, k: 25, p: 3, t: ['vegetal'], $: 1, cook: 'Fais fondre les épinards 5 min à la poêle avec une pointe d’ail.' },
  poivron: { n: 'Poivrons', g: 'legume', c: 'legumes', u: 'g', eq: 200, k: 28, p: 1, t: ['vegetal'], $: 2, m: [6, 7, 8, 9, 10], cook: 'Émince les poivrons et fais-les revenir 8 min.' },
  champignons: { n: 'Champignons de Paris', g: 'legume', c: 'legumes', u: 'g', eq: 200, k: 22, p: 3, t: ['vegetal'], $: 1, cook: 'Émince les champignons et poêle-les 6-8 min jusqu’à ce qu’ils dorent.' },
  chou_fleur: { n: 'Chou-fleur', g: 'legume', c: 'legumes', u: 'g', eq: 200, k: 25, p: 2, t: ['vegetal'], $: 1, m: [1, 2, 3, 4, 9, 10, 11, 12], cook: 'Cuis le chou-fleur en fleurettes 10 min à la vapeur ou rôti 20 min au four.' },
  poireau: { n: 'Poireaux', g: 'legume', c: 'legumes', u: 'g', eq: 200, k: 30, p: 1.5, t: ['vegetal'], $: 1, m: [1, 2, 3, 4, 9, 10, 11, 12], cook: 'Émince les poireaux et fais-les fondre 10 min à feu doux.' },
  salade: { n: 'Salade verte', g: 'legume', c: 'legumes', u: 'g', eq: 100, k: 15, p: 1.3, t: ['vegetal'], $: 1, cook: 'Lave la salade et assaisonne-la au dernier moment.' },
  concombre: { n: 'Concombre', g: 'legume', c: 'legumes', u: 'g', eq: 200, k: 12, p: 0.6, t: ['vegetal'], $: 1, m: [5, 6, 7, 8, 9], cook: 'Coupe le concombre en dés.' },
  aubergine: { n: 'Aubergines', g: 'legume', c: 'legumes', u: 'g', eq: 200, k: 25, p: 1, t: ['vegetal'], $: 2, m: [6, 7, 8, 9], cook: 'Coupe les aubergines en cubes et rôtis-les 25 min au four.' },
  courge: { n: 'Courge / potiron', g: 'legume', c: 'legumes', u: 'g', eq: 200, k: 30, p: 1, t: ['vegetal'], $: 1, m: [9, 10, 11, 12, 1, 2], cook: 'Coupe la courge en cubes, rôtis-la 25 min au four ou cuis-la en soupe.' },
  chou: { n: 'Chou (vert, rouge ou de Bruxelles)', g: 'legume', c: 'legumes', u: 'g', eq: 200, k: 30, p: 2, t: ['vegetal'], $: 1, m: [10, 11, 12, 1, 2, 3], cook: 'Émince le chou et fais-le revenir 10 min (ou cuis-le à la vapeur).' },
  petits_pois: { n: 'Petits pois (surgelés)', g: 'legume', c: 'legumes', u: 'g', eq: 150, k: 80, p: 5, t: ['vegetal'], $: 1, cook: 'Cuis les petits pois 8 min dans l’eau bouillante.' },

  // ---------------- Fruits
  pomme: { n: 'Pomme', g: 'fruit', c: 'fruits', u: 'pc', eq: 1, k: 80, p: 0.4, t: ['vegetal'], $: 1, cook: '' },
  banane: { n: 'Banane', g: 'fruit', c: 'fruits', u: 'pc', eq: 1, k: 100, p: 1.2, t: ['vegetal'], $: 1, cook: '' },
  orange: { n: 'Orange', g: 'fruit', c: 'fruits', u: 'pc', eq: 1, k: 70, p: 1.2, t: ['vegetal'], $: 1, m: [11, 12, 1, 2, 3, 4], cook: '' },
  kiwi: { n: 'Kiwi', g: 'fruit', c: 'fruits', u: 'pc', eq: 2, k: 45, p: 0.8, t: ['vegetal'], $: 1, m: [11, 12, 1, 2, 3, 4], cook: '' },
  poire: { n: 'Poire', g: 'fruit', c: 'fruits', u: 'pc', eq: 1, k: 85, p: 0.5, t: ['vegetal'], $: 1, m: [8, 9, 10, 11, 12, 1, 2], cook: '' },
  clementine: { n: 'Clémentines', g: 'fruit', c: 'fruits', u: 'pc', eq: 2, k: 35, p: 0.6, t: ['vegetal'], $: 1, m: [11, 12, 1, 2], cook: '' },
  fruits_rouges: { n: 'Fruits rouges (surgelés)', g: 'fruit', c: 'fruits', u: 'g', eq: 125, k: 45, p: 1, t: ['vegetal'], $: 2, cook: '' },
  compote: { n: 'Compote sans sucres ajoutés (pot)', g: 'fruit', c: 'epicerie', u: 'pc', eq: 1, k: 60, p: 0.3, t: ['vegetal'], $: 1, cook: '' },
  peche: { n: 'Pêche / nectarine', g: 'fruit', c: 'fruits', u: 'pc', eq: 1, k: 55, p: 1, t: ['vegetal'], $: 2, m: [6, 7, 8, 9], cook: '' },

  // ---------------- Produits laitiers / alternatives
  yaourt: { n: 'Yaourt nature', g: 'laitier', c: 'laitiers', u: 'pc', eq: 1, k: 60, p: 5, al: ['lactose'], t: ['laitier'], $: 1, cook: '' },
  fromage_blanc: { n: 'Fromage blanc', g: 'laitier', c: 'laitiers', u: 'g', eq: 150, k: 75, p: 7.5, al: ['lactose'], t: ['laitier'], $: 1, cook: '' },
  skyr: { n: 'Skyr nature', g: 'laitier', c: 'laitiers', u: 'g', eq: 150, k: 60, p: 10, al: ['lactose'], t: ['laitier'], $: 2, cook: '' },
  lait: { n: 'Lait demi-écrémé', g: 'laitier', c: 'laitiers', u: 'ml', eq: 250, k: 46, p: 3.3, al: ['lactose'], t: ['laitier'], $: 1, cook: '' },
  fromage: { n: 'Fromage (emmental, comté…)', g: 'laitier', c: 'laitiers', u: 'g', eq: 30, k: 400, p: 27, al: ['lactose'], t: ['laitier'], $: 2, cook: '' },
  boisson_soja: { n: 'Boisson soja enrichie en calcium', g: 'laitier', c: 'laitiers', u: 'ml', eq: 250, k: 40, p: 3.3, al: ['soja'], t: ['vegetal'], $: 1, cook: '' },
  yaourt_soja: { n: 'Yaourt au soja nature', g: 'laitier', c: 'laitiers', u: 'pc', eq: 1, k: 55, p: 4.5, al: ['soja'], t: ['vegetal'], $: 1, cook: '' },
  lait_sans_lactose: { n: 'Lait sans lactose', g: 'laitier', c: 'laitiers', u: 'ml', eq: 250, k: 46, p: 3.3, t: ['laitier'], $: 1, cook: '' },

  // ---------------- Matières grasses & oléagineux
  huile_olive: { n: 'Huile d’olive', g: 'mg', c: 'epicerie', u: 'ml', eq: 10, k: 900, p: 0, t: ['vegetal'], $: 2, cook: '' },
  huile_colza: { n: 'Huile de colza', g: 'mg', c: 'epicerie', u: 'ml', eq: 10, k: 900, p: 0, t: ['vegetal'], $: 1, cook: '' },
  beurre: { n: 'Beurre', g: 'mg', c: 'laitiers', u: 'g', eq: 10, k: 740, p: 0.7, al: ['lactose'], t: ['laitier'], $: 1, cook: '' },
  amandes: { n: 'Amandes', g: 'mg', c: 'epicerie', u: 'g', eq: 20, k: 600, p: 21, al: ['fruits_a_coque'], t: ['vegetal'], $: 2, cook: '' },
  noix: { n: 'Cerneaux de noix', g: 'mg', c: 'epicerie', u: 'g', eq: 20, k: 680, p: 15, al: ['fruits_a_coque'], t: ['vegetal'], $: 2, cook: '' },
  beurre_cacahuete: { n: 'Beurre de cacahuète 100 %', g: 'mg', c: 'epicerie', u: 'g', eq: 15, k: 600, p: 25, al: ['arachide'], t: ['vegetal'], $: 2, cook: '' },
  graines: { n: 'Graines de courge / tournesol', g: 'mg', c: 'epicerie', u: 'g', eq: 20, k: 580, p: 25, t: ['vegetal'], $: 2, cook: '' },
  avocat: { n: 'Avocat (½)', g: 'mg', c: 'fruits', u: 'pc', eq: 1, k: 160, p: 2, t: ['vegetal'], $: 2, cook: '' },

  // ---------------- Assaisonnement (non remplaçable)
  coulis: { n: 'Coulis / sauce tomate nature', g: 'autre', c: 'epicerie', u: 'g', eq: 100, k: 35, p: 1.5, t: ['vegetal'], $: 1, cook: '' },
  oignon: { n: 'Oignon', g: 'autre', c: 'legumes', u: 'pc', eq: 0.5, k: 40, p: 1, t: ['vegetal'], $: 1, cook: '' },
  citron: { n: 'Citron', g: 'autre', c: 'fruits', u: 'pc', eq: 0.5, k: 10, p: 0, t: ['vegetal'], $: 1, cook: '' },
  epices: { n: 'Épices / herbes (curry, cumin, paprika, herbes de Provence…)', g: 'autre', c: 'epicerie', u: 'pc', eq: 0, k: 0, p: 0, t: ['vegetal'], $: 1, cook: '' },
};

// ------------------------------------------------------------------ Repas
// items : [idAliment, nombre de portions du groupe]
export const MEALS = [
  // Petits-déjeuners
  { id: 'pdj_porridge', type: 'pdj', name: 'Porridge banane & amandes', time: 5, $: 1,
    items: [['avoine', 1], ['lait', 1], ['banane', 1], ['amandes', 1]],
    steps: ['Fais chauffer les flocons d’avoine avec le lait 3-4 min en remuant.', 'Ajoute la banane en rondelles et les amandes concassées.'] },
  { id: 'pdj_oeufs', type: 'pdj', name: 'Œufs brouillés, pain complet & fruit', time: 8, $: 1,
    items: [['oeufs', 1], ['pain_complet', 0.75], ['pomme', 1]],
    steps: ['Bats les œufs et fais-les cuire 3 min à feu doux en remuant.', 'Sers avec le pain complet grillé et le fruit.'] },
  { id: 'pdj_skyr', type: 'pdj', name: 'Bol skyr, muesli & fruits rouges', time: 3, $: 2,
    items: [['skyr', 1], ['muesli', 0.8], ['fruits_rouges', 1], ['noix', 0.5]],
    steps: ['Verse le skyr dans un bol.', 'Ajoute le muesli, les fruits rouges et les noix.'] },
  { id: 'pdj_tartines', type: 'pdj', name: 'Tartines beurre de cacahuète & banane', time: 3, $: 1,
    items: [['pain_complet', 0.75], ['beurre_cacahuete', 1], ['banane', 1], ['yaourt', 1]],
    steps: ['Tartine le pain complet de beurre de cacahuète.', 'Ajoute la banane en rondelles. Yaourt à côté.'] },
  { id: 'pdj_fb', type: 'pdj', name: 'Fromage blanc, flocons & kiwi', time: 3, $: 1,
    items: [['fromage_blanc', 1], ['avoine', 0.8], ['kiwi', 1], ['graines', 0.5]],
    steps: ['Mélange le fromage blanc et les flocons.', 'Ajoute le kiwi coupé et les graines.'] },
  { id: 'pdj_sale', type: 'pdj', name: 'Petit-déj salé : pain, fromage & fruit', time: 3, $: 1,
    items: [['pain_complet', 0.75], ['fromage', 1], ['orange', 1], ['lait', 0.8]],
    steps: ['Pain complet avec le fromage.', 'Un fruit et une boisson lactée (chaude ou froide).'] },

  // Plats (déjeuner / dîner)
  { id: 'p_poulet_riz', type: 'plat', name: 'Poulet citronné, riz & courgettes', time: 20, $: 2,
    items: [['poulet', 1], ['riz', 1], ['courgette', 1], ['huile_olive', 1], ['citron', 1]], tip: 'Arrose de jus de citron au moment de servir.' },
  { id: 'p_saumon_pdt', type: 'plat', name: 'Saumon, pommes de terre & haricots verts', time: 25, $: 3,
    items: [['saumon', 1], ['pdt', 1], ['haricots_verts', 1], ['huile_olive', 0.5]], tip: 'Un trait de citron et de l’aneth relèvent le poisson.' },
  { id: 'p_dahl', type: 'plat', name: 'Dahl de lentilles, riz & épinards', time: 30, $: 1,
    items: [['lentilles', 1], ['riz', 0.8], ['epinards', 1], ['coulis', 1], ['oignon', 1], ['huile_colza', 1], ['epices', 1]], tip: 'Ajoute curry ou curcuma et cumin aux lentilles avec le coulis de tomate. Se garde 3 jours au frigo.' },
  { id: 'p_bolo', type: 'plat', name: 'Pâtes complètes bolognaise maison', time: 25, $: 1,
    items: [['boeuf5', 1], ['pates_completes', 1], ['carotte', 0.75], ['coulis', 1.5], ['oignon', 1], ['huile_olive', 0.5]], tip: 'Fais mijoter la viande avec l’oignon, les carottes râpées et le coulis 10 min.' },
  { id: 'p_omelette', type: 'plat', name: 'Omelette, pommes de terre & salade', time: 20, $: 1,
    items: [['oeufs', 1.5], ['pdt', 0.8], ['salade', 1], ['huile_colza', 1], ['epices', 1]], tip: 'Ajoute des herbes dans l’omelette.' },
  { id: 'p_chili', type: 'plat', name: 'Chili de haricots rouges', time: 25, $: 1,
    items: [['haricots_rouges', 1], ['riz', 1], ['poivron', 0.75], ['coulis', 1.5], ['oignon', 1], ['huile_olive', 0.5], ['epices', 1]], tip: 'Épices : cumin, paprika, un peu de piment. Encore meilleur réchauffé.' },
  { id: 'p_wok_dinde', type: 'plat', name: 'Wok de dinde, brocoli & riz complet', time: 25, $: 2,
    items: [['dinde', 1], ['riz_complet', 1], ['brocoli', 1], ['huile_colza', 1], ['epices', 1]], tip: 'Un trait de sauce soja ou de gingembre en fin de cuisson.' },
  { id: 'p_cabillaud', type: 'plat', name: 'Cabillaud, semoule & carottes', time: 20, $: 2,
    items: [['cabillaud', 1], ['semoule', 1], ['carotte', 1], ['huile_olive', 1], ['citron', 1]], tip: 'Cumin ou persil sur les carottes.' },
  { id: 'p_salade_thon', type: 'plat', name: 'Salade de pâtes au thon', time: 15, $: 1,
    items: [['thon', 1], ['pates', 1], ['tomate', 0.75], ['concombre', 0.5], ['huile_olive', 1]], tip: 'Se prépare la veille et se transporte facilement.' },
  { id: 'p_tofu', type: 'plat', name: 'Tofu sauté, quinoa & brocoli', time: 20, $: 2,
    items: [['tofu', 1], ['quinoa', 1], ['brocoli', 1], ['huile_colza', 1]], tip: 'Sauce soja et graines de sésame en finition.' },
  { id: 'p_bowl_pc', type: 'plat', name: 'Bowl pois chiches & patate douce', time: 30, $: 1,
    items: [['pois_chiches', 1], ['patate_douce', 1], ['epinards', 0.75], ['huile_olive', 1], ['epices', 1]], tip: 'Rôtis pois chiches et patate douce ensemble sur la même plaque.' },
  { id: 'p_steak', type: 'plat', name: 'Steak haché, potatoes maison & haricots verts', time: 35, $: 2,
    items: [['boeuf5', 1], ['pdt', 1], ['haricots_verts', 1], ['huile_olive', 1]], tip: 'Potatoes : quartiers de pommes de terre + paprika au four.' },
  { id: 'p_porc', type: 'plat', name: 'Filet mignon, pommes de terre & champignons', time: 30, $: 2,
    items: [['porc', 1], ['pdt', 1], ['champignons', 1], ['huile_olive', 1]], tip: 'Persil et ail sur les champignons.' },
  { id: 'p_crevettes', type: 'plat', name: 'Riz sauté aux crevettes & poivrons', time: 20, $: 3,
    items: [['crevettes', 1], ['riz', 1], ['poivron', 0.75], ['petits_pois', 0.5], ['huile_colza', 1]], tip: 'Le riz de la veille est idéal pour le riz sauté.' },
  { id: 'p_sardines', type: 'plat', name: 'Assiette sardines, pain complet & crudités', time: 10, $: 1,
    items: [['sardines', 1], ['pain_complet', 1], ['carotte', 0.5], ['salade', 1], ['huile_colza', 0.5]], tip: 'Repas express sans cuisson.' },
  { id: 'p_soupe', type: 'plat', name: 'Soupe de légumes maison, œufs & pain', time: 30, $: 1,
    items: [['oeufs', 1], ['pain_complet', 0.75], ['poireau', 0.75], ['carotte', 0.75], ['pdt', 0.3], ['huile_olive', 0.5]], tip: 'Fais une grande quantité de soupe : elle se congèle très bien.' },
  { id: 'p_curry', type: 'plat', name: 'Curry de poulet & chou-fleur', time: 30, $: 2,
    items: [['poulet', 1], ['riz', 1], ['chou_fleur', 1], ['coulis', 1], ['oignon', 1], ['huile_colza', 1], ['epices', 1]], tip: 'Curry en poudre + coulis de tomate, mijote 10 min.' },
  { id: 'p_courge', type: 'plat', name: 'Gratin de courge, lentilles & fromage', time: 40, $: 1,
    items: [['lentilles', 1], ['courge', 1], ['pdt', 0.5], ['fromage', 0.7], ['huile_olive', 0.5]], tip: 'Mélange lentilles cuites et courge rôtie, parsème de fromage, 10 min au four.' },
  { id: 'p_dinde_boulgour', type: 'plat', name: 'Dinde, boulgour & ratatouille', time: 30, $: 2,
    items: [['dinde', 1], ['boulgour', 1], ['aubergine', 0.5], ['courgette', 0.5], ['coulis', 0.5], ['huile_olive', 1]], tip: 'Ratatouille express : légumes en dés + coulis + herbes de Provence.' },

  // Collations
  { id: 'c_fruit_amandes', type: 'colla', name: 'Fruit & poignée d’amandes', time: 1, $: 1, items: [['pomme', 1], ['amandes', 0.75]] },
  { id: 'c_skyr', type: 'colla', name: 'Skyr & fruit', time: 1, $: 2, items: [['skyr', 0.8], ['clementine', 1]] },
  { id: 'c_pain_fromage', type: 'colla', name: 'Pain complet & fromage', time: 2, $: 1, items: [['pain_complet', 0.5], ['fromage', 0.7]] },
  { id: 'c_banane_cacahuete', type: 'colla', name: 'Banane & beurre de cacahuète', time: 1, $: 1, items: [['banane', 1], ['beurre_cacahuete', 0.7]] },
  { id: 'c_compote_noix', type: 'colla', name: 'Compote & noix', time: 1, $: 1, items: [['compote', 1], ['noix', 0.75]] },
  { id: 'c_yaourt', type: 'colla', name: 'Yaourt & fruit', time: 1, $: 1, items: [['yaourt', 1], ['poire', 1]] },
];
