const categoryNames = [
  ['Fresh Milk', 'fresh-milk'],
  ['Curd and Yogurt', 'curd-yogurt'],
  ['Paneer', 'paneer'],
  ['Butter', 'butter'],
  ['Cheese', 'cheese'],
  ['Ghee', 'ghee'],
  ['Cream', 'cream'],
  ['Buttermilk', 'buttermilk'],
  ['Eggs', 'eggs'],
  ['Bread and Bakery', 'bread-bakery'],
  ['Frozen Dairy Products', 'frozen-dairy'],
  ['Fermented Dairy Products', 'fermented-dairy'],
  ['Dairy-Based Sweets', 'dairy-sweets']
];

const categories = categoryNames.map(([name, slug], index) => ({
  _id: `category-${slug}`,
  name,
  slug,
  description: `Fresh, quality ${name.toLowerCase()} from trusted dairy farms`,
  isActive: true,
  order: index
}));

const productData = [
  ['Farm Fresh Full Cream Milk', 'farm-fresh-full-cream-milk', 'fresh-milk', 85, '1 L', 'photo-1550583724-b2692b85b150'],
  ['Creamy Natural Curd', 'creamy-natural-curd', 'curd-yogurt', 70, '500 g', 'photo-1768204037852-d7c969973750'],
  ['Fresh Malai Paneer', 'fresh-malai-paneer', 'paneer', 180, '500 g', 'photo-1631452180519-c014fe946bc7'],
  ['Cultured Table Butter', 'cultured-table-butter', 'butter', 240, '500 g', 'photo-1589985270826-4b7bb135bc9d'],
  ['Mozzarella Cheese', 'mozzarella-cheese', 'cheese', 220, '500 g', 'photo-1486297678162-eb2a19b0a32d'],
  ['A2 Pure Cow Ghee', 'a2-pure-cow-ghee', 'ghee', 620, '500 g', 'photo-1563636619-e9143da7973b'],
  ['Fresh Dairy Cream', 'fresh-dairy-cream', 'cream', 160, '500 g', 'photo-1616150680074-939964026ef8'],
  ['Masala Buttermilk', 'masala-buttermilk', 'buttermilk', 45, '500 ml', 'photo-1599854099235-3f1cd4a1ac86'],
  ['Farm Fresh Eggs', 'farm-fresh-eggs', 'eggs', 120, '6 pcs', 'photo-1564874997636-1a84b271c2c0'],
  ['Whole Wheat Bread', 'whole-wheat-bread', 'bread-bakery', 55, '400 g', 'photo-1598373182308-3270495d2f58'],
  ['Ice Cream', 'ice-cream', 'frozen-dairy', 260, '500 ml', 'photo-1600796151015-fade25ec92b1'],
  ['Greek Yoghurt', 'greek-yoghurt', 'fermented-dairy', 140, '500 g', 'photo-1572490122747-3968b75cc699']
];

const products = productData.map(([name, slug, categorySlug, price, unit, imageId], index) => {
  const category = categories.find(item => item.slug === categorySlug);
  return {
    _id: `product-${slug}`,
    name,
    slug,
    category,
    categoryId: category._id,
    description: `Premium ${name.toLowerCase()} made fresh in hygienic, quality-controlled facilities.`,
    price,
    originalPrice: price + Math.ceil(price * 0.18),
    unit,
    stock: 40 + index * 3,
    images: [`https://images.unsplash.com/${imageId}?auto=format&fit=crop&w=900&q=85`],
    ingredients: ['Fresh dairy milk', 'Cultures'],
    nutrition: { protein: '8g', calcium: '240mg', fat: '4g' },
    storageInstructions: 'Keep refrigerated at 2-8°C. Consume before the expiry date.',
    rating: 4.7,
    reviewCount: 24 + index * 5,
    featured: true,
    bestSeller: index < 4,
    isActive: true,
    createdAt: new Date(Date.now() - index * 86400000).toISOString()
  };
});

module.exports = { categories, products };
