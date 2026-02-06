export type FoodCategory = 'burger' | 'pizza' | 'sides' | 'drinks';

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: FoodCategory;
  drinkSubcategory?: 'softdrink' | 'hot-drink' | 'juice' | 'other';
  image: string;
  ingredients: string[];
  stock: number; // For Quick Out-of-Stock Kill-Switch (F-KDS-04)
  isChefSpecial?: boolean;
  discountPercent?: number;
  originalPrice?: number;
}

export interface BurgerCustomization {
  pattyStyle: 'beef' | 'crispy-chicken' | 'grilled-chicken' | 'vegan';
  doneness: 'medium-rare' | 'medium' | 'medium-well' | 'well-done';
  meatCount: number; // 1 to 3
  allergensToRemove: string[]; // e.g. ["Onions", "Gluten"]
  specialInstructions: string;
}

export interface PizzaCustomization {
  size: 'small' | 'medium' | 'large';
  crust: 'classic-thin' | 'stuffed-crust' | 'deep-dish' | 'gluten-free';
  toppings: string[]; // e.g. ["Pepperoni", "Mushrooms", "Olives"]
  extraCheese: boolean;
  specialInstructions: string;
}

export interface CartItem {
  cartId: string; // Unique ID including customization fingerprint
  menuItem: MenuItem;
  quantity: number;
  customizationType: 'burger' | 'pizza' | 'none';
  burgerCustomization?: BurgerCustomization;
  pizzaCustomization?: PizzaCustomization;
  totalPrice: number; // Base price + toppings + extra patties, etc.
}

export interface Order {
  id: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  total: number;
  serviceCharge?: number;
  vat?: number;
  totalEtb?: number;
  channel: 'dine-in' | 'takeaway' | 'delivery';
  tableNumber?: string;
  deliveryAddress?: string;
  customerPhone: string;
  customerName: string;
  status: 'placed' | 'preparing' | 'ready' | 'completed';
  createdAt: string; // Date string
  timeElapsed: number; // In seconds, for KDS duration tracking (F-KDS-01)
  promoCodeUsed?: string;
  paymentMethod?: 'card' | 'cbe' | 'telebirr';
}

export interface Reservation {
  id: string;
  name: string;
  email: string;
  phone: string;
  guests: number;
  date: string;
  time: string;
  message?: string;
  status: 'pending' | 'confirmed' | 'cancelled';
  createdAt: string;
  // Ceremony Properties
  isCeremony?: boolean;
  ceremonyType?: string;
  ceremonyStyle?: 'standard' | 'premium' | 'deluxe';
  ceremonyAddons?: string[]; // e.g. ['cake', 'music', 'photographer', 'balloons', 'champagne']
  ceremonyPrice?: number;
}

export interface CeremonyTypeOption {
  id: string;
  name: string;
  basePrice: number;
  iconName?: string;
  isCustom?: boolean;
}

export interface CeremonyAddonOption {
  id: string;
  name: string;
  price: number;
  description: string;
  iconName?: string;
  priceUnit?: 'flat' | 'guest';
  isCustom?: boolean;
}

export interface CeremonyRatesConfig {
  id: string; // "ceremonies_config"
  basePerGuest: number;
  birthdayBase: number;
  graduationBase: number;
  anniversaryBase: number;
  otherBase: number;
  stylePremiumCost: number;
  styleDeluxeCost: number;
  addonCakePrice: number;
  addonMusicPrice: number;
  addonPhotographerPrice: number;
  addonBalloonsPrice: number;
  addonChampagnePerGuest: number;
  customTypes?: CeremonyTypeOption[];
  customAddons?: CeremonyAddonOption[];
}

export interface Feedback {
  id: string;
  name: string;
  rating: number; // Overall rating 1-5
  foodRating: number;
  serviceRating: number;
  cleanlinessRating: number;
  comment: string;
  createdAt: string;
}

export interface IngredientStock {
  id: string;
  name: string;
  quantity: number; // In grams (g), milliliters (ml), or pieces (pcs)
  unit: 'g' | 'ml' | 'pcs';
  safetyThreshold: number; // Low stock alert trigger
  costPerUnit: number; // cost per gram/ml/piece
}

export interface RecipeItem {
  ingredientId: string;
  amount: number; // required amount per menu item serving
}

export interface Recipe {
  menuItemId: string;
  ingredients: RecipeItem[];
}

export interface WastageEntry {
  id: string;
  ingredientId: string;
  ingredientName: string;
  amount: number;
  tag: 'SPOILAGE' | 'ACCIDENTAL_DROP';
  reason: string;
  createdAt: string;
  costLoss: number;
}

export interface ShiftLog {
  id: string;
  cashierName: string;
  startTime: string;
  endTime?: string;
  startCash: number;
  endCash?: number;
  actualCash?: number;
  variance?: number;
  status: 'open' | 'closed';
}

export interface PromoCode {
  code: string;
  discountPercent: number;
  minOrder: number;
  expiryDate: string;
}

export interface UserAccount {
  uid: string;
  name: string;
  email: string;
  phone: string;
  photo?: string;
  role: 'customer' | 'chef' | 'cashier' | 'manager';
  createdAt?: string;
}
