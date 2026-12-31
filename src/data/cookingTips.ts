export type CookingTipCategory =
  | 'Seasoning'
  | 'Technique'
  | 'Baking'
  | 'Prep'
  | 'Storage'
  | 'Swaps';

export interface CookingTip {
  id: string;
  category: CookingTipCategory;
  title: string;
  tip: string;
  keywords: string[];
}

export const COOKING_TIPS: CookingTip[] = [
  // Seasoning (6)
  {
    id: 'tip-acid',
    category: 'Seasoning',
    title: 'Brighten flat dishes with acid',
    tip: 'If a soup, sauce, or bowl feels muted even after salting, finish with a delicate squeeze of lemon juice or a splash of vinegar right before serving.',
    keywords: ['soup', 'sauce', 'lemon', 'vinegar', 'tomato', 'bowl', 'chickpea'],
  },
  {
    id: 'tip-salt-layers',
    category: 'Seasoning',
    title: 'Season in gentle layers',
    tip: 'A light pinch of salt at each stage — aromatics, protein, and sauce — creates far more harmony than salting everything at the finish.',
    keywords: ['salt', 'chicken', 'salmon', 'soup', 'onion', 'sauce'],
  },
  {
    id: 'tip-bloom-spices',
    category: 'Seasoning',
    title: 'Bloom spices in warm oil',
    tip: 'Toasting ground spices like paprika, cumin, or chili flakes in warm oil for 30 seconds awakens aromas that boiling liquid never unlocks.',
    keywords: ['paprika', 'cumin', 'chili', 'spice', 'oil', 'seasoning', 'chickpea'],
  },
  {
    id: 'tip-pasta-water',
    category: 'Seasoning',
    title: 'Reserve starchy cooking water',
    tip: 'Ladle out a splash of water before draining noodles or pasta. Its starch emulsifies oil and seasonings into a glossy, clingy glaze.',
    keywords: ['noodle', 'pasta', 'sauce', 'chili', 'garlic'],
  },
  {
    id: 'tip-garlic-timing',
    category: 'Seasoning',
    title: 'Add garlic after onions soften',
    tip: 'Minced garlic scorches quickly and turns bitter. Give onions a head start, then fold in garlic over medium-low just until fragrant.',
    keywords: ['garlic', 'onion', 'skillet', 'sauté', 'saute'],
  },
  {
    id: 'tip-honey-balance',
    category: 'Seasoning',
    title: 'Tame sharp acidity with sweetness',
    tip: 'A pinch of sugar or a touch of honey rounds out overly sharp tomato sauces and balances bright lemon vinaigrettes effortlessly.',
    keywords: ['tomato', 'sauce', 'soup', 'lemon', 'honey', 'vinegar'],
  },

  // Technique (6)
  {
    id: 'tip-parmesan-heat',
    category: 'Technique',
    title: 'Swirl cheese off high heat',
    tip: 'Remove the skillet from high heat before folding in grated parmesan so the cream sauce stays velvety instead of turning grainy.',
    keywords: ['parmesan', 'cheese', 'cream', 'sauce', 'feta'],
  },
  {
    id: 'tip-dont-crowd',
    category: 'Technique',
    title: 'Give your pan breathing room',
    tip: 'Crowding a skillet or sheet pan traps steam and softens crisp edges. Leave a gentle border of space around chicken thighs or potatoes.',
    keywords: ['chicken', 'potato', 'roast', 'sear', 'sheet'],
  },
  {
    id: 'tip-preheat-dry',
    category: 'Technique',
    title: 'Warm the pan before oil',
    tip: 'Allow a dry pan to warm gently before adding olive oil. Ingredients release cleanly and develop a much finer golden crust.',
    keywords: ['oil', 'skillet', 'sear', 'chicken', 'salmon'],
  },
  {
    id: 'tip-rest-meat',
    category: 'Technique',
    title: 'Let roasted poultry rest',
    tip: 'Resting cooked chicken for 3 to 5 minutes before slicing keeps every bite tender by allowing juices to settle back inside.',
    keywords: ['chicken', 'rest', 'roast', 'sear'],
  },
  {
    id: 'tip-steam-rice',
    category: 'Technique',
    title: 'Leave simmering grains covered',
    tip: 'Resist lifting the lid while rice or quinoa steams. Escaping vapor disrupts hydration and leaves the bottom layer dry.',
    keywords: ['rice', 'quinoa', 'simmer', 'steam'],
  },
  {
    id: 'tip-wilt-last',
    category: 'Technique',
    title: 'Fold tender greens in last',
    tip: 'Baby spinach and fresh basil need only 30 to 90 seconds of gentle residual heat to stay jewel-green, sweet, and silky.',
    keywords: ['spinach', 'basil', 'herb', 'noodle', 'soup'],
  },

  // Baking (6)
  {
    id: 'tip-spoon-flour',
    category: 'Baking',
    title: 'Fluff, spoon, and level flour',
    tip: 'Dipping a cup straight into the bag compacts up to 25% extra flour. Spoon it in lightly and level off — or weigh at 120 g per cup.',
    keywords: ['flour', 'cookie', 'baking', 'bake', 'sugar'],
  },
  {
    id: 'tip-brown-butter-pan',
    category: 'Baking',
    title: 'Use a light pan for brown butter',
    tip: 'A pale stainless pan lets you watch the milk solids shift from pale foam to nutty amber so you pull it off heat at the exact moment.',
    keywords: ['butter', 'cookie', 'baking', 'brown butter'],
  },
  {
    id: 'tip-room-temp-eggs',
    category: 'Baking',
    title: 'Warm cold eggs in five minutes',
    tip: 'Place chilled eggs in a small bowl of warm tap water for 5 minutes so they emulsify smoothly into butter and sugar.',
    keywords: ['egg', 'cookie', 'baking', 'butter'],
  },
  {
    id: 'tip-pull-cookies-early',
    category: 'Baking',
    title: 'Pull cookies slightly soft',
    tip: 'Residual pan heat finishes baking cookies for another 5 minutes. Take them out when edges are golden and centers look just tender.',
    keywords: ['cookie', 'chocolate', 'bake', 'baking'],
  },
  {
    id: 'tip-chill-dough',
    category: 'Baking',
    title: 'Rest cookie dough briefly',
    tip: 'Even a 20-minute chill hydrates flour and firms butter, yielding thicker, chewier cookies with delicate caramelized edges.',
    keywords: ['cookie', 'dough', 'chill', 'baking', 'butter'],
  },
  {
    id: 'tip-parchment-life',
    category: 'Baking',
    title: 'Crumple parchment to lay flat',
    tip: 'If parchment curls off the sheet, crumple it loosely into a ball, smooth it out, and it will rest neatly flat in every corner.',
    keywords: ['bake', 'roast', 'sheet', 'parchment', 'salmon', 'cookie'],
  },

  // Prep (6)
  {
    id: 'tip-dry-protein',
    category: 'Prep',
    title: 'Pat proteins completely dry',
    tip: 'Surface moisture steams rather than sears. Blot chicken or salmon gently with linen-weight paper towels right before seasoning.',
    keywords: ['chicken', 'salmon', 'sear', 'crispy', 'roast'],
  },
  {
    id: 'tip-damp-towel',
    category: 'Prep',
    title: 'Anchor your cutting board',
    tip: 'Tuck a lightly damp kitchen cloth beneath your board so it stays calm and steady under the knife while prepping.',
    keywords: ['chop', 'slice', 'dice', 'onion', 'garlic', 'cucumber'],
  },
  {
    id: 'tip-rinse-rice',
    category: 'Prep',
    title: 'Rinse rice and quinoa thoroughly',
    tip: 'Swirl grains in cool water until nearly clear to rinse away excess starch and keep every grain distinct and fluffy.',
    keywords: ['rice', 'quinoa', 'grain', 'bowl'],
  },
  {
    id: 'tip-peel-eggs',
    category: 'Prep',
    title: 'Peel soft eggs under cool water',
    tip: 'After boiling jammy eggs, rest them in cold water for 2 minutes and peel beneath a gentle trickle so shells slip free intact.',
    keywords: ['egg', 'boil', 'noodle', 'jammy'],
  },
  {
    id: 'tip-crush-garlic',
    category: 'Prep',
    title: 'Press garlic to peel neatly',
    tip: 'Lay the flat of your chef knife over a clove and press lightly with your palm — the papery skin loosens immediately.',
    keywords: ['garlic', 'clove', 'mince', 'peel'],
  },
  {
    id: 'tip-dry-chickpeas',
    category: 'Prep',
    title: 'Dry chickpeas before roasting',
    tip: 'Roll drained chickpeas softly inside a clean towel before tossing with oil so they roast crisp and golden all the way through.',
    keywords: ['chickpea', 'roast', 'crispy', 'bowl'],
  },

  // Storage (6)
  {
    id: 'tip-herb-bouquet',
    category: 'Storage',
    title: 'Keep fresh herbs like stems',
    tip: 'Trim the ends of parsley or basil and stand them in a small glass with an inch of water — basil on the counter, parsley chilled.',
    keywords: ['basil', 'parsley', 'rosemary', 'herb'],
  },
  {
    id: 'tip-avocado-lemon',
    category: 'Storage',
    title: 'Brush cut avocado with lemon',
    tip: 'A whisper of lemon juice and snugly pressed wrap keeps sliced avocado bright and fresh until the next day.',
    keywords: ['avocado', 'lemon', 'bowl'],
  },
  {
    id: 'tip-freeze-soup',
    category: 'Storage',
    title: 'Freeze soups before cream',
    tip: 'Creamy tomato soup freezes most gracefully without dairy. Reheat gently and swirl in fresh cream just before serving.',
    keywords: ['soup', 'cream', 'tomato'],
  },
  {
    id: 'tip-scallion-regrow',
    category: 'Storage',
    title: 'Refresh scallions in water',
    tip: 'Set trimmed scallion roots upright in a slender jar of cool water on a sunlit sill and fresh shoots return in a few days.',
    keywords: ['scallion', 'onion', 'bowl', 'noodle'],
  },
  {
    id: 'tip-cookie-bread',
    category: 'Storage',
    title: 'Keep baked cookies supple',
    tip: 'Slip half a slice of plain bread into your cookie tin. Cookies quietly borrow its soft moisture and stay bakery-tender.',
    keywords: ['cookie', 'bread', 'baking'],
  },
  {
    id: 'tip-brown-sugar-soft',
    category: 'Storage',
    title: 'Soften firm brown sugar',
    tip: 'Cover clumped brown sugar with a barely damp towel and warm briefly for 20 seconds to restore its loose, velvety texture.',
    keywords: ['brown sugar', 'sugar', 'baking', 'cookie'],
  },

  // Swaps (6)
  {
    id: 'tip-buttermilk-sub',
    category: 'Swaps',
    title: 'Make quick cultured milk',
    tip: 'Stir 1 tbsp lemon juice or white vinegar into 1 cup milk and let stand 5 minutes for an effortless homemade buttermilk.',
    keywords: ['milk', 'lemon', 'vinegar', 'baking'],
  },
  {
    id: 'tip-cream-sub',
    category: 'Swaps',
    title: 'No heavy cream on hand?',
    tip: 'Whisk 3/4 cup whole milk with 1/4 cup melted unsalted butter for a rich stand-in inside velvety sauces and soups.',
    keywords: ['cream', 'milk', 'butter', 'sauce', 'soup'],
  },
  {
    id: 'tip-miso-umami',
    category: 'Swaps',
    title: 'Quick savory glaze swap',
    tip: 'Out of miso? Blend 1 tbsp soy sauce with 1 tsp tahini or smooth peanut butter for comparable round umami depth.',
    keywords: ['miso', 'soy sauce', 'salmon', 'bowl'],
  },
  {
    id: 'tip-fresh-herb-ratio',
    category: 'Swaps',
    title: 'Dried to fresh herb ratio',
    tip: 'Dried herbs carry concentrated oils: substitute 1 tsp dried for every 1 tbsp finely chopped fresh herbs.',
    keywords: ['rosemary', 'basil', 'parsley', 'seasoning', 'herb'],
  },
  {
    id: 'tip-shallot-sub',
    category: 'Swaps',
    title: 'Replacing a missing shallot',
    tip: 'Combine 2 tbsp finely minced yellow or red onion with a whisper of garlic for the same sweet-savory balance.',
    keywords: ['onion', 'garlic', 'shallot'],
  },
  {
    id: 'tip-brown-sugar-sub',
    category: 'Swaps',
    title: 'Instant golden brown sugar',
    tip: 'Rub 1 tbsp honey or maple syrup into 1 cup granulated sugar for delicate caramel notes in cookies and glazes.',
    keywords: ['brown sugar', 'sugar', 'honey', 'baking', 'cookie'],
  },
];

