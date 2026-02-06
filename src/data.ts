import { MenuItem, IngredientStock, Recipe, PromoCode, Feedback } from './types';

export const INITIAL_MENU: MenuItem[] = [
  // BURGERS
  {
    id: 'b1',
    name: 'Midnight Bite',
    description: 'Honey mustard, onion rings, melted Swiss cheese, and fresh lettuce.',
    price: 15.00,
    category: 'burger',
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&q=80&w=800',
    ingredients: ['Beef Patty', 'Brioche Bun', 'Swiss Cheese', 'Onion Rings', 'Honey Mustard'],
    stock: 25,
  },
  {
    id: 'b2',
    name: 'Cheesy Boom',
    description: 'Rich liquid cheddar cheese sauce, premium beef patty, and garlic butter toasted bun.',
    price: 17.00,
    category: 'burger',
    image: 'https://images.unsplash.com/photo-1586190848861-99aa4a171e90?auto=format&fit=crop&q=80&w=800',
    ingredients: ['Beef Patty', 'Brioche Bun', 'Liquid Cheddar', 'Garlic Butter'],
    stock: 18,
    isChefSpecial: true,
    discountPercent: 15,
    originalPrice: 20.00,
  },
  {
    id: 'b3',
    name: 'Smoky Beast',
    description: 'Tangy hickory BBQ sauce, wood-smoked beef bacon, caramelized onions, and cheddar.',
    price: 14.00,
    category: 'burger',
    image: 'https://images.unsplash.com/photo-1553979459-d2229ba7433b?auto=format&fit=crop&q=80&w=800',
    ingredients: ['Beef Patty', 'Brioche Bun', 'Beef Bacon', 'Caramelized Onions', 'BBQ Sauce'],
    stock: 22,
  },
  {
    id: 'b4',
    name: 'Ocean Crunch',
    description: 'Zesty house tartar sauce, crispy-coated golden fish fillet, and shredded fresh slaw.',
    price: 16.00,
    category: 'burger',
    image: 'https://images.unsplash.com/photo-1525059696034-4967a8e1dca2?auto=format&fit=crop&q=80&w=800',
    ingredients: ['Fish Fillet', 'Brioche Bun', 'Tartar Sauce', 'Fresh Slaw'],
    stock: 15,
  },
  {
    id: 'b5',
    name: 'Golden Stack',
    description: 'Honey mustard, double golden crispy onion rings, and double melted Swiss cheese.',
    price: 17.00,
    category: 'burger',
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&q=80&w=800',
    ingredients: ['Beef Patty', 'Brioche Bun', 'Swiss Cheese', 'Onion Rings', 'Honey Mustard'],
    stock: 12,
  },
  {
    id: 'b6',
    name: 'Truffle Dream',
    description: 'Aromatic white truffle mayonnaise, sautéed wild mushrooms, and melted Swiss cheese.',
    price: 15.00,
    category: 'burger',
    image: 'https://images.unsplash.com/photo-1586190848861-99aa4a171e90?auto=format&fit=crop&q=80&w=800',
    ingredients: ['Beef Patty', 'Brioche Bun', 'Truffle Mayo', 'Sautéed Mushrooms', 'Swiss Cheese'],
    stock: 20,
  },
  {
    id: 'b7',
    name: 'Chili Smash',
    description: 'Spicy house chili sauce, double smashed patties, and melted spicy pepper jack cheese.',
    price: 16.00,
    category: 'burger',
    image: 'https://images.unsplash.com/photo-1553979459-d2229ba7433b?auto=format&fit=crop&q=80&w=800',
    ingredients: ['Beef Patty', 'Brioche Bun', 'Spicy Chili Sauce', 'Pepper Jack Cheese'],
    stock: 14,
  },

  // PIZZAS
  {
    id: 'p1',
    name: 'Kee\'ol Supreme',
    description: 'Topped with premium beef pepperoni, Italian sausage, bell peppers, olives, and fresh mozzarella.',
    price: 18.00,
    category: 'pizza',
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&q=80&w=800',
    ingredients: ['Pizza Dough', 'Marinara Sauce', 'Mozzarella', 'Pepperoni', 'Sausage', 'Bell Peppers'],
    stock: 30,
  },
  {
    id: 'p2',
    name: 'Garden Truffle Pizza',
    description: 'Sautéed wild mushrooms, rich white truffle oil, caramelized onions, fresh arugula, and mozzarella.',
    price: 19.50,
    category: 'pizza',
    image: 'https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?auto=format&fit=crop&q=80&w=800',
    ingredients: ['Pizza Dough', 'Mozzarella', 'Wild Mushrooms', 'Truffle Oil', 'Caramelized Onions', 'Arugula'],
    stock: 15,
    isChefSpecial: true,
    discountPercent: 20,
    originalPrice: 24.38,
  },
  {
    id: 'p3',
    name: 'Fiery Margherita',
    description: 'Buffalo mozzarella, vine tomatoes, freshly torn basil, crushed chili flakes, and extra virgin olive oil.',
    price: 15.00,
    category: 'pizza',
    image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&q=80&w=800',
    ingredients: ['Pizza Dough', 'Marinara Sauce', 'Buffalo Mozzarella', 'Fresh Basil', 'Chili Flakes'],
    stock: 25,
  },

  // SIDES
  {
    id: 's1',
    name: 'Seasoned Twister Fries',
    description: 'Crispy seasoned curly fries tossed with Kee\'ol signature spicy cajun seasoning blend.',
    price: 6.00,
    category: 'sides',
    image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&q=80&w=800',
    ingredients: ['Potatoes', 'Cajun Seasoning'],
    stock: 50,
  },
  {
    id: 's2',
    name: 'Truffle Parmesan Fries',
    description: 'Thick cut fries drizzled with white truffle oil, freshly grated parmesan cheese, and parsley.',
    price: 7.50,
    category: 'sides',
    image: 'https://images.unsplash.com/photo-1576107232684-1279f390859f?auto=format&fit=crop&q=80&w=800',
    ingredients: ['Potatoes', 'Truffle Oil', 'Parmesan', 'Parsley'],
    stock: 40,
    isChefSpecial: true,
    discountPercent: 10,
    originalPrice: 8.33,
  },
  {
    id: 's3',
    name: 'Honey Glazed Wings',
    description: 'Crispy tender chicken wings tossed in our sweet and sticky local organic honey glaze.',
    price: 9.00,
    category: 'sides',
    image: 'https://images.unsplash.com/photo-1567620832903-9fc6debc209f?auto=format&fit=crop&q=80&w=800',
    ingredients: ['Chicken Wings', 'Honey Glaze'],
    stock: 35,
  },

  // DRINKS
  {
    id: 'd1',
    name: 'Mint-Lime Cold Tea',
    description: 'House-brewed black tea shaken over ice with freshly muddled mint leaves and key lime.',
    price: 4.50,
    category: 'drinks',
    drinkSubcategory: 'other',
    image: 'https://images.unsplash.com/photo-1497534446932-c925b458314e?auto=format&fit=crop&q=80&w=800',
    ingredients: ['Black Tea', 'Mint Leaves', 'Key Lime', 'Ice'],
    stock: 60,
  },
  {
    id: 'd2',
    name: 'Salted Caramel Shake',
    description: 'Creamy double-churned vanilla ice cream blended with homemade sea salted caramel drizzle.',
    price: 6.50,
    category: 'drinks',
    drinkSubcategory: 'other',
    image: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&q=80&w=800',
    ingredients: ['Vanilla Ice Cream', 'Milk', 'Salted Caramel'],
    stock: 40,
    isChefSpecial: true,
    discountPercent: 20,
    originalPrice: 8.12,
  },
  {
    id: 'd3',
    name: 'Hibiscus Berry Soda',
    description: 'Sparkling artisanal botanical soda infused with organic hibiscus and muddled berries.',
    price: 5.00,
    category: 'drinks',
    drinkSubcategory: 'softdrink',
    image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&q=80&w=800',
    ingredients: ['Soda Water', 'Hibiscus Extract', 'Berries', 'Ice'],
    stock: 45,
  },
  {
    id: 'd4',
    name: 'Craft Cola',
    description: 'Artisanal micro-batched cola brewed with real kola nut, Madagascar vanilla, and citrus oils.',
    price: 3.50,
    category: 'drinks',
    drinkSubcategory: 'softdrink',
    image: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&q=80&w=800',
    ingredients: ['Kola Nut Extract', 'Cane Sugar', 'Carbonated Water', 'Vanilla'],
    stock: 55,
  },
  {
    id: 'd5',
    name: 'Sparkling Ginger Lemonade',
    description: 'Zesty cold-pressed ginger juice, fresh organic lemons, sparkling water, and raw blue agave.',
    price: 4.50,
    category: 'drinks',
    drinkSubcategory: 'softdrink',
    image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&q=80&w=800',
    ingredients: ['Ginger Root', 'Lemon Juice', 'Carbonated Water', 'Agave'],
    stock: 35,
  },
  {
    id: 'd6',
    name: 'Spiced Chai Latte',
    description: 'Slow-brewed black tea infused with cardamom, ginger, cinnamon, and silky steamed milk.',
    price: 5.50,
    category: 'drinks',
    drinkSubcategory: 'hot-drink',
    image: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&q=80&w=800',
    ingredients: ['Chai Tea Blend', 'Whole Milk', 'Spices', 'Honey'],
    stock: 50,
  },
  {
    id: 'd7',
    name: 'Gourmet Espresso Macchiato',
    description: 'Rich double shot of locally sourced organic Arabica beans marked with velvety hot microfoam.',
    price: 4.00,
    category: 'drinks',
    drinkSubcategory: 'hot-drink',
    image: 'https://images.unsplash.com/photo-1485808191679-5f86510681a2?auto=format&fit=crop&q=80&w=800',
    ingredients: ['Espresso Coffee', 'Milk Microfoam'],
    stock: 65,
  },
  {
    id: 'd8',
    name: 'Dark Chocolate Mocha',
    description: 'Gourmet single-origin dark cocoa dissolved in fresh espresso with glossy steamed milk.',
    price: 5.75,
    category: 'drinks',
    drinkSubcategory: 'hot-drink',
    image: 'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&q=80&w=800',
    ingredients: ['Espresso Coffee', 'Dark Cocoa', 'Steamed Milk'],
    stock: 40,
  },
  {
    id: 'd9',
    name: 'Fresh Squeezed Orange Juice',
    description: '100% pure cold-pressed Valencia oranges squeezed to order for maximum brightness.',
    price: 5.00,
    category: 'drinks',
    drinkSubcategory: 'juice',
    image: 'https://images.unsplash.com/photo-1613478223719-2ab802602423?auto=format&fit=crop&q=80&w=800',
    ingredients: ['Valencia Oranges'],
    stock: 45,
  },
  {
    id: 'd10',
    name: 'Green Power Detox',
    description: 'Cold-pressed English cucumber, crisp granny smith apple, baby spinach, celery, and key lemon.',
    price: 6.00,
    category: 'drinks',
    drinkSubcategory: 'juice',
    image: 'https://images.unsplash.com/photo-1610970881699-44a5587caaec?auto=format&fit=crop&q=80&w=800',
    ingredients: ['Cucumber', 'Green Apple', 'Spinach', 'Lemon Juice'],
    stock: 30,
  },
  {
    id: 'd11',
    name: 'Mango Passion Splash',
    description: 'Lush tropical mango puree blended smooth with sweet-tart passionfruit nectar and crushed ice.',
    price: 5.50,
    category: 'drinks',
    drinkSubcategory: 'juice',
    image: 'https://images.unsplash.com/photo-1536935338788-846bb9981813?auto=format&fit=crop&q=80&w=800',
    ingredients: ['Mango Puree', 'Passionfruit Nectar', 'Crushed Ice'],
    stock: 40,
  },
  {
    id: 'd12',
    name: 'Mixed Berry Smoothie',
    description: 'Creamy Greek yogurt blended with strawberries, wild blueberries, raspberries, and honey.',
    price: 6.25,
    category: 'drinks',
    drinkSubcategory: 'other',
    image: 'https://images.unsplash.com/photo-1553530979-7ee52a2670c4?auto=format&fit=crop&q=80&w=800',
    ingredients: ['Greek Yogurt', 'Berries Blend', 'Organic Honey'],
    stock: 35,
  },
];

