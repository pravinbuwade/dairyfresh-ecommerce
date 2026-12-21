require('dotenv').config({ path: __dirname + '/../.env' });
const connectDB = require('../config/database');
const Category = require('../models/Category');
const Product = require('../models/Product');
const User = require('../models/User');
const Coupon = require('../models/Coupon');

const categoryData = [
  ['Fresh Milk', 'fresh-milk'], ['Curd and Yogurt', 'curd-yogurt'], ['Paneer', 'paneer'],
  ['Butter', 'butter'], ['Cheese', 'cheese'], ['Ghee', 'ghee'], ['Cream', 'cream'], ['Buttermilk', 'buttermilk'],
  ['Eggs', 'eggs'], ['Bread and Bakery', 'bread-bakery'],
  ['Frozen Dairy Products', 'frozen-dairy'], ['Fermented Dairy Products', 'fermented-dairy'],
  ['Dairy-Based Sweets', 'dairy-sweets']
];

const productImageBySlug = {
  'farm-fresh-full-cream-milk': 'photo-1550583724-b2692b85b150',
  'toned-cow-milk': 'photo-1557759171-258278b1578b',
  'a2-gir-cow-milk': 'photo-1558113583-d75f23fcb8a9',
  'lactose-free-milk': 'photo-1647786028279-58e5a9669f6d',
  'coconut-milk': 'photo-1793804020551-c3ae82aa7f0c',
  'creamy-natural-curd': 'photo-1768204037852-d7c969973750',
  'greek-yogurt': 'photo-1572490122747-3968b75cc699',
  'fruit-yogurt': 'photo-1588467850132-d1668cdaab88',
  'fresh-malai-paneer': 'photo-1631452180519-c014fe946bc7',
  'low-fat-paneer': 'photo-1716535233357-822bcc293573',
  'herbed-paneer-cubes': 'photo-1546833999-b9f581a1996d',
  'cultured-table-butter': 'photo-1589985270826-4b7bb135bc9d',
  'salted-white-butter': 'photo-1602153508683-b5bc610271d6',
  'mozzarella-cheese': 'photo-1486297678162-eb2a19b0a32d',
  'cheddar-cheese': 'photo-1574175679306-4c5f33146b6f',
  'cottage-cheese': 'photo-1683314573422-649a3c6ad784',
  'processed-cheese': 'photo-1655662844300-e59c3d2e7587',
  'gouda-cheese': 'photo-1795704435715-2f28f72223f0',
  'feta-cheese': 'photo-1683314573424-b0da0c795a07',
  'a2-pure-cow-ghee': 'photo-1563636619-e9143da7973b',
  'traditional-bilona-ghee': 'photo-1452195100486-9cc805987862',
  'fresh-dairy-cream': 'photo-1616150680074-939964026ef8',
  'cooking-cream': 'photo-1593450298063-4e08a162a437',
  'whipping-cream': 'photo-1583578449206-ac0980dd77b7',
  'masala-buttermilk': 'photo-1599854099235-3f1cd4a1ac86',
  'classic-chaas': 'photo-1692616717087-54ee6f6c7e8f',
  'farm-fresh-eggs': 'photo-1564874997636-1a84b271c2c0',
  'whole-wheat-bread': 'photo-1598373182308-3270495d2f58',
  'milk-bread': 'photo-1609889132708-e31330e6c7a4',
  'ice-cream': 'photo-1600796151015-fade25ec92b1',
  kulfi: 'photo-1559598561-526bcab44470',
  'frozen-yoghurt': 'photo-1599038064230-17a52bd8f2f5',
  'milk-ice': 'photo-1683135801080-d276e9028a6a',
  'dairy-based-desserts': 'photo-1669127045641-0ae683639570',
  yoghurt: 'photo-1571212515416-fef01fc43637',
  'greek-yoghurt': 'photo-1572490122747-3968b75cc699',
  'probiotic-yoghurt': 'photo-1632510235288-7c38c7ec27a8',
  'sour-cream': 'photo-1633893215271-f7e1fca081ad',
  kefir: 'photo-1581868164904-77b124b80242',
  'cultured-buttermilk': 'photo-1709688256887-3c60b97d6f98',
  rasgulla: 'photo-1714799263412-2e0c1f875959',
  rasmalai: 'photo-1769576918185-f4f57316d78a',
  'gulab-jamun': 'photo-1666190092159-3171cf0fbb12',
  kalakand: 'photo-1778448806608-4b2d5817eff2',
  peda: 'photo-1758910536889-43ce7b3199fd',
  'milk-cake': 'photo-1606077938095-6f0d071b94d5',
  sandesh: 'photo-1695568180070-8b5acead5cf4',
  kheer: 'photo-1778448806852-db6a837fa98f'
};

