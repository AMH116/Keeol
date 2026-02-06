import React, { useState, useEffect } from 'react';
import { AnimatePresence } from 'motion/react';
import { 
  INITIAL_MENU, 
  INITIAL_INGREDIENTS, 
  INITIAL_RECIPES, 
  INITIAL_FEEDBACK,
  INITIAL_ORDERS
} from './data';
import { 
  MenuItem, 
  CartItem, 
  Order, 
  Reservation, 
  Feedback, 
  IngredientStock, 
  WastageEntry, 
  ShiftLog,
  RecipeItem,
  UserAccount,
  CeremonyRatesConfig
} from './types';

// Component Imports
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import MenuExplorer from './components/MenuExplorer';
import Configurators from './components/Configurators';
import CartModal from './components/CartModal';
import OrderTracker from './components/OrderTracker';
import ReservationSection from './components/ReservationSection';
import FeedbackSection from './components/FeedbackSection';
import LocationsSection from './components/LocationsSection';
import StaffDashboard from './components/StaffDashboard';
import AuthModal from './components/AuthModal';
import CustomerProfileModal from './components/CustomerProfileModal';
import QRMenuModal from './components/QRMenuModal';
import PaymentRedirectModal from './components/PaymentRedirectModal';

// Firebase Imports
import { 
  saveOrderToFirestore, 
  loadOrdersFromFirestore, 
  saveReservationToFirestore, 
  loadReservationsFromFirestore, 
  saveFeedbackToFirestore, 
  loadFeedbacksFromFirestore, 
  saveIngredientToFirestore, 
  loadIngredientsFromFirestore, 
  seedFirestoreIfEmpty,
  saveIngredientsListToFirestore,
  getUserFromFirestore,
  saveUserToFirestore,
  saveCeremonyRatesToFirestore,
  loadCeremonyRatesFromFirestore,
  deleteOrderFromFirestore,
  deleteReservationFromFirestore,
  deleteFeedbackFromFirestore,
  deleteIngredientFromFirestore,
  saveMenuItemToFirestore,
  loadMenuItemsFromFirestore,
  deleteMenuItemFromFirestore
} from './lib/firebaseSync';
import { auth } from './lib/firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';

import { Utensils, ShieldCheck, Heart, Sparkles, AlertCircle, ShoppingBag, Check } from 'lucide-react';

const DEFAULT_CEREMONY_RATES: CeremonyRatesConfig = {
  id: "ceremonies_config",
  basePerGuest: 25,
  birthdayBase: 50,
  graduationBase: 60,
  anniversaryBase: 55,
  otherBase: 75,
  stylePremiumCost: 100,
  styleDeluxeCost: 250,
  addonCakePrice: 45,
  addonMusicPrice: 150,
  addonPhotographerPrice: 120,
  addonBalloonsPrice: 60,
  addonChampagnePerGuest: 8,
  customTypes: [
    { id: 'birthday', name: 'Birthday', basePrice: 50, iconName: 'Gift' },
    { id: 'graduation', name: 'Graduation', basePrice: 60, iconName: 'Award' },
    { id: 'anniversary', name: 'Anniversary', basePrice: 55, iconName: 'Heart' },
    { id: 'ceremony_other', name: 'Other Party', basePrice: 75, iconName: 'Sparkles' }
  ],
  customAddons: [
    { id: 'cake', name: 'Celebration Cake', price: 45, priceUnit: 'flat', description: 'Customized signature recipe', iconName: 'Cake' },
    { id: 'music', name: 'DJ Set / Live Duo', price: 150, priceUnit: 'flat', description: 'Professional audio gear', iconName: 'Music' },
    { id: 'photographer', name: 'Dedicated Photographer', price: 120, priceUnit: 'flat', description: '2-hour raw & edited shoot', iconName: 'Camera' },
    { id: 'champagne', name: 'Champagne Toast', price: 8, priceUnit: 'guest', description: 'Fine bubbly per guest', iconName: 'Wine' }
  ]
};