export const INITIAL_INGREDIENTS: IngredientStock[] = [
  { id: 'i1', name: 'Beef Patty', quantity: 45, unit: 'pcs', safetyThreshold: 15, costPerUnit: 2.50 },
  { id: 'i2', name: 'Brioche Bun', quantity: 50, unit: 'pcs', safetyThreshold: 15, costPerUnit: 0.50 },
  { id: 'i3', name: 'Swiss Cheese', quantity: 3000, unit: 'g', safetyThreshold: 800, costPerUnit: 0.015 },
  { id: 'i4', name: 'Onion Rings', quantity: 200, unit: 'pcs', safetyThreshold: 50, costPerUnit: 0.20 },
  { id: 'i5', name: 'Pizza Dough', quantity: 40, unit: 'pcs', safetyThreshold: 10, costPerUnit: 1.00 },
  { id: 'i6', name: 'Mozzarella', quantity: 8000, unit: 'g', safetyThreshold: 1500, costPerUnit: 0.010 },
  { id: 'i7', name: 'Pepperoni', quantity: 3000, unit: 'g', safetyThreshold: 600, costPerUnit: 0.020 },
  { id: 'i8', name: 'Sausage', quantity: 2500, unit: 'g', safetyThreshold: 500, costPerUnit: 0.018 },
  { id: 'i9', name: 'Truffle Oil', quantity: 1000, unit: 'ml', safetyThreshold: 200, costPerUnit: 0.150 },
  { id: 'i10', name: 'Chicken Wings', quantity: 150, unit: 'pcs', safetyThreshold: 40, costPerUnit: 0.80 },
  { id: 'i11', name: 'Potatoes', quantity: 15000, unit: 'g', safetyThreshold: 4000, costPerUnit: 0.003 },
  { id: 'i12', name: 'Fish Fillet', quantity: 30, unit: 'pcs', safetyThreshold: 10, costPerUnit: 2.20 },
];

