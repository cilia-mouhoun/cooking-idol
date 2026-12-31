export type CookingTipCategory =
  | 'Flavor Hack'
  | 'Prep Trick'
  | 'Baking'
  | 'Heat Control'
  | 'Food Storage'
  | 'Substitution';

export interface CookingTip {
  id: string;
  category: CookingTipCategory;
  title: string;
  tip: string;
  keywords: string[];
}

export const COOKING_TIPS: CookingTip[] = [
  // Flavor Hacks (6)
  {
    id: 'tip-acid',
    category: 'Flavor Hack',
    title: 'Wake up dull flavors with acid',
    tip: 'If a soup, sauce, or bowl tastes flat even after salting, add a squeeze of lemon juice or a splash of vinegar right before serving.',
    keywords: ['soup', 'sauce', 'lemon', 'vinegar', 'tomato', 'bowl', 'chickpea'],
  },
  {
    id: 'tip-salt-layers',
    category: 'Flavor Hack',
    title: 'Season in gentle layers',
    tip: 'A pinch of salt at each stage (aromatics, protein, sauce) tastes far deeper and more balanced than dumping salt in at the end.',
    keywords: ['salt', 'chicken', 'salmon', 'soup', 'onion', 'sauce'],
  },
  {
    id: 'tip-bloom-spices',
    category: 'Flavor Hack',
    title: 'Bloom spices in warm oil',
    tip: 'Toasting ground spices like paprika, cumin, or chili flakes in warm oil for 30 seconds unlocks aromas boiling water never reaches.',
    keywords: ['paprika', 'cumin', 'chili', 'spice', 'oil', 'seasoning', 'chickpea'],
  },
  {
    id: 'tip-pasta-water',
    category: 'Flavor Hack',
    title: 'Save starchy noodle water',
    tip: 'Scoop out a splash of cooking water before draining noodles or pasta — its starch emulsifies oil and sauce into a glossy restaurant glaze.',
    keywords: ['noodle', 'pasta', 'sauce', 'chili', 'garlic'],
  },
  {
    id: 'tip-garlic-timing',
    category: 'Flavor Hack',
    title: 'Add garlic after onions soften',
    tip: 'Minced garlic burns in 45 seconds and turns bitter. Let onions soften first, then add garlic on medium-low just until fragrant.',
    keywords: ['garlic', 'onion', 'skillet', 'sauté', 'saute'],
  },
  {
    id: 'tip-parmesan-heat',
    category: 'Flavor Hack',
    title: 'Melt cheese off high heat',
    tip: 'Take your skillet off direct high heat before swirling in parmesan or cream cheese so the sauce turns silky instead of grainy or split.',
    keywords: ['parmesan', 'cheese', 'cream', 'sauce', 'feta'],
  },

  // Prep Tricks (6)
  {
    id: 'tip-dry-protein',
    category: 'Prep Trick',
    title: 'Pat proteins bone-dry',
    tip: 'Moisture is the enemy of browning. Blot chicken or salmon with a paper towel before seasoning so it sears golden instead of steaming.',
    keywords: ['chicken', 'salmon', 'sear', 'crispy', 'roast'],
  },
  {
    id: 'tip-damp-towel',
    category: 'Prep Trick',
    title: 'Anchor your cutting board',
    tip: 'Slip a damp paper towel or kitchen cloth underneath your cutting board so it never slides while you slice quickly.',
    keywords: ['chop', 'slice', 'dice', 'onion', 'garlic', 'cucumber'],
  },
  {
    id: 'tip-rinse-rice',
    category: 'Prep Trick',
    title: 'Rinse rice & quinoa well',
    tip: 'Swirl rice or quinoa in cool water until nearly clear — it removes excess starch (or bitter saponin on quinoa) for fluffy separate grains.',
    keywords: ['rice', 'quinoa', 'grain', 'bowl'],
  },
  {
    id: 'tip-peel-eggs',
    category: 'Prep Trick',
    title: 'Peel soft eggs under cool water',
    tip: 'After boiling jammy eggs, plunge them into cold water for 2 minutes and crack gently under a trickle of water so shells slip right off.',
    keywords: ['egg', 'boil', 'noodle', 'jammy'],
  },
  {
    id: 'tip-crush-garlic',
    category: 'Prep Trick',
    title: 'Smash garlic to peel instantly',
    tip: 'Press the flat side of your chef knife firmly over a garlic clove with the heel of your hand — the papery skin pops straight off.',
    keywords: ['garlic', 'clove', 'mince', 'peel'],
  },
  {
    id: 'tip-dry-chickpeas',
    category: 'Prep Trick',
    title: 'Crispier roasted chickpeas',
    tip: 'Roll drained chickpeas gently inside a clean towel to remove loose skins and moisture before tossing with oil for ultra-crunchy results.',
    keywords: ['chickpea', 'roast', 'crispy', 'bowl'],
  },

  // Baking (6)
  {
    id: 'tip-spoon-flour',
    category: 'Baking',
    title: 'Spoon & level your flour',
    tip: 'Scooping directly from the bag packs up to 25% extra flour, making cookies cakey. Fluff, spoon into the cup, and level — or weigh at 120g/cup!',
    keywords: ['flour', 'cookie', 'baking', 'bake', 'sugar'],
  },
  {
    id: 'tip-brown-butter-pan',
    category: 'Baking',
    title: 'Use a light pan for brown butter',
    tip: 'Browning butter in a light-colored stainless pan lets you watch the milk solids turn golden amber instead of accidentally scorching.',
    keywords: ['butter', 'cookie', 'baking', 'brown butter'],
  },
  {
    id: 'tip-room-temp-eggs',
    category: 'Baking',
    title: 'Warm eggs in 5 minutes',
    tip: 'Forgot to set out eggs? Submerge them in a bowl of warm (not hot) tap water for 5 minutes so they whip smoothly into cookie dough.',
    keywords: ['egg', 'cookie', 'baking', 'butter'],
  },
  {
    id: 'tip-pull-cookies-early',
    category: 'Baking',
    title: 'Pull cookies slightly soft',
    tip: 'Carryover heat bakes cookies for another 5 minutes on the hot tray. Take them out when edges are golden and centers look slightly underdone.',
    keywords: ['cookie', 'chocolate', 'bake', 'baking'],
  },
  {
    id: 'tip-chill-dough',
    category: 'Baking',
    title: 'Chill dough for richer flavor',
    tip: 'Even a 20-minute chill hydrates the flour and firms the butter so cookies bake thick, chewy, and deeply caramelized.',
    keywords: ['cookie', 'dough', 'chill', 'baking', 'butter'],
  },
  {
    id: 'tip-parchment-life',
    category: 'Baking',
    title: 'Crumple parchment to lay flat',
    tip: 'Curly parchment paper? Scrunch it into a ball, smooth it back out, and it hugs the baking sheet neatly — zero rolling back up!',
    keywords: ['bake', 'roast', 'sheet', 'parchment', 'salmon', 'cookie'],
  },

  // Heat Control (6)
  {
    id: 'tip-dont-crowd',
    category: 'Heat Control',
    title: 'Give your pan breathing room',
    tip: 'Overcrowding a skillet or sheet pan traps steam and turns crisp edges soggy. Leave a finger of space between pieces of chicken or potatoes.',
    keywords: ['chicken', 'potato', 'roast', 'sear', 'sheet'],
  },
  {
    id: 'tip-preheat-dry',
    category: 'Heat Control',
    title: 'Preheat pan before adding oil',
    tip: 'Wait until a dry skillet is gently warm before pouring in olive oil — food releases cleaner and sticks way less.',
    keywords: ['oil', 'skillet', 'sear', 'chicken', 'salmon'],
  },
  {
    id: 'tip-rest-meat',
    category: 'Heat Control',
    title: 'Let cooked meat rest briefly',
    tip: 'Resting chicken thighs or breasts for 3–5 minutes lets juices redistribute inside every bite instead of running out on the cutting board.',
    keywords: ['chicken', 'rest', 'roast', 'sear'],
  },
  {
    id: 'tip-steam-rice',
    category: 'Heat Control',
    title: 'No peeking at simmering grains',
    tip: 'Keep the lid snug on rice and quinoa while simmering and resting — escaping steam throws off the moisture ratio and dries out the bottom.',
    keywords: ['rice', 'quinoa', 'simmer', 'steam'],
  },
  {
    id: 'tip-broil-watch',
    category: 'Heat Control',
    title: 'Never walk away from honey glaze',
    tip: 'Honey and miso caramelize fast! Keep an eye on glazed salmon during the final 2 minutes so it hits glossy perfection without charring.',
    keywords: ['honey', 'miso', 'salmon', 'sugar', 'glaze'],
  },
  {
    id: 'tip-wilt-last',
    category: 'Heat Control',
    title: 'Toss delicate greens in last',
    tip: 'Baby spinach and fresh basil need only 30–90 seconds of residual heat to stay jewel-green, sweet, and silky.',
    keywords: ['spinach', 'basil', 'herb', 'noodle', 'soup'],
  },

  // Food Storage (6)
  {
    id: 'tip-herb-bouquet',
    category: 'Food Storage',
    title: 'Store herbs like flowers',
    tip: 'Trim the stems of fresh parsley or basil and stand them in a jar with an inch of water (basil on the counter, parsley in the fridge).',
    keywords: ['basil', 'parsley', 'rosemary', 'herb'],
  },
  {
    id: 'tip-avocado-lemon',
    category: 'Food Storage',
    title: 'Keep cut avocado vibrant green',
    tip: 'Brush exposed avocado with a thin kiss of lemon or lime juice and press wrap snugly against the surface to slow browning.',
    keywords: ['avocado', 'lemon', 'bowl'],
  },
  {
    id: 'tip-freeze-soup',
    category: 'Food Storage',
    title: 'Freeze soup before adding cream',
    tip: 'Creamy tomato soup freezes best as a dairy-free base. Reheat gently and swirl in fresh heavy cream right before serving.',
    keywords: ['soup', 'cream', 'tomato'],
  },
  {
    id: 'tip-scallion-regrow',
    category: 'Food Storage',
    title: 'Regrow scallions in a cup',
    tip: 'Stand the white root ends of scallions in a small glass of fresh water on a sunny sill — they sprout crisp new greens in days!',
    keywords: ['scallion', 'onion', 'bowl', 'noodle'],
  },
  {
    id: 'tip-cookie-bread',
    category: 'Food Storage',
    title: 'Keep cookies soft all week',
    tip: 'Tuck half a slice of sandwich bread inside your cookie tin — the cookies stay chewy and bakery-soft by borrowing its gentle moisture.',
    keywords: ['cookie', 'bread', 'baking'],
  },
  {
    id: 'tip-brown-sugar-soft',
    category: 'Food Storage',
    title: 'Revive rock-hard brown sugar',
    tip: 'Microwave clumpy brown sugar in a bowl covered with a damp paper towel for 20 seconds — instant fluffy scoopability!',
    keywords: ['brown sugar', 'sugar', 'baking', 'cookie'],
  },

  // Substitutions (6)
  {
    id: 'tip-buttermilk-sub',
    category: 'Substitution',
    title: 'Instant DIY buttermilk',
    tip: 'Mix 1 cup milk with 1 tbsp lemon juice or white vinegar, let rest 5 minutes, and you have tangy buttermilk ready to bake.',
    keywords: ['milk', 'lemon', 'vinegar', 'baking'],
  },
  {
    id: 'tip-egg-binder',
    category: 'Substitution',
    title: 'Out of heavy cream?',
    tip: 'Whisk 3/4 cup whole milk with 1/4 cup melted unsalted butter to stand in for 1 cup heavy cream in creamy sauces or soups.',
    keywords: ['cream', 'milk', 'butter', 'sauce', 'soup'],
  },
  {
    id: 'tip-miso-umami',
    category: 'Substitution',
    title: 'Quick umami boost',
    tip: 'No miso paste? Blend 1 tbsp soy sauce with 1 tsp peanut butter or tahini for a similar savory depth in bowls and glazes.',
    keywords: ['miso', 'soy sauce', 'salmon', 'bowl'],
  },
  {
    id: 'tip-fresh-herb-ratio',
    category: 'Substitution',
    title: 'Dried ↔ fresh herb rule',
    tip: 'Dried herbs are concentrated: use 1 tsp dried for every 1 tbsp fresh chopped herbs (a clean 1:3 ratio).',
    keywords: ['rosemary', 'basil', 'parsley', 'seasoning', 'herb'],
  },
  {
    id: 'tip-shallot-sub',
    category: 'Substitution',
    title: 'No shallot on hand?',
    tip: 'Swap 1 shallot with 2 tbsp finely diced yellow or red onion plus a tiny pinch of minced garlic.',
    keywords: ['onion', 'garlic', 'shallot'],
  },
  {
    id: 'tip-brown-sugar-sub',
    category: 'Substitution',
    title: 'DIY brown sugar in 10 seconds',
    tip: 'No brown sugar? Stir 1 tbsp honey or maple syrup into 1 cup granulated sugar for rich caramel notes in cookies or sauces.',
    keywords: ['brown sugar', 'sugar', 'honey', 'baking', 'cookie'],
  },
];

/**
 * Returns tips sorted so tips matching active recipe keywords come first,
 * followed by the rest of the curated library.
 */
export function getPrioritizedTips(contextText = ''): CookingTip[] {
  const lower = contextText.toLowerCase().trim();
  if (!lower) return COOKING_TIPS;

  const scored = COOKING_TIPS.map((tip, index) => {
    const score = tip.keywords.reduce(
      (acc, kw) => (lower.includes(kw.toLowerCase()) ? acc + 1 : acc),
      0
    );
    return { tip, score, index };
  });

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.index - b.index;
  });

  return scored.map((item) => item.tip);
}
