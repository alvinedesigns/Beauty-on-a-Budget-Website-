export type Product = {
  id: string;
  name: string;
  brand: string;
  category: 'Skincare' | 'Makeup' | 'Haircare' | 'Fragrances & Mists' | 'Body & Bath' | 'Gift Sets & Deals';
  price: number;
  originalPrice?: number;
  size: string;
  stock: boolean;
  description: string;
  benefits: string[];
  use: string;
  type: string;
  mockup: 'tube' | 'bottle' | 'jar' | 'mist' | 'palette';
  tone: string;
  featured?: boolean;
  newArrival?: boolean;
  bestSeller?: boolean;
};

const skincare = [
  ['CeraVe Foaming Facial Cleanser 236ml', 'CeraVe', 2450, '236ml', 'A gentle foaming cleanse for normal to oily skin.', 'bottle', 'sage', true],
  ['CeraVe Hydrating Cleanser 236ml', 'CeraVe', 2450, '236ml', 'A creamy, non-stripping cleanser for normal to dry skin.', 'bottle', 'cream', true],
  ['CeraVe Daily Moisturizing Lotion 236ml', 'CeraVe', 2350, '236ml', 'Lightweight daily hydration with essential ceramides.', 'bottle', 'ivory', false],
  ['Garnier Vitamin C Brightening Serum 30ml', 'Garnier', 1650, '30ml', 'A brightening serum for a fresh, even-looking glow.', 'bottle', 'citrus', true],
  ['Garnier Micellar Cleansing Water Pink Cap 400ml', 'Garnier', 1150, '400ml', 'No-rinse micellar water that lifts makeup and impurities.', 'bottle', 'pink', true],
  ['Garnier Even & Matte Vitamin C Booster Serum', 'Garnier', 1550, '30ml', 'Helps improve the look of dark marks and dullness.', 'bottle', 'orange', false],
  ['The Ordinary Niacinamide 10% + Zinc 1% 30ml', 'The Ordinary', 1850, '30ml', 'A lightweight serum for the look of texture and excess shine.', 'bottle', 'minimal', true],
  ['The Ordinary Hyaluronic Acid 2% + B5 30ml', 'The Ordinary', 1900, '30ml', 'Multi-depth hydration for a plumper, softer feel.', 'bottle', 'minimal', false],
  ['La Roche-Posay Anthelios Invisible Fluid SPF 50+', 'La Roche-Posay', 2950, '50ml', 'High protection with an invisible, lightweight finish.', 'tube', 'sand', true],
  ['Simple Kind to Skin Refreshing Facial Wash 150ml', 'Simple', 950, '150ml', 'A refreshing, soap-free wash for sensitive skin.', 'tube', 'mint', false],
] as const;

const makeup = [
  ['Maybelline Fit Me Matte + Poreless Foundation', 'Maybelline', 1550, '30ml', 'Natural-looking matte coverage that stays comfortable.', 'bottle', 'beige', true],
  ['Maybelline Instant Age Rewind Concealer', 'Maybelline', 1450, '6.8ml', 'Brightening coverage with a soft, blendable finish.', 'tube', 'rose', true],
  ['Maybelline Lash Sensational Sky High Mascara', 'Maybelline', 1450, 'Very Black', 'Buildable length and volume from root to tip.', 'tube', 'black', true],
  ['Maybelline SuperStay Matte Ink Liquid Lipstick', 'Maybelline', 1400, 'Various shades', 'Long-wearing liquid colour with a bold matte finish.', 'tube', 'berry', false],
  ["L'Oréal Infallible Matte Resistance Liquid Lipstick", "L'Oréal", 1350, 'Various shades', 'Comfortable high-impact colour with staying power.', 'tube', 'coral', false],
  ['LA Girl Pro Conceal HD Concealer', 'LA Girl', 650, '8g', 'Blendable medium-to-full coverage for a smooth finish.', 'tube', 'peach', true],
  ['Black Opal True Color Pore Perfecting Powder', 'Black Opal', 1850, 'Various shades', 'Soft-focus powder with shine control and buildable coverage.', 'palette', 'chocolate', false],
  ['Neutrogena Makeup Remover Cleansing Towelettes', 'Neutrogena', 1100, '25 wipes', 'Pre-moistened wipes that remove makeup without harsh rubbing.', 'tube', 'blue', false],
] as const;