/**
 * Fisher-Yates shuffle returning a new array.
 */
export function shuffleTips<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Builds a non-repeating shuffled deck.
 * When inside a recipe or Cook Mode, matching tips are shuffled first,
 * followed by the shuffled remaining library.
 * Passing `avoidFirstId` prevents repeating the last seen tip after a reshuffle.
 */
export function buildShuffledTipQueue(
  contextText = '',
  avoidFirstId?: string
): CookingTip[] {
  const lower = contextText.toLowerCase().trim();
  let queue: CookingTip[];

  if (!lower) {
    queue = shuffleTips(COOKING_TIPS);
  } else {
    const matching: CookingTip[] = [];
    const general: CookingTip[] = [];
    for (const tip of COOKING_TIPS) {
      const hit = tip.keywords.some((kw) => lower.includes(kw.toLowerCase()));
      if (hit) {
        matching.push(tip);
      } else {
        general.push(tip);
      }
    }
    queue = [...shuffleTips(matching), ...shuffleTips(general)];
  }

  if (avoidFirstId && queue.length > 1 && queue[0].id === avoidFirstId) {
    const swapIdx = 1 + Math.floor(Math.random() * (queue.length - 1));
    [queue[0], queue[swapIdx]] = [queue[swapIdx], queue[0]];
  }

  return queue;
}