export const INITIAL_RECIPES: Recipe[] = [
  {
    menuItemId: 'b1', // Midnight Bite
    ingredients: [
      { ingredientId: 'i1', amount: 1 }, // Beef Patty
      { ingredientId: 'i2', amount: 1 }, // Brioche Bun
      { ingredientId: 'i3', amount: 30 }, // Swiss Cheese
      { ingredientId: 'i4', amount: 3 }, // Onion Rings
    ],
  },
  {
    menuItemId: 'b2', // Cheesy Boom
    ingredients: [
      { ingredientId: 'i1', amount: 1 },
      { ingredientId: 'i2', amount: 1 },
    ],
  },
  {
    menuItemId: 'b3', // Smoky Beast
    ingredients: [
      { ingredientId: 'i1', amount: 1 },
      { ingredientId: 'i2', amount: 1 },
    ],
  },
  {
    menuItemId: 'b4', // Ocean Crunch
    ingredients: [
      { ingredientId: 'i12', amount: 1 }, // Fish Fillet
      { ingredientId: 'i2', amount: 1 },
    ],
  },
  {
    menuItemId: 'b5', // Golden Stack
    ingredients: [
      { ingredientId: 'i1', amount: 1 },
      { ingredientId: 'i2', amount: 1 },
      { ingredientId: 'i3', amount: 60 }, // Double Swiss Cheese
      { ingredientId: 'i4', amount: 5 }, // Double Onion Rings
    ],
  },
  {
    menuItemId: 'b6', // Truffle Dream
    ingredients: [
      { ingredientId: 'i1', amount: 1 },
      { ingredientId: 'i2', amount: 1 },
      { ingredientId: 'i3', amount: 30 },
    ],
  },
  {
    menuItemId: 'b7', // Chili Smash
    ingredients: [
      { ingredientId: 'i1', amount: 2 }, // Double patty
      { ingredientId: 'i2', amount: 1 },
    ],
  },
  {
    menuItemId: 'p1', // Kee'ol Supreme
    ingredients: [
      { ingredientId: 'i5', amount: 1 }, // Pizza Dough
      { ingredientId: 'i6', amount: 200 }, // Mozzarella
      { ingredientId: 'i7', amount: 80 }, // Pepperoni
      { ingredientId: 'i8', amount: 60 }, // Sausage
    ],
  },
  {
    menuItemId: 'p2', // Garden Truffle Pizza
    ingredients: [
      { ingredientId: 'i5', amount: 1 },
      { ingredientId: 'i6', amount: 150 },
      { ingredientId: 'i9', amount: 10 }, // Truffle oil
    ],
  },
  {
    menuItemId: 'p3', // Fiery Margherita
    ingredients: [
      { ingredientId: 'i5', amount: 1 },
      { ingredientId: 'i6', amount: 180 },
    ],
  },
  {
    menuItemId: 's1', // Seasoned Twister Fries
    ingredients: [
      { ingredientId: 'i11', amount: 250 }, // Potatoes
    ],
  },
  {
    menuItemId: 's2', // Truffle Parmesan Fries
    ingredients: [
      { ingredientId: 'i11', amount: 250 },
      { ingredientId: 'i9', amount: 5 },
    ],
  },
  {
    menuItemId: 's3', // Honey Glazed Wings
    ingredients: [
      { ingredientId: 'i10', amount: 6 }, // Chicken wings
    ],
  },
];