const haircare = [
  ['SheaMoisture Jamaican Black Castor Oil Strengthen & Restore Masque', 'SheaMoisture', 2100, '384ml', 'Rich treatment for dry, damaged, and over-processed hair.', 'jar', 'amber', true],
  ['SheaMoisture Curl Enhancing Smoothie', 'SheaMoisture', 1950, '340g', 'Defines curls while adding softness and moisture.', 'jar', 'cocoa', true],
  ['Cantu Shea Butter Leave-In Conditioning Repair Cream', 'Cantu', 1350, '453g', 'Leave-in moisture and slip for textured hair.', 'jar', 'cream', true],
  ['Cantu Sulfate-Free Cleansing Cream Shampoo', 'Cantu', 1250, '400ml', 'A gentle cleanse that keeps curls feeling nourished.', 'bottle', 'orange', false],
  ['ORS Olive Oil Sheen Spray', 'ORS', 850, '250ml', 'Lightweight sheen and moisture for polished styles.', 'mist', 'olive', false],
  ['Eco Style Olive Oil Styling Gel 473ml', 'Eco Style', 900, '473ml', 'Firm, flake-free hold for sleek styles and edges.', 'jar', 'green', false],
] as const;

const bodyAndGifts = [
  ["Victoria's Secret Bare Vanilla Fragrance Mist 250ml", "Victoria's Secret", 2200, '250ml', 'Warm vanilla and soft amber in an easy everyday mist.', 'mist', 'vanilla', true],
  ["Victoria's Secret Velvet Petals Mist 250ml", "Victoria's Secret", 2200, '250ml', 'Soft florals and creamy almond with a luminous finish.', 'mist', 'blush', false],
  ['Bath & Body Works Into The Night Body Lotion', 'Bath & Body Works', 1950, '236ml', 'A rich, scented lotion for silky, perfumed skin.', 'bottle', 'plum', false],
  ['Nivea Radiant & Beauty Even Glow Body Lotion 400ml', 'Nivea', 850, '400ml', 'Daily moisture with a smooth, radiant-looking finish.', 'bottle', 'blue', true],
  ['Vaseline Intensive Care Cocoa Radiant Lotion 400ml', 'Vaseline', 750, '400ml', 'Comforting cocoa moisture for dry skin.', 'bottle', 'cocoa', false],
  ['Beauty On A Budget Glass-Skin Starter Bundle', 'Beauty On A Budget', 3800, '4-piece set', 'A considered starter set for a hydrated, luminous routine.', 'palette', 'pink', true],
] as const;

function createProduct(
  item: readonly [string, string, number, string, string, Product['mockup'], string, boolean],
  category: Product['category'],
  index: number,
): Product {
  const [name, brand, price, size, description, mockup, tone, featured] = item;
  const discount = name.includes('Vitamin C Brightening') ? 1950 : name.includes('Glass-Skin') ? 4500 : undefined;
  return {
    id: `${category.toLowerCase().replace(/[^a-z]+/g, '-')}-${index + 1}`,
    name,
    brand,
    category,
    price,
    originalPrice: discount,
    size,
    stock: true,
    description,
    benefits: ['Authentic retail product', 'Curated for everyday beauty routines', 'Carefully packed for delivery'],
    use: 'Use as directed on clean, dry skin or hair. Patch test new skincare products before full use.',
    type: category === 'Haircare' ? 'Textured and dry hair' : category === 'Makeup' ? 'All skin types' : 'All skin types',
    mockup,
    tone,
    featured,
    bestSeller: featured || index % 3 === 0,
    newArrival: index > 6,
  };
}

export const seedProducts: Product[] = [
  ...skincare.map((item, index) => createProduct(item, 'Skincare', index)),
  ...makeup.map((item, index) => createProduct(item, 'Makeup', index)),
  ...haircare.map((item, index) => createProduct(item, 'Haircare', index)),
  ...bodyAndGifts.slice(0, 2).map((item, index) => createProduct(item, 'Fragrances & Mists', index)),
  ...bodyAndGifts.slice(2, 5).map((item, index) => createProduct(item, 'Body & Bath', index)),
  ...bodyAndGifts.slice(5).map((item, index) => createProduct(item, 'Gift Sets & Deals', index)),
];

export const categories: Product['category'][] = [
  'Skincare',
  'Makeup',
  'Haircare',
  'Fragrances & Mists',
  'Body & Bath',
  'Gift Sets & Deals',
];

export const brands = Array.from(new Set(seedProducts.map((product) => product.brand))).sort();