export default function App() {
  // -------------------------------------------------------------
  // PERSISTED STATES (F-CUST-05 Cart/Basket survivors)
  // -------------------------------------------------------------
  const [userRole, setUserRole] = useState<'customer' | 'chef' | 'cashier' | 'manager'>(() => {
    const cached = localStorage.getItem('keeol_current_user');
    if (cached) {
      try {
        const u = JSON.parse(cached);
        return u.role || 'customer';
      } catch (e) {
        return 'customer';
      }
    }
    return 'customer';
  });
  
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => {
    const cached = localStorage.getItem('keeol_current_user');
    return cached ? JSON.parse(cached) : null;
  });
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('keeol_current_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('keeol_current_user');
    }
  }, [currentUser]);

  // Sync / Reload active user role from database and subscribe to Auth changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const freshUser = await getUserFromFirestore(firebaseUser.uid);
          if (freshUser) {
            // Automatically upgrade amanuelmark@gmail.com to manager role in Firestore if not already
            if (freshUser.email && freshUser.email.toLowerCase() === 'amanuelmark@gmail.com' && freshUser.role !== 'manager') {
              freshUser.role = 'manager';
              await saveUserToFirestore(freshUser);
            }
            setCurrentUser(freshUser);
            setUserRole(freshUser.role);
          } else {
            // New user signed in or profile doesn't exist in Firestore yet, auto-create
            const email = firebaseUser.email || '';
            let defaultRole: 'customer' | 'chef' | 'cashier' | 'manager' = 'customer';
            if (
              email.toLowerCase() === 'manager@keeol.com' || 
              email.toLowerCase() === 'admin@keeol.com' ||
              email.toLowerCase() === 'amanuelmark@gmail.com'
            ) {
              defaultRole = 'manager';
            }
            const newUser: UserAccount = {
              uid: firebaseUser.uid,
              name: firebaseUser.displayName || email.split('@')[0] || 'Gourmet Guest',
              email: email,
              phone: firebaseUser.phoneNumber || '',
              photo: firebaseUser.photoURL || undefined,
              role: defaultRole,
              createdAt: new Date().toISOString()
            };
            await saveUserToFirestore(newUser);
            setCurrentUser(newUser);
            setUserRole(newUser.role);
          }
        } catch (err) {
          console.error('Failed to sync user role on auth state change:', err);
        }
      }
    });
    return () => unsubscribe();
  }, []);
  
  const [menuItems, setMenuItems] = useState<MenuItem[]>(() => {
    const cached = localStorage.getItem('keeol_menu');
    return cached ? JSON.parse(cached) : INITIAL_MENU;
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    const cached = localStorage.getItem('keeol_cart');
    return cached ? JSON.parse(cached) : [];
  });

  const [reservations, setReservations] = useState<Reservation[]>(() => {
    const cached = localStorage.getItem('keeol_reservations');
    return cached ? JSON.parse(cached) : [];
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    const cached = localStorage.getItem('keeol_orders');
    return cached ? JSON.parse(cached) : INITIAL_ORDERS;
  });

  const [feedbacks, setFeedbacks] = useState<Feedback[]>(() => {
    const cached = localStorage.getItem('keeol_feedbacks');
    return cached ? JSON.parse(cached) : INITIAL_FEEDBACK;
  });

  const [ceremonyRates, setCeremonyRates] = useState<CeremonyRatesConfig>(() => {
    const cached = localStorage.getItem('keeol_ceremony_rates');
    return cached ? JSON.parse(cached) : DEFAULT_CEREMONY_RATES;
  });

  const [ingredients, setIngredients] = useState<IngredientStock[]>(() => {
    const cached = localStorage.getItem('keeol_ingredients');
    return cached ? JSON.parse(cached) : INITIAL_INGREDIENTS;
  });

  const [wastageLog, setWastageLog] = useState<WastageEntry[]>(() => {
    const cached = localStorage.getItem('keeol_wastage');
    return cached ? JSON.parse(cached) : [];
  });

  const [shiftLog, setShiftLog] = useState<ShiftLog | null>(() => {
    const cached = localStorage.getItem('keeol_shift_log');
    return cached ? JSON.parse(cached) : null;
  });

  // -------------------------------------------------------------
  // TIME-BASED THEME STATE (F-ADM-02 / Night Mode after 6:00 PM)
  // -------------------------------------------------------------
  const [themeMode, setThemeMode] = useState<'day' | 'night' | 'auto'>(() => {
    const cached = localStorage.getItem('keeol_theme_mode');
    return (cached as 'day' | 'night' | 'auto') || 'auto';
  });

  const getIsNightActive = () => {
    if (themeMode === 'auto') {
      const hours = new Date().getHours();
      return hours >= 18 || hours < 6; // After 6:00 PM (18:00) or before 6:00 AM (6:00)
    }
    return themeMode === 'night';
  };

  const isNightActive = getIsNightActive();

  // Save selected mode to localStorage
  useEffect(() => {
    localStorage.setItem('keeol_theme_mode', themeMode);
  }, [themeMode]);

  // Handle auto shifting announcements and triggers
  useEffect(() => {
    if (themeMode !== 'auto') return;

    const checkShift = () => {
      const hours = new Date().getHours();
      const isNight = hours >= 18 || hours < 6;
      const cachedLastTheme = localStorage.getItem('keeol_last_announced_theme');
      const currentThemeStr = isNight ? 'night' : 'day';

      if (cachedLastTheme !== currentThemeStr) {
        localStorage.setItem('keeol_last_announced_theme', currentThemeStr);
        addToast(
          isNight 
            ? '🌙 Kee\'ol Restaurant has transitioned to atmospheric Night Mode!' 
            : '☀️ Kee\'ol Restaurant has transitioned to vibrant Day Mode!', 
          'info'
        );
      }
    };

    checkShift();
    const timer = setInterval(checkShift, 30000); // Check every 30 seconds
    return () => clearInterval(timer);
  }, [themeMode]);

  // UI States
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isQRMenuOpen, setIsQRMenuOpen] = useState(false);
  const [redirectingPayment, setRedirectingPayment] = useState<{ method: 'cbe' | 'telebirr', amount: number, orderId: string } | null>(null);
  const [cartChannel, setCartChannel] = useState<'dine-in' | 'takeaway' | 'delivery'>('dine-in');
  const [activeConfigItem, setActiveConfigItem] = useState<MenuItem | null>(null);
  const [activeTab, setActiveTab] = useState('menu');
  const [toasts, setToasts] = useState<{ id: string; message: string; type: 'success' | 'warn' | 'info' }[]>([]);

  const handleQRMenuScanSuccess = () => {
    setIsQRMenuOpen(false);
    addToast('📲 Digital Menu loaded successfully from desk QR code!', 'success');
    scrollToSection('menu-section');
  };

  // Load Firestore data and seed if empty on mount
  useEffect(() => {
    const initializeAndLoadFirestore = async () => {
      // 1. Try seeding first
      try {
        await seedFirestoreIfEmpty(INITIAL_ORDERS, INITIAL_INGREDIENTS, INITIAL_FEEDBACK);
      } catch (err) {
        console.warn('Seeding skipped or failed (offline/sandbox):', err);
      }

      // 1.5. Seed & Load menu items
      try {
        const dbMenuItems = await loadMenuItemsFromFirestore();
        if (dbMenuItems && dbMenuItems.length > 0) {
          setMenuItems(dbMenuItems);
        } else {
          console.log('Seeding initial menu items to Firestore...');
          for (const item of INITIAL_MENU) {
            await saveMenuItemToFirestore(item);
          }
          setMenuItems(INITIAL_MENU);
        }
      } catch (err) {
        console.warn('Failed to load menu items from Firestore (using cached/fallback):', err);
      }

      // 2. Load orders
      try {
        const dbOrders = await loadOrdersFromFirestore();
        if (dbOrders && dbOrders.length > 0) {
          setOrders(dbOrders);
        }
      } catch (err) {
        console.warn('Failed to load orders from Firestore (using cached/fallback):', err);
      }

      // 3. Load ingredients
      try {
        const dbIngredients = await loadIngredientsFromFirestore();
        if (dbIngredients && dbIngredients.length > 0) {
          setIngredients(dbIngredients);
        }
      } catch (err) {
        console.warn('Failed to load ingredients from Firestore (using cached/fallback):', err);
      }

      // 4. Load feedback
      try {
        const dbFeedbacks = await loadFeedbacksFromFirestore();
        if (dbFeedbacks && dbFeedbacks.length > 0) {
          setFeedbacks(dbFeedbacks);
        }
      } catch (err) {
        console.warn('Failed to load feedback from Firestore (using cached/fallback):', err);
      }

      // 5. Load reservations
      try {
        const dbReservations = await loadReservationsFromFirestore();
        if (dbReservations && dbReservations.length > 0) {
          setReservations(dbReservations);
        }
      } catch (err) {
        console.warn('Failed to load reservations from Firestore (using cached/fallback):', err);
      }

      // 6. Load ceremony rates
      try {
        const dbRates = await loadCeremonyRatesFromFirestore();
        if (dbRates) {
          setCeremonyRates(dbRates);
        } else {
          // Seed the default config to Firestore
          await saveCeremonyRatesToFirestore(DEFAULT_CEREMONY_RATES);
        }
      } catch (err) {
        console.warn('Failed to load ceremony rates from Firestore:', err);
      }
    };
    initializeAndLoadFirestore();
  }, []);

  // Cache syncer hooks
  useEffect(() => { localStorage.setItem('keeol_ceremony_rates', JSON.stringify(ceremonyRates)); }, [ceremonyRates]);
  useEffect(() => { localStorage.setItem('keeol_menu', JSON.stringify(menuItems)); }, [menuItems]);
  useEffect(() => { localStorage.setItem('keeol_cart', JSON.stringify(cart)); }, [cart]);
  useEffect(() => { localStorage.setItem('keeol_reservations', JSON.stringify(reservations)); }, [reservations]);
  useEffect(() => { localStorage.setItem('keeol_orders', JSON.stringify(orders)); }, [orders]);
  useEffect(() => { localStorage.setItem('keeol_feedbacks', JSON.stringify(feedbacks)); }, [feedbacks]);
  useEffect(() => { localStorage.setItem('keeol_ingredients', JSON.stringify(ingredients)); }, [ingredients]);
  useEffect(() => { localStorage.setItem('keeol_wastage', JSON.stringify(wastageLog)); }, [wastageLog]);
  useEffect(() => {
    if (shiftLog) localStorage.setItem('keeol_shift_log', JSON.stringify(shiftLog));
    else localStorage.removeItem('keeol_shift_log');
  }, [shiftLog]);

  // Toast notifier
  const addToast = (message: string, type: 'success' | 'warn' | 'info' = 'success') => {
    const id = Date.now().toString();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5000);
  };

  // -------------------------------------------------------------
  // CUSTOMER FAVORITES SYSTEM (F-CUST-10 favorite button)
  // -------------------------------------------------------------
  const [favoriteItemIds, setFavoriteItemIds] = useState<string[]>(() => {
    const cached = localStorage.getItem(`keeol_favs_${currentUser?.email || 'guest'}`);
    return cached ? JSON.parse(cached) : ['b1', 'p1']; // seed default favorites
  });

  useEffect(() => {
    const cached = localStorage.getItem(`keeol_favs_${currentUser?.email || 'guest'}`);
    setFavoriteItemIds(cached ? JSON.parse(cached) : ['b1', 'p1']);
  }, [currentUser]);

  const toggleFavorite = (itemId: string) => {
    setFavoriteItemIds((prev) => {
      const isFav = prev.includes(itemId);
      const next = isFav ? prev.filter(id => id !== itemId) : [...prev, itemId];
      localStorage.setItem(`keeol_favs_${currentUser?.email || 'guest'}`, JSON.stringify(next));
      
      const item = menuItems.find(i => i.id === itemId);
      if (item) {
        addToast(
          isFav ? `Removed "${item.name}" from favorites` : `Saved "${item.name}" to favorites!`,
          isFav ? 'info' : 'success'
        );
      }
      return next;
    });
  };

  // -------------------------------------------------------------
  // CUSTOMER FLOW CALLBACKS
  // -------------------------------------------------------------
  const handleSelectItem = (item: MenuItem) => {
    setActiveConfigItem(item);
  };

  const handleAddToCartDirectly = (item: MenuItem) => {
    // For non-customize items (sides, drinks)
    const cartId = `direct-${item.id}`;
    
    setCart((prev) => {
      const match = prev.find((i) => i.cartId === cartId);
      if (match) {
        return prev.map((i) => i.cartId === cartId ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [
        ...prev,
        {
          cartId,
          menuItem: item,
          quantity: 1,
          customizationType: 'none',
          totalPrice: item.price,
        },
      ];
    });

    addToast(`Added ${item.name} to basket!`, 'success');
  };

  const handleAddCustomizedToCart = (cartItemData: Omit<CartItem, 'cartId'>) => {
    // Generate a secure customization fingerprint
    const hash = Date.now().toString(36);
    const cartId = `${cartItemData.menuItem.id}-${hash}`;

    setCart((prev) => [
      ...prev,
      {
        ...cartItemData,
        cartId,
      },
    ]);

    addToast(`Customized ${cartItemData.menuItem.name} added to basket!`, 'success');
  };

  const handleUpdateCartQuantity = (cartId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.cartId === cartId) {
            const nextQty = item.quantity + delta;
            return { ...item, quantity: nextQty };
          }
          return item;
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (cartId: string) => {
    setCart((prev) => prev.filter((item) => item.cartId !== cartId));
    addToast('Item removed from basket.', 'info');
  };

  const handleReorderItems = (itemsToReorder: CartItem[]) => {
    setCart((prev) => {
      let updated = [...prev];
      itemsToReorder.forEach((item) => {
        const hash = Math.random().toString(36).substring(2, 7);
        const newCartId = `${item.menuItem.id}-${hash}`;
        
        // Find if identical item is already in cart to merge, or add fresh
        updated.push({
          ...item,
          cartId: newCartId,
        });
      });
      return updated;
    });
    addToast(`Added ${itemsToReorder.length} item(s) to basket for checkout!`, 'success');
  };

  // ATOMIC RECIPE DEDUCTION ENGINE (F-INV-02)
  const deductRecipeIngredients = (cartItems: CartItem[]) => {
    setIngredients((prevIngredients) => {
      const updated = prevIngredients.map((ing) => ({ ...ing }));

      cartItems.forEach((cartItem) => {
        // Find matching recipe
        const recipe = INITIAL_RECIPES.find((r) => r.menuItemId === cartItem.menuItem.id);
        if (recipe) {
          recipe.ingredients.forEach((recipeItem: RecipeItem) => {
            const targetIng = updated.find((ui) => ui.id === recipeItem.ingredientId);
            if (targetIng) {
              const deductAmount = recipeItem.amount * cartItem.quantity;
              targetIng.quantity = Math.max(0, targetIng.quantity - deductAmount);

              // Check F-INV-03 Safety Threshold Alerts
              if (targetIng.quantity <= targetIng.safetyThreshold) {
                addToast(`⚠️ INVENTORY ALERT: Raw stock of ${targetIng.name} is critically low! (${targetIng.quantity} ${targetIng.unit} left)`, 'warn');
              }
            }
          });
        }
      });

      // Synchronize updated inventory to Firestore database
      saveIngredientsListToFirestore(updated);
      return updated;
    });
  };

  const handlePlaceOrder = (orderData: Omit<Order, 'id' | 'createdAt' | 'timeElapsed'>) => {
    // Deduct recipe ingredients down to the gram! (F-INV-02) - Only if completed immediately (e.g. POS direct cash transactions)
    if (orderData.status === 'completed') {
      deductRecipeIngredients(orderData.items);
    }

    const orderId = 'K-' + Math.floor(1000 + Math.random() * 9000);
    const newOrder: Order = {
      ...orderData,
      id: orderId,
      createdAt: new Date().toISOString(),
      timeElapsed: 0,
    };

    setOrders((prev) => [newOrder, ...prev]);
    saveOrderToFirestore(newOrder); // Synchronize new order to Firestore database
    setCart([]); // Clear cart
    setIsCartOpen(false);
    
    if (orderData.paymentMethod === 'cbe' || orderData.paymentMethod === 'telebirr') {
      const amountEtb = orderData.totalEtb || (orderData.total * 120.00);
      setRedirectingPayment({
        method: orderData.paymentMethod,
        amount: amountEtb,
        orderId: orderId,
      });
    } else {
      addToast(`🎉 Order #${orderId} Authorized! Track progress below.`, 'success');
    }
  };

  // Bind direct cashier trigger to window for POS quick-ring (F-POS-01)
  useEffect(() => {
    (window as any)._POS_CHECKOUT_TRIGGER = (orderData: any) => {
      handlePlaceOrder(orderData);
    };
    return () => {
      delete (window as any)._POS_CHECKOUT_TRIGGER;
    };
  }, [cart, ingredients]);

  const handleAddReservation = (resData: Omit<Reservation, 'id' | 'createdAt' | 'status'>) => {
    const newRes: Reservation = {
      ...resData,
      id: 'R-' + Math.floor(100 + Math.random() * 900),
      createdAt: new Date().toISOString(),
      status: 'pending',
    };

    setReservations((prev) => [newRes, ...prev]);
    saveReservationToFirestore(newRes); // Synchronize new reservation request to Firestore database
    addToast('Reservation requested! Status: PENDING CONFIRMATION', 'info');
  };

  const handleUpdateReservationStatus = (id: string, status: Reservation['status']) => {
    setReservations((prev) => {
      const updated = prev.map((res) => {
        if (res.id === id) {
          const updatedRes = { ...res, status };
          saveReservationToFirestore(updatedRes).catch((err) => {
            console.error('Error syncing updated reservation:', err);
          });
          return updatedRes;
        }
        return res;
      });
      return updated;
    });
    addToast(`Reservation status updated to ${status.toUpperCase()}`, 'success');
  };

  const handleUpdateCeremonyRates = (newRates: CeremonyRatesConfig) => {
    setCeremonyRates(newRates);
    saveCeremonyRatesToFirestore(newRates).catch((err) => {
      console.error('Error saving ceremony rates to Firestore:', err);
    });
    addToast('Ceremony Pricing Rates updated successfully by Admin.', 'success');
  };

  const handleAddFeedback = (feedData: Omit<Feedback, 'id' | 'createdAt'>) => {
    const newFeed: Feedback = {
      ...feedData,
      id: 'F-' + Math.floor(100 + Math.random() * 900),
      createdAt: new Date().toISOString(),
    };

    setFeedbacks((prev) => [newFeed, ...prev]);
    saveFeedbackToFirestore(newFeed); // Synchronize feedback review to Firestore database
    addToast('Thank you for rating Kee\'ol Restaurant!', 'success');
  };

  // -------------------------------------------------------------
  // STAFF PORTAL CALLBACKS
  // -------------------------------------------------------------
  const handleUpdateOrderStatus = (orderId: string, status: Order['status']) => {
    setOrders((prev) => {
      const match = prev.find((o) => o.id === orderId);
      if (match && status === 'completed' && match.status !== 'completed') {
        deductRecipeIngredients(match.items);
      }
      const updated = prev.map((o) => (o.id === orderId ? { ...o, status } : o));
      const updatedMatch = updated.find((o) => o.id === orderId);
      if (updatedMatch) {
        saveOrderToFirestore(updatedMatch);
      }
      return updated;
    });
    addToast(`Order #${orderId} status updated to ${status.toUpperCase()}!`, 'info');
  };

  const handleToggleMenuStock = (itemId: string) => {
    setMenuItems((prev) =>
      prev.map((item) => {
        if (item.id === itemId) {
          const nextStock = item.stock > 0 ? 0 : 25;
          return { ...item, stock: nextStock };
        }
        return item;
      })
    );
    addToast('Menu item availability toggled!', 'info');
  };

  const handleUpdateIngredientStock = (id: string, newQty: number) => {
    setIngredients((prev) => {
      const updated = prev.map((ing) => (ing.id === id ? { ...ing, quantity: newQty } : ing));
      const match = updated.find((ing) => ing.id === id);
      if (match) {
        saveIngredientToFirestore(match);
      }
      return updated;
    });
    addToast('Raw ingredient quantity synchronized.', 'success');
  };

  const handleAddIngredient = (newIng: Omit<IngredientStock, 'id'>) => {
    const id = 'i' + (ingredients.length + 1) + '-' + Math.floor(100 + Math.random() * 900);
    const ingredient: IngredientStock = {
      ...newIng,
      id,
    };
    setIngredients((prev) => {
      const updated = [...prev, ingredient];
      saveIngredientToFirestore(ingredient);
      return updated;
    });
    addToast(`Ingredient "${newIng.name}" added successfully to stock profiling!`, 'success');
  };

  const handleDeleteIngredient = async (id: string) => {
    setIngredients((prev) => prev.filter((i) => i.id !== id));
    try {
      await deleteIngredientFromFirestore(id);
    } catch (e) {
      console.error('Failed to delete ingredient from Firestore:', e);
    }
    addToast(`Ingredient profile deleted from registry.`, 'info');
  };

  const handleUpdateIngredientDetails = (id: string, updatedDetails: Partial<IngredientStock>) => {
    setIngredients((prev) => {
      const updated = prev.map((ing) => (ing.id === id ? { ...ing, ...updatedDetails } : ing));
      const match = updated.find((ing) => ing.id === id);
      if (match) {
        saveIngredientToFirestore(match);
      }
      return updated;
    });
    addToast('Ingredient profile configuration updated.', 'success');
  };

  // -------------------------------------------------------------
  // MASTER OPERATIONS FOR DATA CONTROL (F-ADM-03)
  // -------------------------------------------------------------
  const handleClearAllData = async (type: 'menu' | 'orders' | 'reservations' | 'feedbacks' | 'ingredients') => {
    if (type === 'menu') {
      try {
        for (const item of menuItems) {
          await deleteMenuItemFromFirestore(item.id);
        }
      } catch (e) { console.error(e); }
      setMenuItems([]);
      addToast('All Menu Items removed from database.', 'warn');
    } else if (type === 'orders') {
      try {
        for (const o of orders) {
          await deleteOrderFromFirestore(o.id);
        }
      } catch (e) { console.error(e); }
      setOrders([]);
      addToast('All Orders removed from database.', 'warn');
    } else if (type === 'reservations') {
      try {
        for (const r of reservations) {
          await deleteReservationFromFirestore(r.id);
        }
      } catch (e) { console.error(e); }
      setReservations([]);
      addToast('All Reservations removed from database.', 'warn');
    } else if (type === 'feedbacks') {
      try {
        for (const f of feedbacks) {
          await deleteFeedbackFromFirestore(f.id);
        }
      } catch (e) { console.error(e); }
      setFeedbacks([]);
      addToast('All Feedbacks removed from database.', 'warn');
    } else if (type === 'ingredients') {
      try {
        for (const i of ingredients) {
          await deleteIngredientFromFirestore(i.id);
        }
      } catch (e) { console.error(e); }
      setIngredients([]);
      addToast('All Ingredients removed from database.', 'warn');
    }
  };

  const handleRestoreMockData = async (type: 'menu' | 'orders' | 'reservations' | 'feedbacks' | 'ingredients') => {
    if (type === 'menu') {
      // Clear first
      try {
        for (const item of menuItems) {
          await deleteMenuItemFromFirestore(item.id);
        }
      } catch (e) { console.error(e); }
      for (const item of INITIAL_MENU) {
        await saveMenuItemToFirestore(item);
      }
      setMenuItems(INITIAL_MENU);
      addToast('Restored default menu mock data!', 'success');
    } else if (type === 'orders') {
      try {
        for (const o of orders) {
          await deleteOrderFromFirestore(o.id);
        }
      } catch (e) { console.error(e); }
      for (const o of INITIAL_ORDERS) {
        await saveOrderToFirestore(o);
      }
      setOrders(INITIAL_ORDERS);
      addToast('Restored default orders mock data!', 'success');
    } else if (type === 'reservations') {
      try {
        for (const r of reservations) {
          await deleteReservationFromFirestore(r.id);
        }
      } catch (e) { console.error(e); }
      setReservations([]);
      addToast('Cleared reservations (starts clean)!', 'success');
    } else if (type === 'feedbacks') {
      try {
        for (const f of feedbacks) {
          await deleteFeedbackFromFirestore(f.id);
        }
      } catch (e) { console.error(e); }
      for (const f of INITIAL_FEEDBACK) {
        await saveFeedbackToFirestore(f);
      }
      setFeedbacks(INITIAL_FEEDBACK);
      addToast('Restored default feedback mock data!', 'success');
    } else if (type === 'ingredients') {
      try {
        for (const i of ingredients) {
          await deleteIngredientFromFirestore(i.id);
        }
      } catch (e) { console.error(e); }
      for (const i of INITIAL_INGREDIENTS) {
        await saveIngredientToFirestore(i);
      }
      setIngredients(INITIAL_INGREDIENTS);
      addToast('Restored default ingredients mock data!', 'success');
    }
  };

  const handleAddMenuItem = async (itemData: Omit<MenuItem, 'id'>) => {
    const id = 'm-' + Math.floor(1000 + Math.random() * 9000);
    const newItem: MenuItem = {
      ...itemData,
      id,
    };
    setMenuItems((prev) => [...prev, newItem]);
    await saveMenuItemToFirestore(newItem);
    addToast(`Menu Item "${newItem.name}" added successfully!`, 'success');
  };

  const handleDeleteMenuItem = async (id: string) => {
    setMenuItems((prev) => prev.filter(item => item.id !== id));
    await deleteMenuItemFromFirestore(id);
    addToast('Menu Item removed from database.', 'info');
  };

  const handleDeleteOrder = async (id: string) => {
    setOrders((prev) => prev.filter(o => o.id !== id));
    await deleteOrderFromFirestore(id);
    addToast(`Order #${id} deleted.`, 'info');
  };

  const handleDeleteReservation = async (id: string) => {
    setReservations((prev) => prev.filter(r => r.id !== id));
    await deleteReservationFromFirestore(id);
    addToast(`Reservation #${id} deleted.`, 'info');
  };

  const handleDeleteFeedback = async (id: string) => {
    setFeedbacks((prev) => prev.filter(f => f.id !== id));
    await deleteFeedbackFromFirestore(id);
    addToast(`Feedback review deleted.`, 'info');
  };

  const handleAddMockOrder = async (orderData: Omit<Order, 'id' | 'createdAt'>) => {
    const id = 'K-' + Math.floor(1000 + Math.random() * 9000);
    const newOrder: Order = {
      ...orderData,
      id,
      createdAt: new Date().toISOString(),
    };
    setOrders((prev) => [newOrder, ...prev]);
    await saveOrderToFirestore(newOrder);
    addToast(`Mock Order #${id} generated!`, 'success');
  };

  const handleAddMockReservation = async (resData: Omit<Reservation, 'id' | 'createdAt' | 'status'>) => {
    const id = 'R-' + Math.floor(100 + Math.random() * 900);
    const newRes: Reservation = {
      ...resData,
      id,
      createdAt: new Date().toISOString(),
      status: 'confirmed',
    };
    setReservations((prev) => [newRes, ...prev]);
    await saveReservationToFirestore(newRes);
    addToast(`Mock Reservation #${id} created!`, 'success');
  };

  const handleAddMockFeedback = async (feedData: Omit<Feedback, 'id' | 'createdAt'>) => {
    const id = 'F-' + Math.floor(100 + Math.random() * 900);
    const newFeed: Feedback = {
      ...feedData,
      id,
      createdAt: new Date().toISOString(),
    };
    setFeedbacks((prev) => [newFeed, ...prev]);
    await saveFeedbackToFirestore(newFeed);
    addToast(`Mock Feedback from ${newFeed.name} added!`, 'success');
  };

  const handleAddWastage = (entry: Omit<WastageEntry, 'id' | 'createdAt' | 'costLoss'>) => {
    const targetIng = ingredients.find((i) => i.id === entry.ingredientId);
    const lossCost = targetIng ? entry.amount * targetIng.costPerUnit : 0;

    const newWastage: WastageEntry = {
      ...entry,
      id: 'W-' + Math.floor(100 + Math.random() * 900),
      createdAt: new Date().toISOString(),
      costLoss: lossCost,
    };

    setWastageLog((prev) => [newWastage, ...prev]);
    
    // Deduct stock due to waste
    if (targetIng) {
      handleUpdateIngredientStock(entry.ingredientId, Math.max(0, targetIng.quantity - entry.amount));
    }
    
    addToast(`Wastage registered! Material Loss: -$${lossCost.toFixed(2)}`, 'warn');
  };

  const handleStartShift = (cashier: string, startAmt: number) => {
    const newShift: ShiftLog = {
      id: 'S-' + Math.floor(100 + Math.random() * 900),
      cashierName: cashier,
      startTime: new Date().toISOString(),
      startCash: startAmt,
      status: 'open',
    };
    setShiftLog(newShift);
    addToast(`Locked shift opened by ${cashier}!`, 'success');
  };

  const handleEndShift = (expectedGain: number, actualAmt: number) => {
    if (!shiftLog) return;
    
    const expectedTotal = shiftLog.startCash + expectedGain;
    const variance = actualAmt - expectedTotal;

    setShiftLog(null); // Close shift
    addToast(`Session closed. Drawer Variance: $${variance.toFixed(2)} (${variance === 0 ? 'CLEAN' : variance > 0 ? 'SURPLUS' : 'DEFICIT'})`, variance === 0 ? 'success' : 'warn');
  };

  // Scroll Helper
  const scrollToSection = (id: string) => {
    // Switch to customer storefront first if in staff portal
    setUserRole('customer');
    setTimeout(() => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }, 150);
  };

  // Find active customer order for live tracking panel (F-CUST-07)
  const activeCustomerOrder = orders.find(
    (o) => o.status !== 'completed' && o.customerName !== 'Counter Walk-In'
  ) || null;

  return (
    <div className={`bg-[#fbf9f1] min-h-screen text-[#1e3f32] font-sans antialiased selection:bg-[#f5c249] selection:text-[#1e3f32] transition-colors duration-700 ${isNightActive ? 'night bg-[#0c1511]' : ''}`}>
      
      {/* Dynamic Slide Toasts notifications (F-INV-03 alerts) */}
      <div className="fixed top-20 right-4 z-50 flex flex-col gap-2 max-w-sm pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`px-4 py-3.5 rounded-2xl border-2 shadow-lg font-mono text-xs font-black uppercase flex items-center gap-2.5 pointer-events-auto animate-bounce ${
              toast.type === 'success'
                ? 'bg-[#2b5a47] border-[#1e3f32] text-white'
                : toast.type === 'warn'
                ? 'bg-[#d94e34] border-[#1e3f32] text-white'
                : 'bg-[#f5c249] border-[#1e3f32] text-[#1e3f32]'
            }`}
          >
            {toast.type === 'success' ? (
              <Check size={16} />
            ) : (
              <AlertCircle size={16} className={toast.type === 'warn' ? 'animate-pulse' : ''} />
            )}
            <span>{toast.message}</span>
          </div>
        ))}
      </div>

      {/* Main Top Navigation bar */}
      <Navbar
        cartCount={cart.reduce((sum, item) => sum + item.quantity, 0)}
        onOpenCart={() => setIsCartOpen(true)}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        userRole={userRole}
        setUserRole={setUserRole}
        scrollToSection={scrollToSection}
        currentUser={currentUser}
        onOpenAuth={() => setIsAuthOpen(true)}
        onLogout={async () => {
          try {
            await signOut(auth);
          } catch (e) {
            console.error('Firebase signOut error:', e);
          }
          setCurrentUser(null);
          setUserRole('customer');
          addToast('Logged out successfully.', 'info');
        }}
        onOpenProfile={() => setIsProfileOpen(true)}
        themeMode={themeMode}
        setThemeMode={setThemeMode}
        isNightActive={isNightActive}
        cartChannel={cartChannel}
        setCartChannel={setCartChannel}
        addToast={addToast}
        onOpenQRMenu={() => setIsQRMenuOpen(true)}
      />

      {/* ============================================== */}
      {/* ROLE SWITCHED VIEWPORTS */}
      {/* ============================================== */}
      {userRole === 'customer' ? (
        <main className="animate-fade-in">
          {/* Hero slider */}
          <Hero
            onReserveClick={() => scrollToSection('reservations-section')}
            onExploreClick={() => scrollToSection('menu-section')}
          />

          {/* Real-time Order Tracking Telemetry (Only displays if customer has an active order) */}
          {activeCustomerOrder && (
            <div className="max-w-7xl mx-auto px-4 md:px-8 mt-10">
              <OrderTracker
                activeOrder={activeCustomerOrder}
                onAdvanceStatus={() => {
                  const currentStatus = activeCustomerOrder.status;
                  const nextStatusMap: Record<Order['status'], Order['status']> = {
                    placed: 'preparing',
                    preparing: 'ready',
                    ready: 'completed',
                    completed: 'completed',
                  };
                  handleUpdateOrderStatus(activeCustomerOrder.id, nextStatusMap[currentStatus]);
                }}
                onClearOrder={() => {
                  handleUpdateOrderStatus(activeCustomerOrder.id, 'completed');
                }}
              />
            </div>
          )}

          {/* Interactive Menu Explorer with dynamic stock indices */}
          <MenuExplorer
            menuItems={menuItems}
            onSelectItem={handleSelectItem}
            onAddToCartDirectly={handleAddToCartDirectly}
            favoriteItemIds={favoriteItemIds}
            onToggleFavorite={toggleFavorite}
          />

          {/* Online reservation system matching BunBite layout */}
          <ReservationSection
            onAddReservation={handleAddReservation}
            reservations={reservations}
            currentUser={currentUser}
            ceremonyRates={ceremonyRates}
          />

          {/* Interactive city map and branch finders */}
          <LocationsSection />

          {/* Customer Reviews form & testimonals */}
          <FeedbackSection
            feedbacks={feedbacks}
            onAddFeedback={handleAddFeedback}
          />

          {/* Stylized Brand Footer */}
          <footer className="bg-[#1e3f32] text-[#fbf9f1] border-t-4 border-[#1e3f32] py-12 px-4 md:px-8 text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(#f5c249_1px,transparent_1px)] [background-size:20px_20px] opacity-[0.03]"></div>
            
            <div className="max-w-7xl mx-auto grid md:grid-cols-3 gap-8 relative z-10 text-left items-center md:items-start">
              
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className="bg-white/10 text-[#f5c249] p-2 rounded-xl">
                    <Utensils size={18} />
                  </span>
                  <span className="font-display font-black text-xl text-white tracking-tight">KEE'OL KITCHEN</span>
                </div>
                <p className="text-xs text-[#fbf9f1]/70 leading-relaxed font-sans max-w-xs">
                  Savor the ultimate double smashed configurations crafted by certified culinary artisans. Fully authorized role checkout tracking.
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="font-display font-black text-sm text-[#f5c249] uppercase tracking-wider">SECURED VERIFIED WORKSPACE</h4>
                <div className="flex items-center gap-2 text-xs text-white/80 font-mono">
                  <ShieldCheck size={16} className="text-[#2b5a47] fill-white" />
                  <span>F-ADM-01 ROLE ACCESS PROTECTION</span>
                </div>
                <p className="text-[11px] text-white/50 leading-normal max-w-xs font-sans">
                  All transaction rows, recipe deductions, and shift cash logs are preserved inside local sandbox sessions.
                </p>
              </div>

              <div className="space-y-3 text-left md:text-right">
                <h4 className="font-display font-black text-sm text-[#f5c249] uppercase tracking-wider">KEE'OL PLATFORMS</h4>
                <p className="text-xs text-[#fbf9f1]/70 font-mono">© June 2026 Kee'ol Restaurant • All Rights Reserved</p>
                <div className="flex justify-start md:justify-end gap-3 text-xs text-[#f5c249]">
                  <span className="hover:underline cursor-pointer">Terms of Service</span>
                  <span>•</span>
                  <span className="hover:underline cursor-pointer">Privacy Policy</span>
                </div>
              </div>

            </div>
          </footer>
        </main>
      ) : (
        // Render Staff portals
        <StaffDashboard
          userRole={userRole as any}
          orders={orders}
          onUpdateOrderStatus={handleUpdateOrderStatus}
          menuItems={menuItems}
          onToggleMenuStock={handleToggleMenuStock}
          ingredients={ingredients}
          onUpdateIngredientStock={handleUpdateIngredientStock}
          onAddIngredient={handleAddIngredient}
          onDeleteIngredient={handleDeleteIngredient}
          onUpdateIngredientDetails={handleUpdateIngredientDetails}
          wastageLog={wastageLog}
          onAddWastage={handleAddWastage}
          shiftLog={shiftLog}
          onStartShift={handleStartShift}
          onEndShift={handleEndShift}
          feedbacks={feedbacks}
          reservations={reservations}
          onUpdateReservationStatus={handleUpdateReservationStatus}
          ceremonyRates={ceremonyRates}
          onUpdateCeremonyRates={handleUpdateCeremonyRates}
          onClearAllData={handleClearAllData}
          onRestoreMockData={handleRestoreMockData}
          onAddMenuItem={handleAddMenuItem}
          onDeleteMenuItem={handleDeleteMenuItem}
          onDeleteOrder={handleDeleteOrder}
          onDeleteReservation={handleDeleteReservation}
          onDeleteFeedback={handleDeleteFeedback}
          onAddMockOrder={handleAddMockOrder}
          onAddMockReservation={handleAddMockReservation}
          onAddMockFeedback={handleAddMockFeedback}
        />
      )}

      {/* ============================================== */}
      {/* INTERACTIVE FLOATING CONFIGURATOR MODALS */}
      {/* ============================================== */}
      {activeConfigItem && (
        <Configurators
          item={activeConfigItem}
          onClose={() => setActiveConfigItem(null)}
          onAddToCart={handleAddCustomizedToCart}
        />
      )}

      {/* ============================================== */}
      {/* CUSTOMER SHOPPING CART AND CHECKOUT MODAL */}
      {/* ============================================== */}
      <AnimatePresence>
        {isCartOpen && (
          <CartModal
            cart={cart}
            onClose={() => setIsCartOpen(false)}
            onUpdateQuantity={handleUpdateCartQuantity}
            onRemoveItem={handleRemoveCartItem}
            onPlaceOrder={handlePlaceOrder}
            currentUser={currentUser}
            initialChannel={cartChannel}
            onChangeChannel={setCartChannel}
          />
        )}
      </AnimatePresence>

      {/* ============================================== */}
      {/* CUSTOMER AUTHENTICATION LOGIN/SIGNUP MODAL */}
      {/* ============================================== */}
      {isAuthOpen && (
        <AuthModal
          onClose={() => setIsAuthOpen(false)}
          onLoginSuccess={(user) => {
            setCurrentUser(user);
            setUserRole(user.role);
            addToast(`Welcome back, ${user.name}!`, 'success');
          }}
        />
      )}

      {/* ============================================== */}
      {/* CUSTOMER PROFILE AND ORDER HISTORY MODAL */}
      {/* ============================================== */}
      {isProfileOpen && (
        <CustomerProfileModal
          onClose={() => setIsProfileOpen(false)}
          currentUser={currentUser}
          orders={orders}
          menuItems={menuItems}
          onReorderItems={handleReorderItems}
          onCloseAndOpenCart={() => {
            setIsProfileOpen(false);
            setIsCartOpen(true);
          }}
          reservations={reservations}
          onUpdateReservationStatus={handleUpdateReservationStatus}
          onUpdateUser={setCurrentUser}
          favoriteItemIds={favoriteItemIds}
          onToggleFavorite={toggleFavorite}
        />
      )}

      {/* ============================================== */}
      {/* FRONT-DESK DIGITAL QR CODE MENU MODAL */}
      {/* ============================================== */}
      <QRMenuModal
        isOpen={isQRMenuOpen}
        onClose={() => setIsQRMenuOpen(false)}
        onScanSuccess={handleQRMenuScanSuccess}
      />

      {/* ============================================== */}
      {/* CBE / TELEBIRR PAYMENT REDIRECTION MODAL */}
      {/* ============================================== */}
      <AnimatePresence>
        {redirectingPayment && (
          <PaymentRedirectModal
            method={redirectingPayment.method}
            amount={redirectingPayment.amount}
            orderId={redirectingPayment.orderId}
            onClose={() => {
              setRedirectingPayment(null);
              addToast(`🎉 Payment request complete! Tracking order #${redirectingPayment.orderId} progress.`, 'success');
            }}
          />
        )}
      </AnimatePresence>

    </div>
  );
}
