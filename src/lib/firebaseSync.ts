import { 
  collection, 
  doc, 
  setDoc, 
  getDocs, 
  addDoc, 
  query, 
  orderBy,
  updateDoc,
  getDoc,
  deleteDoc
} from 'firebase/firestore';
import { db, auth } from './firebase';
import { Order, Reservation, Feedback, IngredientStock, UserAccount, CeremonyRatesConfig, MenuItem } from '../types';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid || null,
      email: auth.currentUser?.email || null,
      emailVerified: auth.currentUser?.emailVerified || null,
      isAnonymous: auth.currentUser?.isAnonymous || null,
      tenantId: auth.currentUser?.tenantId || null,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

function cleanUndefinedFields<T extends object>(obj: T): T {
  const result = { ...obj } as any;
  Object.keys(result).forEach((key) => {
    if (result[key] === undefined) {
      delete result[key];
    } else if (result[key] !== null && typeof result[key] === 'object' && !Array.isArray(result[key])) {
      result[key] = cleanUndefinedFields(result[key]);
    }
  });
  return result;
}

// Synchronize orders to Firestore
export async function saveOrderToFirestore(order: Order): Promise<void> {
  const path = `orders/${order.id}`;
  try {
    const docRef = doc(db, 'orders', order.id);
    const cleaned = cleanUndefinedFields({
      ...order,
      createdAt: order.createdAt || new Date().toISOString()
    });
    await setDoc(docRef, cleaned);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadOrdersFromFirestore(): Promise<Order[]> {
  const path = 'orders';
  try {
    const querySnapshot = await getDocs(collection(db, 'orders'));
    const fetchedOrders: Order[] = [];
    querySnapshot.forEach((doc) => {
      fetchedOrders.push(doc.data() as Order);
    });
    return fetchedOrders;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
    return [];
  }
}

// Synchronize reservations to Firestore
export async function saveReservationToFirestore(reservation: Reservation): Promise<void> {
  const path = `reservations/${reservation.id}`;
  try {
    const docRef = doc(db, 'reservations', reservation.id);
    await setDoc(docRef, cleanUndefinedFields(reservation));
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadReservationsFromFirestore(): Promise<Reservation[]> {
  const path = 'reservations';
  try {
    const querySnapshot = await getDocs(collection(db, 'reservations'));
    const fetchedReservations: Reservation[] = [];
    querySnapshot.forEach((doc) => {
      fetchedReservations.push(doc.data() as Reservation);
    });
    return fetchedReservations;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
    return [];
  }
}

// Synchronize ceremony rates settings to Firestore
export async function saveCeremonyRatesToFirestore(config: CeremonyRatesConfig): Promise<void> {
  const path = 'settings/ceremonies_config';
  try {
    const docRef = doc(db, 'settings', 'ceremonies_config');
    await setDoc(docRef, cleanUndefinedFields(config));
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadCeremonyRatesFromFirestore(): Promise<CeremonyRatesConfig | null> {
  const path = 'settings/ceremonies_config';
  try {
    const docRef = doc(db, 'settings', 'ceremonies_config');
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data() as CeremonyRatesConfig;
    }
    return null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
    return null;
  }
}

// Synchronize feedback to Firestore
export async function saveFeedbackToFirestore(feedback: Feedback): Promise<void> {
  const path = `feedbacks/${feedback.id}`;
  try {
    const docRef = doc(db, 'feedbacks', feedback.id);
    await setDoc(docRef, cleanUndefinedFields(feedback));
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadFeedbacksFromFirestore(): Promise<Feedback[]> {
  const path = 'feedbacks';
  try {
    const querySnapshot = await getDocs(collection(db, 'feedbacks'));
    const fetchedFeedbacks: Feedback[] = [];
    querySnapshot.forEach((doc) => {
      fetchedFeedbacks.push(doc.data() as Feedback);
    });
    return fetchedFeedbacks;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
    return [];
  }
}

// Synchronize ingredients/stock to Firestore
export async function saveIngredientToFirestore(ingredient: IngredientStock): Promise<void> {
  const path = `ingredients/${ingredient.id}`;
  try {
    const docRef = doc(db, 'ingredients', ingredient.id);
    await setDoc(docRef, cleanUndefinedFields(ingredient));
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadIngredientsFromFirestore(): Promise<IngredientStock[]> {
  const path = 'ingredients';
  try {
    const querySnapshot = await getDocs(collection(db, 'ingredients'));
    const fetchedIngredients: IngredientStock[] = [];
    querySnapshot.forEach((doc) => {
      fetchedIngredients.push(doc.data() as IngredientStock);
    });
    return fetchedIngredients;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
    return [];
  }
}

// Bulk seed helper (if Firestore is empty, populate with initial data)
export async function seedFirestoreIfEmpty(
  initialOrders: Order[],
  initialIngredients: IngredientStock[],
  initialFeedback: Feedback[]
): Promise<void> {
  try {
    // 1. Check & seed ingredients
    const ingSnapshot = await getDocs(collection(db, 'ingredients'));
    if (ingSnapshot.empty) {
      console.log('Seeding initial ingredients to Firestore...');
      for (const ing of initialIngredients) {
        await saveIngredientToFirestore(ing);
      }
    }

    // 2. Check & seed feedback
    const fbSnapshot = await getDocs(collection(db, 'feedbacks'));
    if (fbSnapshot.empty) {
      console.log('Seeding initial feedbacks to Firestore...');
      for (const fb of initialFeedback) {
        await saveFeedbackToFirestore(fb);
      }
    }

    // 3. Check & seed orders
    const ordSnapshot = await getDocs(collection(db, 'orders'));
    if (ordSnapshot.empty) {
      console.log('Seeding initial orders to Firestore...');
      for (const ord of initialOrders) {
        await saveOrderToFirestore(ord);
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'seed');
  }
}

// Bulk ingredients saver helper
export async function saveIngredientsListToFirestore(ingredients: IngredientStock[]): Promise<void> {
  try {
    for (const ing of ingredients) {
      await saveIngredientToFirestore(ing);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'ingredients-list');
  }
}

// User accounts sync functions
export async function saveUserToFirestore(user: UserAccount): Promise<void> {
  const path = `users/${user.uid}`;
  try {
    const docRef = doc(db, 'users', user.uid);
    const cleaned = cleanUndefinedFields({
      ...user,
      createdAt: user.createdAt || new Date().toISOString()
    });
    await setDoc(docRef, cleaned, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function getUserFromFirestore(uid: string): Promise<UserAccount | null> {
  const path = `users/${uid}`;
  try {
    const docRef = doc(db, 'users', uid);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data() as UserAccount;
    }
    return null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
    return null;
  }
}

export async function loadUsersFromFirestore(): Promise<UserAccount[]> {
  const path = 'users';
  try {
    const querySnapshot = await getDocs(collection(db, 'users'));
    const fetchedUsers: UserAccount[] = [];
    querySnapshot.forEach((doc) => {
      fetchedUsers.push(doc.data() as UserAccount);
    });
    return fetchedUsers;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
    return [];
  }
}

// DELETE INDIVIDUAL ELEMENTS FROM FIRESTORE
export async function deleteOrderFromFirestore(id: string): Promise<void> {
  const path = `orders/${id}`;
  try {
    const docRef = doc(db, 'orders', id);
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function deleteReservationFromFirestore(id: string): Promise<void> {
  const path = `reservations/${id}`;
  try {
    const docRef = doc(db, 'reservations', id);
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function deleteFeedbackFromFirestore(id: string): Promise<void> {
  const path = `feedbacks/${id}`;
  try {
    const docRef = doc(db, 'feedbacks', id);
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function deleteIngredientFromFirestore(id: string): Promise<void> {
  const path = `ingredients/${id}`;
  try {
    const docRef = doc(db, 'ingredients', id);
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// MENU ITEMS SYNC & DELETION FOR FIRESTORE
export async function saveMenuItemToFirestore(item: MenuItem): Promise<void> {
  const path = `menu_items/${item.id}`;
  try {
    const docRef = doc(db, 'menu_items', item.id);
    await setDoc(docRef, cleanUndefinedFields(item));
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadMenuItemsFromFirestore(): Promise<MenuItem[]> {
  const path = 'menu_items';
  try {
    const querySnapshot = await getDocs(collection(db, 'menu_items'));
    const fetchedItems: MenuItem[] = [];
    querySnapshot.forEach((doc) => {
      fetchedItems.push(doc.data() as MenuItem);
    });
    return fetchedItems;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
    return [];
  }
}

export async function deleteMenuItemFromFirestore(id: string): Promise<void> {
  const path = `menu_items/${id}`;
  try {
    const docRef = doc(db, 'menu_items', id);
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