export const PROMO_CODES: PromoCode[] = [
  { code: 'KEEOL20', discountPercent: 20, minOrder: 25.00, expiryDate: '2026-12-31' },
  { code: 'WELCOME10', discountPercent: 10, minOrder: 15.00, expiryDate: '2026-12-31' },
  { code: 'BUNBITE', discountPercent: 15, minOrder: 20.00, expiryDate: '2026-12-31' },
];

export const INITIAL_FEEDBACK: Feedback[] = [
  {
    id: 'f1',
    name: 'Emily Grace',
    rating: 5,
    foodRating: 5,
    serviceRating: 5,
    cleanlinessRating: 5,
    comment: 'I LOVE HOW FRESH EVERYTHING TASTES! THE FLAVORS ARE AMAZING, AND THE BURGERS ARE ALWAYS JUICY AND SATISFYING.',
    createdAt: '2026-06-28T18:30:00Z',
  },
  {
    id: 'f2',
    name: 'Laras',
    rating: 5,
    foodRating: 5,
    serviceRating: 4,
    cleanlinessRating: 5,
    comment: 'THE BEST BURGERS IN TOWN, AND SUPER QUICK CUSTOMIZATIONS! ACCIDENTALLY ORDERED NO ONIONS AND IT WAS SPOT ON.',
    createdAt: '2026-06-29T12:15:00Z',
  },
  {
    id: 'f3',
    name: 'Daniel',
    rating: 5,
    foodRating: 5,
    serviceRating: 5,
    cleanlinessRating: 4,
    comment: 'KEE\'OL IS MY GO-TO FOR WEEKNIGHT DELIVERIES. ALWAYS FRESH, ALWAYS STEAMING HOT. LOVE THE TRUFFLE FRIES!',
    createdAt: '2026-06-29T20:45:00Z',
  },
];