async function seed() {
  await connectDB();
  const categories = await Promise.all(categoryData.map(([name, slug]) =>
    Category.findOneAndUpdate(
      { slug },
      { $setOnInsert: { name, slug, description: `Fresh, quality ${name.toLowerCase()} from trusted dairy farms` } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    )
  ));
  const fermentedCategory = categories.find(category => category.slug === 'fermented-dairy');
  await Product.updateOne(
    { slug: 'greek-yogurt' },
    { $set: { name: 'Greek Yoghurt', slug: 'greek-yoghurt', category: fermentedCategory._id } }
  );
  const products = [];
  const names = {
    'fresh-milk': ['Farm Fresh Full Cream Milk', 'Toned Cow Milk', 'A2 Gir Cow Milk', 'Lactose-Free Milk', 'Coconut Milk'],
    'curd-yogurt': ['Creamy Natural Curd', 'Fruit Yogurt'],
    paneer: ['Fresh Malai Paneer', 'Low-Fat Paneer', 'Herbed Paneer Cubes'],
    butter: ['Cultured Table Butter', 'Salted White Butter'],
    cheese: ['Mozzarella Cheese', 'Cheddar Cheese', 'Cottage Cheese', 'Processed Cheese', 'Gouda Cheese', 'Feta Cheese'],
    ghee: ['A2 Pure Cow Ghee', 'Traditional Bilona Ghee'],
    cream: ['Fresh Dairy Cream', 'Cooking Cream', 'Whipping Cream'],
    buttermilk: ['Masala Buttermilk', 'Classic Chaas'],
    eggs: ['Farm Fresh Eggs'],
    'bread-bakery': ['Whole Wheat Bread', 'Milk Bread'],
    'frozen-dairy': ['Ice Cream', 'Kulfi', 'Frozen Yoghurt', 'Milk Ice', 'Dairy-Based Desserts'],
    'fermented-dairy': ['Yoghurt', 'Greek Yoghurt', 'Probiotic Yoghurt', 'Sour Cream', 'Kefir', 'Cultured Buttermilk'],
    'dairy-sweets': ['Rasgulla', 'Rasmalai', 'Gulab Jamun', 'Kalakand', 'Peda', 'Milk Cake', 'Sandesh', 'Kheer']
  };
  for (const category of categories) {
    for (const name of names[category.slug]) {
      const price = 80 + Math.floor(Math.random() * 220);
      const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      const imageId = productImageBySlug[slug];
      if (!imageId) throw new Error(`Missing sample product image for ${slug}`);
      products.push({
        name, slug,
        category: category._id, description: `Premium ${name} made fresh in hygienic, quality-controlled facilities.`,
        price, originalPrice: price + Math.floor(price * 0.18),
        unit: ['ghee', 'butter', 'paneer', 'cheese'].includes(category.slug) ? '500 g'
          : category.slug === 'eggs' ? '6 pcs'
            : category.slug === 'bread-bakery' ? '400 g'
              : category.slug === 'frozen-dairy' ? (name === 'Kulfi' ? '6 pcs' : '500 ml')
                : category.slug === 'fermented-dairy' ? (['Kefir', 'Cultured Buttermilk'].includes(name) ? '500 ml' : '500 g')
                  : category.slug === 'dairy-sweets' ? '1 box' : '1 L',
        stock: 20 + Math.floor(Math.random() * 80),
        images: [`https://images.unsplash.com/${imageId}?auto=format&fit=crop&w=900&q=85`],
        ingredients: ['Fresh dairy milk', 'Cultures'], nutrition: { protein: '8g', calcium: '240mg', fat: '4g' },
        storageInstructions: 'Keep refrigerated at 2-8°C. Consume before the expiry date.',
        rating: 4.2 + Math.random() * 0.7, reviewCount: 20 + Math.floor(Math.random() * 100),
        featured: true, bestSeller: true
      });
    }
  }
  await Promise.all(products.map(({ images, ...newProduct }) =>
    Product.updateOne(
      { slug: newProduct.slug },
      { $set: { images }, $setOnInsert: newProduct },
      { upsert: true }
    )
  ));
  await Product.updateMany(
    { name: { $regex: /^chapati(?:s|es)?$/i } },
    { $set: { isActive: false } }
  );
  await Coupon.updateOne(
    { code: 'FRESH10' },
    { $setOnInsert: { code: 'FRESH10', type: 'percentage', value: 10, minOrderAmount: 299, maxDiscount: 150 } },
    { upsert: true }
  );
  const existingAdmin = await User.findOne({ email: 'admin@dairyfresh.com' });
  if (!existingAdmin) {
    await User.create({ name: 'DairyFresh Admin', email: 'admin@dairyfresh.com', phone: '9999999999', password: 'Admin@123', role: 'admin' });
  }
  console.log(`Ensured ${categories.length} categories and ${products.length} sample products`);
  console.log('Admin login: admin@dairyfresh.com / Admin@123');
  process.exit(0);
}
seed().catch(error => { console.error(error); process.exit(1); });