export const INITIAL_ORDERS: any[] = [
  {
    id: 'K-8321',
    items: [
      {
        cartId: 'b1-init',
        menuItem: {
          id: 'b1',
          name: 'Midnight Bite',
          description: 'Honey mustard, onion rings, melted Swiss cheese, and fresh lettuce.',
          price: 15.00,
          category: 'burger',
          image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&q=80&w=800',
          ingredients: ['Beef Patty', 'Brioche Bun', 'Swiss Cheese', 'Onion Rings', 'Honey Mustard'],
          stock: 25,
        },
        quantity: 1,
        customizationType: 'burger',
        burgerCustomization: {
          pattyStyle: 'beef',
          doneness: 'medium',
          meatCount: 1,
          allergensToRemove: ['Onions'],
          specialInstructions: 'Extra honey mustard sauce please!'
        },
        totalPrice: 15.00
      },
      {
        cartId: 's1-init',
        menuItem: {
          id: 's1',
          name: 'Seasoned Twister Fries',
          description: 'Spiraled fresh Idaho potatoes dusted with our custom secret Cajun spice rub.',
          price: 5.50,
          category: 'sides',
          image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&q=80&w=800',
          ingredients: ['Potato', 'Cajun Spice'],
          stock: 50,
        },
        quantity: 1,
        customizationType: 'none',
        totalPrice: 5.50
      }
    ],
    subtotal: 20.50,
    discount: 0,
    total: 20.50,
    channel: 'takeaway',
    customerPhone: '+1 (555) 019-9283',
    customerName: 'Amanuelmark',
    status: 'completed',
    createdAt: '2026-06-29T19:22:00Z',
    timeElapsed: 320,
    paymentMethod: 'card'
  },
  {
    id: 'K-9340',
    items: [
      {
        cartId: 'b2-init',
        menuItem: {
          id: 'b2',
          name: 'Cheesy Boom',
          description: 'Rich liquid cheddar cheese sauce, premium beef patty, and garlic butter toasted bun.',
          price: 17.00,
          category: 'burger',
          image: 'https://images.unsplash.com/photo-1586190848861-99aa4a171e90?auto=format&fit=crop&q=80&w=800',
          ingredients: ['Beef Patty', 'Brioche Bun', 'Liquid Cheddar', 'Garlic Butter'],
          stock: 18,
        },
        quantity: 2,
        customizationType: 'burger',
        burgerCustomization: {
          pattyStyle: 'beef',
          doneness: 'medium-well',
          meatCount: 2,
          allergensToRemove: [],
          specialInstructions: 'Very cheesy!'
        },
        totalPrice: 19.50
      }
    ],
    subtotal: 39.00,
    discount: 3.90,
    total: 35.10,
    channel: 'dine-in',
    tableNumber: '12',
    customerPhone: '+1 (555) 019-9283',
    customerName: 'Amanuelmark',
    status: 'completed',
    createdAt: '2026-06-28T14:10:00Z',
    timeElapsed: 410,
    paymentMethod: 'telebirr',
    promoCodeUsed: 'WELCOME10'
  }
];

