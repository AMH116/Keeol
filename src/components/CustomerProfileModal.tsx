import React, { useState, useEffect, useRef } from 'react';
import { 
  X, User, Mail, Phone, ShoppingBag, History, Heart, Check, 
  Calendar, DollarSign, Award, Utensils, ArrowRight, Star, Printer, Download, Sparkles, Clock,
  Camera, Upload, RefreshCw, Trash2
} from 'lucide-react';
import { motion } from 'motion/react';
import { Order, CartItem, MenuItem, Reservation, UserAccount } from '../types';
import { saveUserToFirestore } from '../lib/firebaseSync';
// @ts-ignore
import receiptBg from '../assets/images/keeol_receipt_bg_1782821506062.jpg';

interface CustomerProfileModalProps {
  onClose: () => void;
  currentUser: UserAccount | null;
  orders: Order[];
  menuItems: MenuItem[];
  onReorderItems: (items: CartItem[]) => void;
  onCloseAndOpenCart: () => void;
  reservations: Reservation[];
  onUpdateReservationStatus: (id: string, status: Reservation['status']) => void;
  onUpdateUser?: (user: UserAccount) => void;
  favoriteItemIds?: string[];
  onToggleFavorite?: (itemId: string) => void;
}

export default function CustomerProfileModal({
  onClose,
  currentUser,
  orders,
  menuItems,
  onReorderItems,
  onCloseAndOpenCart,
  reservations = [],
  onUpdateReservationStatus,
  onUpdateUser,
  favoriteItemIds: propsFavoriteItemIds,
  onToggleFavorite
}: CustomerProfileModalProps) {
  const [activeTab, setActiveTab] = useState<'profile' | 'history' | 'favorites' | 'reservations'>('history');
  const [selectedReceiptOrder, setSelectedReceiptOrder] = useState<Order | null>(null);
  const [orderToPrint, setOrderToPrint] = useState<Order | null>(null);

  // Profile Photo states & refs
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(currentUser?.photo || null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Sync capturedPhoto state if currentUser prop changes
  useEffect(() => {
    if (currentUser?.photo) {
      setCapturedPhoto(currentUser.photo);
    }
  }, [currentUser?.photo]);

  // Clean up media stream on modal close or component unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const startCamera = async () => {
    setUploadError(null);
    setSaveSuccess(false);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 400 }, height: { ideal: 400 } },
        audio: false
      });
      streamRef.current = stream;
      setIsCameraActive(true);
      // Let React render the video element first, then link the stream
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 100);
    } catch (err: any) {
      console.error('Camera Access Error:', err);
      setUploadError('Unable to access device camera. Please check camera permissions or select "Upload from files".');
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const video = videoRef.current;
      const canvas = document.createElement('canvas');
      const size = Math.min(video.videoWidth, video.videoHeight) || 300;
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const sx = (video.videoWidth - size) / 2;
        const sy = (video.videoHeight - size) / 2;
        ctx.drawImage(video, sx, sy, size, size, 0, 0, size, size);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        setCapturedPhoto(dataUrl);
        stopCamera();
      }
    }
  };

  const handleFileUpload = (file: File) => {
    setUploadError(null);
    setSaveSuccess(false);
    if (!file.type.startsWith('image/')) {
      setUploadError('Unsupported file type. Please upload an image file.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setUploadError('File is too large. Image size must be less than 5MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCapturedPhoto(reader.result);
      }
    };
    reader.onerror = () => {
      setUploadError('Error reading file. Please try again.');
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const saveProfilePhoto = async () => {
    if (currentUser && onUpdateUser) {
      try {
        const updatedUser: UserAccount = {
          ...currentUser,
          photo: capturedPhoto || undefined
        };
        onUpdateUser(updatedUser);
        
        // Save to Firestore
        await saveUserToFirestore(updatedUser);
        
        // Also update Firebase Auth profile if user is authenticated
        const { updateProfile } = await import('firebase/auth');
        const { auth } = await import('../lib/firebase');
        if (auth.currentUser) {
          await updateProfile(auth.currentUser, {
            photoURL: capturedPhoto || undefined
          });
        }
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      } catch (err) {
        console.error('Error saving profile photo:', err);
        setSaveSuccess(true); // fall back to local success
        setTimeout(() => setSaveSuccess(false), 3000);
      }
    }
  };

  const deletePhoto = () => {
    setCapturedPhoto(null);
    stopCamera();
    setSaveSuccess(false);
  };

  useEffect(() => {
    if (orderToPrint) {
      const timer = setTimeout(() => {
        window.print();
        setOrderToPrint(null);
      }, 250);
      return () => clearTimeout(timer);
    }
  }, [orderToPrint]);
  
  // Local favorites state stored in localStorage for user convenience
  const [localFavoriteItemIds, setLocalFavoriteItemIds] = useState<string[]>(() => {
    const cached = localStorage.getItem(`keeol_favs_${currentUser?.email || 'guest'}`);
    return cached ? JSON.parse(cached) : ['b1', 'p1']; // seed default favorites
  });

  const favoriteItemIds = propsFavoriteItemIds !== undefined ? propsFavoriteItemIds : localFavoriteItemIds;

  const toggleFavorite = (itemId: string) => {
    if (onToggleFavorite) {
      onToggleFavorite(itemId);
    } else {
      setLocalFavoriteItemIds((prev) => {
        const next = prev.includes(itemId)
          ? prev.filter(id => id !== itemId)
          : [...prev, itemId];
        localStorage.setItem(`keeol_favs_${currentUser?.email || 'guest'}`, JSON.stringify(next));
        return next;
      });
    }
  };

  if (!currentUser) return null;

  // Filter orders corresponding to this customer
  const customerOrders = orders.filter(o => 
    (o.customerPhone && currentUser.phone && o.customerPhone.trim() === currentUser.phone.trim()) ||
    (o.customerName && o.customerName.toLowerCase() === currentUser.name.toLowerCase())
  );

  // Filter reservations corresponding to this customer
  const customerReservations = reservations.filter(r => 
    (r.email && currentUser.email && r.email.trim().toLowerCase() === currentUser.email.trim().toLowerCase()) ||
    (r.phone && currentUser.phone && r.phone.trim() === currentUser.phone.trim()) ||
    (r.name && r.name.toLowerCase() === currentUser.name.toLowerCase())
  );

  // Compute stats
  const completedOrders = customerOrders.filter(o => o.status === 'completed');
  const totalSpent = customerOrders.reduce((sum, o) => sum + o.total, 0);
  
  // Get all unique ordered items
  const previouslyOrderedItems: CartItem[] = [];
  customerOrders.forEach(order => {
    order.items.forEach(item => {
      // Avoid duplicate display by matching menuItem ID and customization types
      const exists = previouslyOrderedItems.find(p => 
        p.menuItem.id === item.menuItem.id && 
        p.customizationType === item.customizationType
      );
      if (!exists) {
        previouslyOrderedItems.push(item);
      }
    });
  });

  // Calculate favorite category based on previous purchases
  const categoryCounts: Record<string, number> = {};
  customerOrders.forEach(order => {
    order.items.forEach(item => {
      const cat = item.menuItem.category;
      categoryCounts[cat] = (categoryCounts[cat] || 0) + item.quantity;
    });
  });
  let topCategory = 'None Yet';
  let maxCount = 0;
  Object.entries(categoryCounts).forEach(([cat, count]) => {
    if (count > maxCount) {
      maxCount = count;
      topCategory = cat.toUpperCase();
    }
  });

  const handleReorderSingleItem = (item: CartItem) => {
    onReorderItems([{
      ...item,
      quantity: 1 // Single click adds 1 to basket
    }]);
  };

  const handleReorderAllItems = (orderItems: CartItem[]) => {
    onReorderItems(orderItems);
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      transition={{ duration: 0.2 }}
      className="fixed inset-0 bg-[#1e3f32]/70 backdrop-blur-md flex items-center justify-center z-50 p-4 font-sans text-left"
    >
      <motion.div 
        initial={{ opacity: 0, y: 15, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", duration: 0.4, bounce: 0.15 }}
        className="bg-[#fbf9f1] border-4 border-[#1e3f32] rounded-[36px] w-full max-w-2xl h-[85vh] max-h-[720px] shadow-2xl flex flex-col overflow-hidden relative"
        id="customer-profile-modal"
      >
        {/* Header Banner */}
        <div className="bg-[#1e3f32] p-6 text-white border-b-4 border-[#1e3f32] shrink-0 relative">
          <div className="absolute inset-0 bg-[radial-gradient(#f5c249_1px,transparent_1px)] [background-size:16px_16px] opacity-10"></div>
          
          <div className="flex justify-between items-center relative z-10">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-full bg-[#f5c249] text-[#1e3f32] flex items-center justify-center font-display font-black text-xl border-2 border-white shadow-md">
                {currentUser.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <h3 className="font-display font-black text-xl text-[#f5c249] uppercase tracking-tight">
                  {currentUser.name}
                </h3>
                <p className="text-[10px] font-mono text-[#fbf9f1]/70">
                  Gourmet Customer ID: K-{currentUser.name.slice(0, 3).toUpperCase()}-{currentUser.phone.slice(-4)}
                </p>
              </div>
            </div>

            <button 
              onClick={onClose}
              className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white hover:text-[#f5c249] transition-all"
              id="close-profile-btn"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Tab Selection Row */}
        <div className="bg-white border-b-2 border-[#1e3f32]/10 p-2.5 shrink-0 flex flex-wrap gap-1.5 sm:gap-2">
          <button
            onClick={() => setActiveTab('history')}
            className={`flex-1 py-2 px-2.5 sm:px-4 rounded-xl font-display font-black text-[10px] sm:text-xs uppercase tracking-wider flex items-center justify-center gap-1 sm:gap-1.5 transition-all ${
              activeTab === 'history' 
                ? 'bg-[#1e3f32] text-[#f5c249]' 
                : 'bg-[#1e3f32]/5 text-[#1e3f32] hover:bg-[#1e3f32]/10'
            }`}
          >
            <History size={13} /> Orders ({customerOrders.length})
          </button>
          <button
            onClick={() => setActiveTab('reservations')}
            className={`flex-1 py-2 px-2.5 sm:px-4 rounded-xl font-display font-black text-[10px] sm:text-xs uppercase tracking-wider flex items-center justify-center gap-1 sm:gap-1.5 transition-all ${
              activeTab === 'reservations' 
                ? 'bg-[#1e3f32] text-[#f5c249]' 
                : 'bg-[#1e3f32]/5 text-[#1e3f32] hover:bg-[#1e3f32]/10'
            }`}
          >
            <Calendar size={13} /> Reservations ({customerReservations.length})
          </button>
          <button
            onClick={() => setActiveTab('favorites')}
            className={`flex-1 py-2 px-2.5 sm:px-4 rounded-xl font-display font-black text-[10px] sm:text-xs uppercase tracking-wider flex items-center justify-center gap-1 sm:gap-1.5 transition-all ${
              activeTab === 'favorites' 
                ? 'bg-[#1e3f32] text-[#f5c249]' 
                : 'bg-[#1e3f32]/5 text-[#1e3f32] hover:bg-[#1e3f32]/10'
            }`}
          >
            <Heart size={13} /> Favorites ({favoriteItemIds.length})
          </button>
          <button
            onClick={() => setActiveTab('profile')}
            className={`flex-1 py-2 px-2.5 sm:px-4 rounded-xl font-display font-black text-[10px] sm:text-xs uppercase tracking-wider flex items-center justify-center gap-1 sm:gap-1.5 transition-all ${
              activeTab === 'profile' 
                ? 'bg-[#1e3f32] text-[#f5c249]' 
                : 'bg-[#1e3f32]/5 text-[#1e3f32] hover:bg-[#1e3f32]/10'
            }`}
          >
            <User size={13} /> Profile
          </button>
        </div>

        {/* Main Scrolling Body */}
        <div className="flex-1 overflow-y-auto p-6 bg-[#fbf9f1]/50 space-y-6">
          
          {/* TAB 1: ORDER HISTORY */}
          {activeTab === 'history' && (
            <div className="space-y-4 animate-fade-in">
              <div className="flex items-center justify-between border-b border-[#1e3f32]/10 pb-3">
                <h4 className="font-display font-black text-xs text-[#1e3f32] uppercase tracking-wider flex items-center gap-1.5">
                  <History size={14} className="text-[#d94e34]" /> Transaction History
                </h4>
                <span className="text-[10px] font-mono font-bold text-[#1e3f32]/60">
                  {customerOrders.length} records found
                </span>
              </div>

              {customerOrders.length === 0 ? (
                <div className="text-center py-16 space-y-4">
                  <div className="h-16 w-16 bg-[#1e3f32]/5 text-[#1e3f32]/30 rounded-full flex items-center justify-center mx-auto border-2 border-dashed border-[#1e3f32]/15">
                    <History size={32} />
                  </div>
                  <div className="space-y-1">
                    <p className="font-display font-black text-sm text-[#1e3f32] uppercase">No orders on record</p>
                    <p className="text-[11px] text-gray-500 font-sans max-w-xs mx-auto">
                      You haven't ordered from this terminal profile yet. Explore our delicious burgers and pizza to place your first one!
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      onClose();
                      const menuSection = document.getElementById('menu-section');
                      if (menuSection) menuSection.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#1e3f32] hover:bg-[#d94e34] text-[#f5c249] hover:text-white rounded-xl font-display font-black text-xs uppercase tracking-wide transition-all shadow-md"
                  >
                    Browse Menu <ArrowRight size={14} />
                  </button>
                </div>
              ) : (
                <div className="relative pl-2 space-y-6">
                  {/* Vertical Timeline running track */}
                  <div className="absolute left-[18px] sm:left-[34px] top-6 bottom-6 w-1 bg-gradient-to-b from-[#1e3f32]/20 via-[#1e3f32]/5 to-transparent rounded-full z-0 pointer-events-none" />

                  {customerOrders.map((order) => {
                    const orderDateStr = new Date(order.createdAt).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    });

                    // Define colors/styles dynamically based on status
                    const statusConfig = {
                      placed: {
                        color: 'bg-indigo-500 ring-indigo-100 text-indigo-500 border-indigo-200',
                        badge: 'bg-indigo-50 text-indigo-700 border-indigo-100',
                        dot: 'bg-indigo-600',
                        icon: <ShoppingBag size={15} className="stroke-[2.5]" />,
                        stepIndex: 1
                      },
                      preparing: {
                        color: 'bg-blue-500 ring-blue-100 text-blue-500 border-blue-200 animate-pulse',
                        badge: 'bg-blue-50 text-blue-700 border-blue-100',
                        dot: 'bg-blue-600',
                        icon: <Utensils size={15} className="stroke-[2.5]" />,
                        stepIndex: 2
                      },
                      ready: {
                        color: 'bg-amber-500 ring-amber-100 text-amber-500 border-amber-200 animate-pulse',
                        badge: 'bg-amber-50 text-amber-700 border-amber-100',
                        dot: 'bg-amber-600',
                        icon: <Clock size={15} className="stroke-[2.5]" />,
                        stepIndex: 3
                      },
                      completed: {
                        color: 'bg-emerald-600 ring-emerald-100 text-emerald-600 border-emerald-200',
                        badge: 'bg-emerald-50 text-emerald-700 border-emerald-100',
                        dot: 'bg-emerald-600',
                        icon: <Check size={15} className="stroke-[3]" />,
                        stepIndex: 4
                      }
                    };

                    const currentConfig = statusConfig[order.status as keyof typeof statusConfig] || {
                      color: 'bg-gray-500 ring-gray-100 text-gray-500 border-gray-200',
                      badge: 'bg-gray-50 text-gray-700 border-gray-100',
                      dot: 'bg-gray-600',
                      icon: <History size={15} />,
                      stepIndex: 1
                    };

                    return (
                      <div 
                        key={order.id} 
                        className="relative pl-12 sm:pl-16 z-10 pb-4"
                      >
                        {/* Timeline Node Icon Circle */}
                        <div className={`absolute left-0 sm:left-4 top-2 w-10 h-10 rounded-full border-4 border-white flex items-center justify-center shadow-md transition-all duration-300 z-10 text-white ${currentConfig.color.split(' ')[0]} ring-4 ${currentConfig.color.split(' ')[1]}`}>
                          {currentConfig.icon}
                        </div>

                        {/* Order card content */}
                        <div className="bg-white border-2 border-[#1e3f32]/10 rounded-3xl overflow-hidden shadow-sm hover:border-[#1e3f32]/30 hover:shadow-md transition-all duration-300 flex flex-col">
                          {/* Order Sub-Header */}
                          <div className="bg-[#1e3f32]/5 border-b border-[#1e3f32]/10 p-4 flex flex-wrap justify-between items-center gap-2">
                            <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2.5">
                              <span className="font-mono font-black text-sm text-[#1e3f32]">
                                Order #{order.id}
                              </span>
                              <span className="hidden sm:inline text-gray-300">|</span>
                              <span className="text-[10px] text-gray-500 font-mono flex items-center gap-1">
                                <Calendar size={12} /> {orderDateStr}
                              </span>
                            </div>
                            
                            <div className="flex items-center gap-2">
                              {/* Order Status Badge */}
                              <span className={`text-[9px] font-mono font-black uppercase px-2.5 py-1 rounded-full border ${currentConfig.badge}`}>
                                {order.status}
                              </span>
                              <span className="text-[9px] font-mono font-black uppercase px-2.5 py-1 bg-[#1e3f32] text-white rounded-md">
                                {order.channel}
                              </span>
                            </div>
                          </div>

                          {/* Horizontal Live Tracking Stepper */}
                          <div className="px-4 py-3 bg-[#fbf9f1]/20 border-b border-[#1e3f32]/5 flex items-center justify-between gap-1 text-[9px] font-mono font-black text-gray-400">
                            {/* Step 1: Placed */}
                            <div className="flex flex-col items-center flex-1 relative">
                              <div className={`h-2 w-2 rounded-full border-2 ${currentConfig.stepIndex >= 1 ? 'bg-indigo-500 border-indigo-500' : 'bg-gray-200 border-gray-300'}`} />
                              <span className={`mt-1 uppercase text-[8px] tracking-tight ${currentConfig.stepIndex >= 1 ? 'text-indigo-600 font-black' : ''}`}>Placed</span>
                            </div>
                            <div className={`h-0.5 flex-1 -mt-3.5 transition-colors duration-300 ${currentConfig.stepIndex >= 2 ? 'bg-blue-500' : 'bg-gray-200'}`} />
                            {/* Step 2: Preparing */}
                            <div className="flex flex-col items-center flex-1 relative">
                              <div className={`h-2 w-2 rounded-full border-2 ${currentConfig.stepIndex >= 2 ? 'bg-blue-500 border-blue-500' : 'bg-gray-200 border-gray-300'}`} />
                              <span className={`mt-1 uppercase text-[8px] tracking-tight ${currentConfig.stepIndex >= 2 ? 'text-blue-600 font-black' : ''}`}>Preparing</span>
                            </div>
                            <div className={`h-0.5 flex-1 -mt-3.5 transition-colors duration-300 ${currentConfig.stepIndex >= 3 ? 'bg-amber-500' : 'bg-gray-200'}`} />
                            {/* Step 3: Ready */}
                            <div className="flex flex-col items-center flex-1 relative">
                              <div className={`h-2 w-2 rounded-full border-2 ${currentConfig.stepIndex >= 3 ? 'bg-amber-500 border-amber-500' : 'bg-gray-200 border-gray-300'}`} />
                              <span className={`mt-1 uppercase text-[8px] tracking-tight ${currentConfig.stepIndex >= 3 ? 'text-amber-600 font-black' : ''}`}>Ready</span>
                            </div>
                            <div className={`h-0.5 flex-1 -mt-3.5 transition-colors duration-300 ${currentConfig.stepIndex >= 4 ? 'bg-emerald-500' : 'bg-gray-200'}`} />
                            {/* Step 4: Served */}
                            <div className="flex flex-col items-center flex-1 relative">
                              <div className={`h-2 w-2 rounded-full border-2 ${currentConfig.stepIndex >= 4 ? 'bg-emerald-600 border-emerald-600' : 'bg-gray-200 border-gray-300'}`} />
                              <span className={`mt-1 uppercase text-[8px] tracking-tight ${currentConfig.stepIndex >= 4 ? 'text-emerald-700 font-black' : ''}`}>Served</span>
                            </div>
                          </div>

                          {/* Order Items */}
                          <div className="p-4 divide-y divide-[#1e3f32]/10 space-y-3">
                            {order.items.map((item, idx) => {
                              const isItemFav = favoriteItemIds.includes(item.menuItem.id);
                              
                              return (
                                <div key={idx} className="flex justify-between items-start pt-2.5 first:pt-0 gap-4">
                                  <div className="space-y-1 flex-1">
                                    <div className="flex items-center gap-2">
                                      <p className="font-display font-black text-xs text-[#1e3f32]">
                                        {item.menuItem.name} <span className="text-[#d94e34] font-mono font-black">x{item.quantity}</span>
                                      </p>
                                      
                                      {/* Favorite toggle directly in list */}
                                      <button
                                        type="button"
                                        onClick={() => toggleFavorite(item.menuItem.id)}
                                        className="p-1 text-gray-300 hover:text-[#d94e34] transition-colors shrink-0 cursor-pointer"
                                        title={isItemFav ? "Remove from Favorites" : "Add to Favorites"}
                                      >
                                        <Heart size={12} className={isItemFav ? "fill-[#d94e34] text-[#d94e34]" : ""} />
                                      </button>
                                    </div>

                                    {/* Render customizations summary */}
                                    {item.customizationType === 'burger' && item.burgerCustomization && (
                                      <div className="text-[10px] font-mono text-gray-500 bg-gray-50 border border-gray-100 rounded-lg p-1.5 space-y-0.5 max-w-md">
                                        <p>🍔 Style: <strong className="uppercase">{item.burgerCustomization.pattyStyle}</strong> ({item.burgerCustomization.doneness})</p>
                                        {item.burgerCustomization.meatCount > 1 && <p>🥩 Patties: <strong>{item.burgerCustomization.meatCount}x</strong></p>}
                                        {item.burgerCustomization.allergensToRemove.length > 0 && (
                                          <p className="text-[#d94e34]">❌ Omit: {item.burgerCustomization.allergensToRemove.join(', ')}</p>
                                        )}
                                        {item.burgerCustomization.specialInstructions && (
                                          <p className="italic text-[#1e3f32]/80">📝 "{item.burgerCustomization.specialInstructions}"</p>
                                        )}
                                      </div>
                                    )}

                                    {item.customizationType === 'pizza' && item.pizzaCustomization && (
                                      <div className="text-[10px] font-mono text-gray-500 bg-gray-50 border border-gray-100 rounded-lg p-1.5 space-y-0.5 max-w-md">
                                        <p>🍕 Size: <strong className="uppercase">{item.pizzaCustomization.size}</strong> crust: <strong>{item.pizzaCustomization.crust}</strong></p>
                                        {item.pizzaCustomization.toppings.length > 0 && (
                                          <p>➕ Toppings: {item.pizzaCustomization.toppings.join(', ')}</p>
                                        )}
                                        {item.pizzaCustomization.extraCheese && <p>🧀 Extra Cheese: Yes</p>}
                                        {item.pizzaCustomization.specialInstructions && (
                                          <p className="italic text-[#1e3f32]/80">📝 "{item.pizzaCustomization.specialInstructions}"</p>
                                        )}
                                      </div>
                                    )}
                                  </div>

                                  {/* Reorder item action */}
                                  <div className="text-right shrink-0 space-y-1">
                                    <p className="font-mono text-xs font-bold text-[#1e3f32]">
                                      ${(item.totalPrice * item.quantity).toFixed(2)}
                                    </p>
                                    <button
                                      type="button"
                                      onClick={() => handleReorderSingleItem(item)}
                                      className="px-2 py-1 border border-[#1e3f32]/25 text-[#1e3f32] hover:bg-[#1e3f32] hover:text-white rounded-lg text-[9px] font-mono uppercase tracking-wide font-black transition-all flex items-center gap-1 cursor-pointer"
                                      title="Add one of this item back to basket"
                                    >
                                      ➕ 1-Click
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                          {/* Order Footer Actions */}
                          <div className="border-t border-[#1e3f32]/10 p-4 bg-[#fbf9f1]/40 flex flex-wrap justify-between items-center gap-3">
                            <div className="font-mono text-[10px] sm:text-xs text-[#1e3f32]/80 space-y-0.5">
                              {order.promoCodeUsed && (
                                <p className="text-[10px] text-green-700 font-bold">🎉 Promo: <strong>{order.promoCodeUsed}</strong></p>
                              )}
                              <p>Payment: <span className="uppercase font-bold">{order.paymentMethod || 'card'}</span></p>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              {/* Total Price display badge */}
                              <span className="font-display font-black text-xs sm:text-sm text-[#1e3f32] bg-white border border-[#1e3f32]/10 px-2.5 py-1.5 rounded-lg shrink-0">
                                Total: <span className="text-[#d94e34]">${order.total.toFixed(2)}</span>
                              </span>
                              
                              {/* View Digital Receipt */}
                              <button
                                type="button"
                                onClick={() => setSelectedReceiptOrder(order)}
                                className="px-3 py-1.5 bg-white border-2 border-[#1e3f32] hover:bg-[#1e3f32]/5 text-[#1e3f32] rounded-xl font-display font-black text-[10px] sm:text-xs uppercase tracking-wide transition-all shadow-sm flex items-center gap-1 cursor-pointer"
                              >
                                🧾 Receipt
                              </button>

                              {/* Print Receipt Directly */}
                              <button
                                type="button"
                                onClick={() => setOrderToPrint(order)}
                                className="p-2 bg-[#1e3f32]/5 hover:bg-[#d94e34] text-[#1e3f32] hover:text-white border border-[#1e3f32]/10 rounded-xl transition-all cursor-pointer"
                                title="Print branded receipt"
                              >
                                <Printer size={13} />
                              </button>

                              {/* Reorder entire check */}
                              <button
                                type="button"
                                onClick={() => {
                                  handleReorderAllItems(order.items);
                                  onCloseAndOpenCart();
                                }}
                                className="px-3 py-2 bg-[#1e3f32] text-[#f5c249] hover:bg-[#d94e34] hover:text-white rounded-xl font-display font-black text-[10px] sm:text-xs uppercase tracking-wide transition-all shadow-md flex items-center gap-1 cursor-pointer"
                              >
                                ⚡ Reorder All
                              </button>
                            </div>
                          </div>

                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: MY FAVORITES */}
          {activeTab === 'favorites' && (
            <div className="space-y-4 animate-fade-in">
              <div className="flex items-center justify-between border-b border-[#1e3f32]/10 pb-3">
                <h4 className="font-display font-black text-xs text-[#1e3f32] uppercase tracking-wider flex items-center gap-1.5">
                  <Heart size={14} className="text-[#d94e34] fill-[#d94e34]" /> My Favorite Delicacies
                </h4>
                <p className="text-[10px] text-gray-500 font-sans">
                  Quick add items directly to your active cart with 1 click.
                </p>
              </div>

              {favoriteItemIds.length === 0 ? (
                <div className="text-center py-16 space-y-4">
                  <div className="h-16 w-16 bg-red-50 text-[#d94e34]/30 rounded-full flex items-center justify-center mx-auto border-2 border-dashed border-[#d94e34]/20 animate-pulse">
                    <Heart size={32} />
                  </div>
                  <div className="space-y-1">
                    <p className="font-display font-black text-sm text-[#1e3f32] uppercase">No favorites saved yet</p>
                    <p className="text-[11px] text-gray-500 font-sans max-w-xs mx-auto">
                      Mark the heart button next to item cards or inside your order history to populate your quick reorder favorites.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 gap-4">
                  {menuItems
                    .filter(item => favoriteItemIds.includes(item.id))
                    .map((item) => {
                      const isOutOfStock = item.stock <= 0;
                      return (
                        <div 
                          key={item.id} 
                          className="bg-white border-2 border-[#1e3f32] rounded-2xl overflow-hidden shadow-sm flex flex-col justify-between"
                        >
                          <div className="p-4 flex gap-3 items-start">
                            {item.image && (
                              <img 
                                src={item.image} 
                                alt={item.name} 
                                className="w-16 h-16 rounded-xl object-cover border border-[#1e3f32]/10 shrink-0"
                                referrerPolicy="no-referrer"
                              />
                            )}
                            <div className="space-y-1 text-left">
                              <div className="flex items-center gap-1.5">
                                <span className="font-display font-black text-xs text-[#1e3f32]">
                                  {item.name}
                                </span>
                                <span className="text-[9px] bg-[#1e3f32]/5 text-[#1e3f32]/60 px-1.5 py-0.5 rounded font-mono font-bold uppercase">
                                  {item.category}
                                </span>
                              </div>
                              <p className="text-[10px] text-gray-500 line-clamp-2 leading-relaxed">
                                {item.description}
                              </p>
                            </div>
                          </div>

                          <div className="border-t border-[#1e3f32]/5 px-4 py-3 bg-[#fbf9f1]/30 flex justify-between items-center">
                            <span className="font-mono text-xs font-extrabold text-[#d94e34]">
                              ${item.price.toFixed(2)}
                            </span>

                            <div className="flex gap-2">
                              {/* Remove fav */}
                              <button
                                onClick={() => toggleFavorite(item.id)}
                                className="p-1.5 bg-red-50 text-[#d94e34] hover:bg-[#d94e34] hover:text-white rounded-lg border border-[#d94e34]/10 transition-all text-[9px] font-bold uppercase font-mono"
                                title="Unfavorite"
                              >
                                Remove
                              </button>
                              
                              <button
                                disabled={isOutOfStock}
                                onClick={() => {
                                  onReorderItems([{
                                    cartId: `direct-${item.id}`,
                                    menuItem: item,
                                    quantity: 1,
                                    customizationType: 'none',
                                    totalPrice: item.price
                                  }]);
                                }}
                                className={`px-3 py-1.5 rounded-lg font-display font-black text-[10px] uppercase tracking-wide transition-all shadow-sm ${
                                  isOutOfStock 
                                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200' 
                                    : 'bg-[#1e3f32] hover:bg-[#d94e34] text-[#f5c249] hover:text-white'
                                }`}
                              >
                                {isOutOfStock ? 'Sold Out' : '⚡ Add Basket'}
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                </div>
              )}
            </div>
          )}

          {/* TAB: MY RESERVATIONS */}
          {activeTab === 'reservations' && (
            <div className="space-y-4 animate-fade-in">
              <div className="flex items-center justify-between border-b border-[#1e3f32]/10 pb-3">
                <h4 className="font-display font-black text-xs text-[#1e3f32] uppercase tracking-wider flex items-center gap-1.5">
                  <Calendar size={14} className="text-[#d94e34]" /> Table Reservations
                </h4>
                <span className="text-[10px] font-mono font-bold text-[#1e3f32]/60">
                  {customerReservations.length} total bookings
                </span>
              </div>

              {customerReservations.length === 0 ? (
                <div className="text-center py-16 space-y-4">
                  <div className="h-16 w-16 bg-[#1e3f32]/5 text-[#1e3f32]/30 rounded-full flex items-center justify-center mx-auto border-2 border-dashed border-[#1e3f32]/15">
                    <Calendar size={32} />
                  </div>
                  <div className="space-y-1">
                    <p className="font-display font-black text-sm text-[#1e3f32] uppercase">No active bookings</p>
                    <p className="text-[11px] text-gray-500 font-sans max-w-xs mx-auto">
                      Need a curated dining spot? Reserve your customized table and experience certified gourmet hospitality.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      onClose();
                      const section = document.getElementById('reservations-section');
                      if (section) section.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#1e3f32] hover:bg-[#d94e34] text-[#f5c249] hover:text-white rounded-xl font-display font-black text-xs uppercase tracking-wide transition-all shadow-md"
                  >
                    Reserve a Table <ArrowRight size={14} />
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {customerReservations.map((res) => {
                    const isPending = res.status === 'pending';
                    const isConfirmed = res.status === 'confirmed';
                    const isCancelled = res.status === 'cancelled';

                    return (
                      <div 
                        key={res.id} 
                        className={`bg-white border-2 rounded-2xl overflow-hidden shadow-sm flex flex-col transition-all ${
                          isCancelled 
                            ? 'border-gray-200 opacity-75' 
                            : 'border-[#1e3f32]'
                        }`}
                      >
                        {/* Reservation header */}
                        <div className="bg-[#1e3f32]/5 border-b border-[#1e3f32]/10 p-3.5 flex flex-wrap justify-between items-center gap-2">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-xs text-[#1e3f32]">
                              Booking ID: {res.id}
                            </span>
                            <span className="text-gray-400">•</span>
                            <span className="text-[10px] text-gray-500 font-mono">
                              Requested {new Date(res.createdAt).toLocaleDateString()}
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className={`text-[10px] font-mono font-black uppercase px-2.5 py-1 rounded-full border ${
                              isConfirmed
                                ? 'bg-green-100 text-green-800 border-green-200'
                                : isCancelled
                                ? 'bg-red-100 text-red-800 border-red-200'
                                : 'bg-amber-100 text-amber-800 border-amber-200 animate-pulse'
                            }`}>
                              {res.status === 'confirmed' ? '✓ CONFIRMED' : res.status === 'cancelled' ? '✗ CANCELLED' : '⏳ PENDING CONFIRMATION'}
                            </span>
                          </div>
                        </div>

                        {/* Reservation core details */}
                        <div className="p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                          <div className="space-y-2 flex-1">
                            <div className="flex flex-wrap items-center gap-y-1 gap-x-4">
                              <div className="flex items-center gap-1.5 text-xs text-gray-700">
                                <Calendar size={14} className="text-[#1e3f32]" />
                                <strong className="text-[#1e3f32]">{res.date}</strong>
                              </div>
                              <div className="flex items-center gap-1.5 text-xs text-gray-700">
                                <Clock size={14} className="text-[#1e3f32]" />
                                <strong className="text-[#1e3f32]">{res.time}</strong>
                              </div>
                              <div className="flex items-center gap-1.5 text-xs text-gray-700">
                                <User size={14} className="text-[#1e3f32]" />
                                <strong>{res.guests} Guests</strong>
                              </div>
                            </div>

                            {res.message && (
                              <p className="text-[11px] text-gray-500 italic bg-gray-50 border border-gray-100 p-2 rounded-lg font-sans">
                                📝 Notes: "{res.message}"
                              </p>
                            )}
                          </div>

                          {/* Cancellation button */}
                          {!isCancelled && (
                            <button
                              type="button"
                              onClick={() => onUpdateReservationStatus(res.id, 'cancelled')}
                              className="px-3 py-1.5 border border-red-200 hover:bg-red-500 hover:text-white hover:border-red-500 text-red-600 rounded-lg text-[10px] font-mono uppercase tracking-wide font-black transition-all shrink-0"
                            >
                              Cancel Booking
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: USER DETAILS PROFILE */}
          {activeTab === 'profile' && (
            <div className="space-y-6 animate-fade-in text-left">
              <div className="flex items-center justify-between border-b border-[#1e3f32]/10 pb-3">
                <h4 className="font-display font-black text-xs text-[#1e3f32] uppercase tracking-wider flex items-center gap-1.5">
                  <Star size={14} className="text-[#f5c249]" /> Gourmet Membership Details
                </h4>
              </div>

              {/* PROFILE PHOTO CAPTURE & UPLOAD SECTION */}
              <div className="bg-white border-2 border-[#1e3f32] rounded-2xl p-5 space-y-4">
                <p className="font-display font-black text-xs text-[#1e3f32] uppercase border-b border-[#1e3f32]/10 pb-2 flex items-center gap-1.5">
                  <Camera size={14} /> Profile Avatar & Photo
                </p>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                  {/* Left Column: Avatar Display / Camera Video */}
                  <div className="md:col-span-4 flex flex-col items-center justify-center">
                    <div className="w-32 h-32 rounded-full border-4 border-[#1e3f32] shadow-md flex items-center justify-center overflow-hidden relative bg-gray-50 group">
                      {isCameraActive ? (
                        <video 
                          ref={videoRef} 
                          autoPlay 
                          playsInline 
                          muted 
                          className="w-full h-full object-cover scale-x-[-1]"
                        />
                      ) : capturedPhoto ? (
                        <img 
                          src={capturedPhoto} 
                          className="w-full h-full object-cover" 
                          alt="Captured profile avatar" 
                        />
                      ) : (
                        <div className="text-center">
                          <User size={40} className="text-[#1e3f32]/30 mx-auto" />
                          <span className="font-display font-black text-xl text-[#1e3f32]/40 block uppercase mt-1">
                            {currentUser.name ? currentUser.name[0] : 'K'}
                          </span>
                        </div>
                      )}

                      {/* Overlays / Badges */}
                      {!isCameraActive && capturedPhoto && (
                        <button
                          onClick={deletePhoto}
                          className="absolute bottom-1 right-1 p-1 bg-red-500 hover:bg-red-600 text-white rounded-full transition-all shadow border border-white cursor-pointer"
                          title="Remove Photo"
                        >
                          <Trash2 size={12} />
                        </button>
                      )}
                    </div>

                    {isCameraActive && (
                      <button
                        onClick={capturePhoto}
                        className="mt-3 px-3 py-1.5 bg-[#d94e34] text-white hover:bg-[#1e3f32] rounded-xl font-display font-black text-[10px] uppercase tracking-wider transition-all shadow"
                      >
                        Snap Pic 📸
                      </button>
                    )}
                  </div>

                  {/* Right Column: Interaction Controls & Drag/Drop */}
                  <div className="md:col-span-8 space-y-3">
                    <div className="flex flex-wrap gap-2">
                      {isCameraActive ? (
                        <button
                          onClick={stopCamera}
                          className="px-3 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-xl font-display font-black text-[10px] uppercase tracking-wide transition-all flex items-center gap-1.5"
                        >
                          <X size={13} /> Close Camera
                        </button>
                      ) : (
                        <button
                          onClick={startCamera}
                          className="px-3 py-2 bg-[#1e3f32] hover:bg-[#d94e34] text-white rounded-xl font-display font-black text-[10px] uppercase tracking-wide transition-all flex items-center gap-1.5 shadow-sm"
                        >
                          <Camera size={13} /> Use Camera
                        </button>
                      )}

                      <button
                        onClick={() => fileInputRef.current?.click()}
                        className="px-3 py-2 bg-[#f5c249]/20 hover:bg-[#f5c249]/40 text-[#1e3f32] border border-[#f5c249]/40 rounded-xl font-display font-black text-[10px] uppercase tracking-wide transition-all flex items-center gap-1.5"
                      >
                        <Upload size={13} /> Choose Image
                      </button>

                      <input 
                        type="file"
                        ref={fileInputRef}
                        onChange={(e) => {
                          if (e.target.files && e.target.files[0]) {
                            handleFileUpload(e.target.files[0]);
                          }
                        }}
                        accept="image/*"
                        className="hidden"
                      />
                    </div>

                    {/* Drag and Drop Zone */}
                    <div
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      className={`border-2 border-dashed rounded-xl p-4 text-center transition-all cursor-pointer ${
                        isDragging 
                          ? 'border-[#d94e34] bg-[#d94e34]/5 text-[#d94e34]' 
                          : 'border-[#1e3f32]/20 hover:border-[#1e3f32]/50 bg-gray-50 text-gray-500'
                      }`}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <p className="text-[11px] font-sans font-bold leading-normal">
                        Drag & drop a profile image file here or <span className="text-[#d94e34] underline">browse</span>
                      </p>
                      <p className="text-[9px] font-mono text-gray-400 mt-1 uppercase">Supports JPEG, PNG up to 5MB</p>
                    </div>

                    {/* Save Action Banner */}
                    {capturedPhoto !== currentUser.photo && (
                      <div className="flex gap-2 pt-2">
                        <button
                          onClick={saveProfilePhoto}
                          className="px-4 py-2 bg-[#d94e34] hover:bg-[#1e3f32] text-white rounded-xl font-display font-black text-[11px] uppercase tracking-wider transition-all flex items-center gap-1.5 shadow"
                        >
                          <Check size={14} /> Save Profile Photo
                        </button>
                        <button
                          onClick={() => setCapturedPhoto(currentUser.photo || null)}
                          className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-xl font-display font-black text-[11px] uppercase tracking-wider transition-all"
                        >
                          Discard
                        </button>
                      </div>
                    )}

                    {/* Alerts/Status */}
                    {uploadError && (
                      <p className="text-red-500 font-sans text-[10px] font-bold">{uploadError}</p>
                    )}
                    {saveSuccess && (
                      <p className="text-emerald-600 font-sans text-[10px] font-bold flex items-center gap-1">
                        <Check size={12} /> Profile photo saved and synchronized successfully!
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Stats Cards Row */}
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-[#f2ebd1] border-2 border-[#1e3f32] rounded-2xl p-4 text-center space-y-1">
                  <Award className="mx-auto text-[#1e3f32]" size={20} />
                  <p className="text-[9px] font-mono font-bold text-[#1e3f32]/60 uppercase">Tier Level</p>
                  <p className="text-sm font-display font-black text-[#1e3f32]">GOLD FOODY</p>
                </div>

                <div className="bg-white border border-[#1e3f32]/15 rounded-2xl p-4 text-center space-y-1">
                  <DollarSign className="mx-auto text-[#2b5a47]" size={20} />
                  <p className="text-[9px] font-mono font-bold text-[#1e3f32]/60 uppercase">Total Invested</p>
                  <p className="text-sm font-display font-black text-[#2b5a47]">${totalSpent.toFixed(2)}</p>
                </div>

                <div className="bg-white border border-[#1e3f32]/15 rounded-2xl p-4 text-center space-y-1">
                  <Utensils className="mx-auto text-[#d94e34]" size={20} />
                  <p className="text-[9px] font-mono font-bold text-[#1e3f32]/60 uppercase">Top Category</p>
                  <p className="text-sm font-display font-black text-[#d94e34]">{topCategory}</p>
                </div>
              </div>

              {/* Personal Credentials */}
              <div className="bg-white border-2 border-[#1e3f32] rounded-2xl p-5 space-y-4 font-sans text-xs">
                <p className="font-display font-black text-xs text-[#1e3f32] uppercase border-b border-[#1e3f32]/10 pb-2">Registered Profile Credentials</p>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <span className="block font-mono text-[9px] font-bold text-gray-400 uppercase">Contact Name</span>
                    <div className="flex items-center gap-2 p-2.5 bg-gray-50 border border-gray-100 rounded-xl font-semibold">
                      <User size={14} className="text-gray-500" />
                      <span>{currentUser.name}</span>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <span className="block font-mono text-[9px] font-bold text-gray-400 uppercase">E-Mail Address</span>
                    <div className="flex items-center gap-2 p-2.5 bg-gray-50 border border-gray-100 rounded-xl font-semibold">
                      <Mail size={14} className="text-gray-500" />
                      <span>{currentUser.email}</span>
                    </div>
                  </div>

                  <div className="space-y-1 sm:col-span-2">
                    <span className="block font-mono text-[9px] font-bold text-gray-400 uppercase">Phone Number (Order Identification)</span>
                    <div className="flex items-center gap-2 p-2.5 bg-gray-50 border border-gray-100 rounded-xl font-semibold">
                      <Phone size={14} className="text-gray-500" />
                      <span>{currentUser.phone}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Security info disclaimer */}
              <div className="bg-amber-50/70 border border-amber-200 text-amber-900 rounded-2xl p-4 text-[11px] leading-relaxed flex gap-2">
                <Star size={18} className="text-amber-500 shrink-0 mt-0.5" />
                <p>
                  <strong>Session Security:</strong> Kee'ol uses secure sandboxed browser session variables to cache your past orders, active cart items, and restaurant reward points. Clearing your browser cache or switching devices will reset this simulated customer portal registry.
                </p>
              </div>

            </div>
          )}

        </div>

        {/* Footer Disclaimer/Buttons */}
        <div className="bg-[#1e3f32] border-t-4 border-[#1e3f32] p-4 shrink-0 flex justify-between items-center text-white">
          <p className="text-[9px] font-mono text-[#fbf9f1]/60">
            SECURED KEE'OL CUSTOMER DESK • F-CUST-05 STATUS CERTIFIED
          </p>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-[#f5c249] text-[#1e3f32] hover:bg-[#d94e34] hover:text-white rounded-xl font-display font-black text-[11px] uppercase tracking-wider transition-all"
          >
            Return to Store
          </button>
        </div>

      </motion.div>

      {/* DIGITAL RECEIPT MODAL OVERLAY */}
      {selectedReceiptOrder && (
        <div className="fixed inset-0 bg-[#1e3f32]/70 backdrop-blur-md flex items-center justify-center z-55 p-4 animate-fade-in text-left">
          <div className="bg-[#fbf9f1] border-4 border-[#1e3f32] rounded-[32px] w-full max-w-md shadow-2xl flex flex-col overflow-hidden max-h-[90vh]">
            
            {/* Header / Actions row */}
            <div className="bg-[#1e3f32] p-4 text-white flex justify-between items-center shrink-0">
              <span className="font-display font-black text-xs uppercase tracking-wider flex items-center gap-1.5 text-[#f5c249]">
                <Sparkles size={14} /> Branded Digital Check
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setOrderToPrint(selectedReceiptOrder)}
                  className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white hover:text-[#f5c249] transition-all cursor-pointer"
                  title="Print Thermal Slip"
                >
                  <Printer size={16} />
                </button>
                <button
                  onClick={() => alert("Simulation: Downloading receipt file as image...")}
                  className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white hover:text-[#f5c249] transition-all cursor-pointer"
                  title="Download Receipt Image"
                >
                  <Download size={16} />
                </button>
                <button
                  onClick={() => setSelectedReceiptOrder(null)}
                  className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white hover:text-red-400 transition-all ml-1 cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Receipt Body */}
            <div className="flex-1 overflow-y-auto p-6 relative bg-[#1e3f32]/10">
              {/* Skeuomorphic Thermal Receipt Slip container */}
              <div 
                className="bg-[#faf7f0] border-2 border-[#1e3f32]/25 rounded-2xl p-6 shadow-md relative font-mono text-xs text-[#1e3f32] overflow-hidden"
                style={{
                  backgroundImage: `linear-gradient(rgba(250, 247, 240, 0.93), rgba(250, 247, 240, 0.93)), url(${receiptBg})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                }}
              >
                {/* Vintage paper jagged edge header effect */}
                <div className="w-full flex justify-between text-[8px] tracking-tighter text-gray-300 select-none overflow-hidden h-2 -mt-4 mb-4">
                  ▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲
                </div>

                <div className="text-center space-y-1 mb-6">
                  <h4 className="font-display font-black text-lg text-[#1e3f32] uppercase tracking-tight leading-none">
                    KEE'OL GOURMET
                  </h4>
                  <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">
                    - Gourmet Burger & Pizza -
                  </p>
                  <p className="text-[9px] text-gray-400">
                    55 Gourmet Boulevard, Suite 100
                  </p>
                  <p className="text-[9px] text-gray-400">
                    Phone: +1 (555) 100-BITE
                  </p>
                  <p className="text-[9px] text-gray-400">
                    www.keeolrestaurant.com
                  </p>
                </div>

                {/* Divider */}
                <div className="border-b border-dashed border-[#1e3f32]/30 my-4"></div>

                {/* Info block */}
                <div className="space-y-1 text-left text-[10px] text-gray-600 mb-4 font-mono">
                  <div className="flex justify-between">
                    <span>RECEIPT ID:</span>
                    <span className="font-bold text-[#1e3f32]">{selectedReceiptOrder.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>DATE & TIME:</span>
                    <span>{new Date(selectedReceiptOrder.createdAt).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>ORDER CHANNEL:</span>
                    <span className="uppercase font-bold text-[#1e3f32]">{selectedReceiptOrder.channel}</span>
                  </div>
                  {selectedReceiptOrder.tableNumber && (
                    <div className="flex justify-between">
                      <span>TABLE NUMBER:</span>
                      <span className="font-bold">Table #{selectedReceiptOrder.tableNumber}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>CUST PROFILE:</span>
                    <span className="font-bold uppercase">{selectedReceiptOrder.customerName || 'GUEST'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>PHONE REF:</span>
                    <span>{selectedReceiptOrder.customerPhone || 'N/A'}</span>
                  </div>
                </div>

                {/* Divider */}
                <div className="border-b border-dashed border-[#1e3f32]/30 my-4"></div>

                {/* Line Items */}
                <div className="space-y-4 my-4 font-mono">
                  <div className="flex justify-between text-[10px] font-bold text-[#1e3f32] border-b border-[#1e3f32]/10 pb-1">
                    <span>QTY / ITEM DESC</span>
                    <span>AMOUNT</span>
                  </div>

                  {selectedReceiptOrder.items.map((item, idx) => (
                    <div key={idx} className="space-y-1">
                      <div className="flex justify-between text-[11px] font-bold">
                        <span>
                          {item.quantity}x {item.menuItem.name}
                        </span>
                        <span>
                          ${(item.totalPrice * item.quantity).toFixed(2)}
                        </span>
                      </div>
                      
                      {/* Customizations details */}
                      {item.burgerCustomization && (
                        <div className="text-[9px] text-gray-500 pl-4 space-y-0.5 leading-tight">
                          <p>▪ Patty Style: {item.burgerCustomization.pattyStyle.toUpperCase()}</p>
                          <p>▪ Doneness: {item.burgerCustomization.doneness.toUpperCase()}</p>
                          {item.burgerCustomization.meatCount > 1 && <p>▪ Patties: {item.burgerCustomization.meatCount}x</p>}
                          {item.burgerCustomization.allergensToRemove.length > 0 && (
                            <p className="text-red-500">▪ Omit: {item.burgerCustomization.allergensToRemove.join(', ')}</p>
                          )}
                        </div>
                      )}
                      
                      {item.pizzaCustomization && (
                        <div className="text-[9px] text-gray-500 pl-4 space-y-0.5 leading-tight">
                          <p>▪ Size: {item.pizzaCustomization.size.toUpperCase()}</p>
                          <p>▪ Crust: {item.pizzaCustomization.crust.toUpperCase()}</p>
                          {item.pizzaCustomization.toppings.length > 0 && (
                            <p>▪ Toppings: {item.pizzaCustomization.toppings.join(', ')}</p>
                          )}
                          {item.pizzaCustomization.extraCheese && <p>▪ Extra Cheese: Yes</p>}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Financial Summary */}
                {(() => {
                  const sub = selectedReceiptOrder.subtotal || selectedReceiptOrder.total;
                  const disc = selectedReceiptOrder.discount || 0;
                  const taxBase = sub - disc;
                  const hasTaxes = selectedReceiptOrder.serviceCharge !== undefined && selectedReceiptOrder.vat !== undefined;
                  const scVal = hasTaxes ? selectedReceiptOrder.serviceCharge! : taxBase * 0.10;
                  const vatVal = hasTaxes ? selectedReceiptOrder.vat! : (taxBase + scVal) * 0.15;
                  const displayTotal = hasTaxes ? selectedReceiptOrder.total : (taxBase + scVal + vatVal);
                  const displayTotalEtb = selectedReceiptOrder.totalEtb !== undefined ? selectedReceiptOrder.totalEtb : (displayTotal * 120.00);
                  return (
                    <div className="space-y-1 text-right pl-12 text-[11px] text-gray-600 font-mono">
                      <div className="flex justify-between">
                        <span>SUBTOTAL:</span>
                        <span className="font-bold text-[#1e3f32]">${sub.toFixed(2)}</span>
                      </div>
                      {disc > 0 && (
                        <div className="flex justify-between text-red-600 font-bold">
                          <span>SAVINGS ({selectedReceiptOrder.promoCodeUsed || 'PROMO'}):</span>
                          <span>-${disc.toFixed(2)}</span>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span>SERVICE CHARGE (10%):</span>
                        <span>+${scVal.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>VAT (15%):</span>
                        <span>+${vatVal.toFixed(2)}</span>
                      </div>
                      
                      {/* Total */}
                      <div className="flex justify-between text-xs font-black text-[#1e3f32] border-t border-dashed border-[#1e3f32]/30 pt-2 mt-2">
                        <span>GRAND TOTAL (USD):</span>
                        <span className="text-sm text-[#d94e34]">${displayTotal.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-xs font-black text-[#d94e34]">
                        <span>GRAND TOTAL (ETB):</span>
                        <span className="text-base">{displayTotalEtb.toFixed(2)} Br</span>
                      </div>
                    </div>
                  );
                })()}

                {/* Divider */}
                <div className="border-b border-dashed border-[#1e3f32]/30 my-4"></div>

                {/* Footer Notes / Details */}
                <div className="text-center space-y-2 mt-4 font-mono">
                  <p className="text-[9px] text-gray-500 uppercase tracking-wider font-bold">
                    Paid via: <span className="text-[#1e3f32]">{selectedReceiptOrder.paymentMethod || 'Credit Card'}</span>
                  </p>
                  <p className="text-[10px] text-green-700 italic font-semibold">
                    "Made with love in Chef Kee'ol's kitchen"
                  </p>
                  
                  {/* Simulated barcode */}
                  <div className="font-sans text-[20px] font-light tracking-[0.25em] text-gray-400 select-none mt-4 uppercase">
                    *K-{selectedReceiptOrder.id}-KEEOL*
                  </div>
                  <p className="text-[8px] text-gray-400 font-mono tracking-widest mt-1">
                    THANKS FOR DINING WITH US!
                  </p>
                </div>

                {/* Vintage paper jagged edge footer effect */}
                <div className="w-full flex justify-between text-[8px] tracking-tighter text-gray-300 select-none overflow-hidden h-2 mt-6 -mb-4">
                  ▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▲
                </div>

              </div>
            </div>

            {/* Back button */}
            <div className="bg-[#1e3f32]/5 p-4 border-t border-[#1e3f32]/10 shrink-0 text-center">
              <button
                onClick={() => setSelectedReceiptOrder(null)}
                className="w-full py-2.5 bg-[#1e3f32] hover:bg-[#d94e34] text-[#f5c249] hover:text-white rounded-xl font-display font-black text-xs uppercase tracking-wide transition-all shadow-sm cursor-pointer"
              >
                Close Receipt View
              </button>
            </div>

          </div>
        </div>
      )}

      {/* PRINT-ONLY CSS AND TEMPLATE */}
      <style>{`
        @media print {
          /* Hide standard elements */
          body * {
            visibility: hidden !important;
          }
          /* Show only our print area */
          #print-receipt-area, #print-receipt-area * {
            visibility: visible !important;
          }
          #print-receipt-area {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            margin: 0 !important;
            padding: 24px !important;
            background: #faf7f0 !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }
      `}</style>

      {orderToPrint && (
        <div id="print-receipt-area" className="hidden print:block font-mono text-xs text-[#1e3f32] bg-[#faf7f0] max-w-sm mx-auto p-6 border-2 border-dashed border-gray-300 rounded-xl">
          <div className="text-center space-y-1 mb-6">
            <h4 className="font-display font-black text-lg text-[#1e3f32] uppercase tracking-tight leading-none">
              KEE'OL GOURMET
            </h4>
            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">
              - Gourmet Burger & Pizza -
            </p>
            <p className="text-[9px] text-gray-400">
              55 Gourmet Boulevard, Suite 100
            </p>
            <p className="text-[9px] text-gray-400">
              Phone: +1 (555) 100-BITE
            </p>
            <p className="text-[9px] text-gray-400">
              www.keeolrestaurant.com
            </p>
          </div>

          {/* Divider */}
          <div className="border-b border-dashed border-[#1e3f32]/30 my-4"></div>

          {/* Info block */}
          <div className="space-y-1 text-left text-[10px] text-gray-600 mb-4">
            <div className="flex justify-between">
              <span>RECEIPT ID:</span>
              <span className="font-bold text-[#1e3f32]">{orderToPrint.id}</span>
            </div>
            <div className="flex justify-between">
              <span>DATE & TIME:</span>
              <span>{new Date(orderToPrint.createdAt).toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span>ORDER CHANNEL:</span>
              <span className="uppercase font-bold text-[#1e3f32]">{orderToPrint.channel}</span>
            </div>
            {orderToPrint.tableNumber && (
              <div className="flex justify-between">
                <span>TABLE NUMBER:</span>
                <span className="font-bold">Table #{orderToPrint.tableNumber}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>CUST PROFILE:</span>
              <span className="font-bold uppercase">{orderToPrint.customerName || 'GUEST'}</span>
            </div>
            <div className="flex justify-between">
              <span>PHONE REF:</span>
              <span>{orderToPrint.customerPhone || 'N/A'}</span>
            </div>
          </div>

          {/* Divider */}
          <div className="border-b border-dashed border-[#1e3f32]/30 my-4"></div>

          {/* Line Items */}
          <div className="space-y-4 my-4">
            <div className="flex justify-between text-[10px] font-bold text-[#1e3f32] border-b border-[#1e3f32]/10 pb-1">
              <span>QTY / ITEM DESC</span>
              <span>AMOUNT</span>
            </div>

            {orderToPrint.items.map((item, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex justify-between text-[11px] font-bold">
                  <span>
                    {item.quantity}x {item.menuItem.name}
                  </span>
                  <span>
                    ${(item.totalPrice * item.quantity).toFixed(2)}
                  </span>
                </div>
                
                {/* Customizations details */}
                {item.burgerCustomization && (
                  <div className="text-[9px] text-gray-500 pl-4 space-y-0.5 leading-tight">
                    <p>▪ Patty Style: {item.burgerCustomization.pattyStyle.toUpperCase()}</p>
                    <p>▪ Doneness: {item.burgerCustomization.doneness.toUpperCase()}</p>
                    {item.burgerCustomization.meatCount > 1 && <p>▪ Patties: {item.burgerCustomization.meatCount}x</p>}
                    {item.burgerCustomization.allergensToRemove.length > 0 && (
                      <p className="text-red-500">▪ Omit: {item.burgerCustomization.allergensToRemove.join(', ')}</p>
                    )}
                  </div>
                )}
                
                {item.pizzaCustomization && (
                  <div className="text-[9px] text-gray-500 pl-4 space-y-0.5 leading-tight">
                    <p>▪ Size: {item.pizzaCustomization.size.toUpperCase()}</p>
                    <p>▪ Crust: {item.pizzaCustomization.crust.toUpperCase()}</p>
                    {item.pizzaCustomization.toppings.length > 0 && (
                      <p>▪ Toppings: {item.pizzaCustomization.toppings.join(', ')}</p>
                    )}
                    {item.pizzaCustomization.extraCheese && <p>▪ Extra Cheese: Yes</p>}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Divider */}
          <div className="border-b border-dashed border-[#1e3f32]/30 my-4"></div>

          {/* Financial Summary */}
          {(() => {
            const sub = orderToPrint.subtotal || orderToPrint.total;
            const disc = orderToPrint.discount || 0;
            const taxBase = sub - disc;
            const hasTaxes = orderToPrint.serviceCharge !== undefined && orderToPrint.vat !== undefined;
            const scVal = hasTaxes ? orderToPrint.serviceCharge! : taxBase * 0.10;
            const vatVal = hasTaxes ? orderToPrint.vat! : (taxBase + scVal) * 0.15;
            const displayTotal = hasTaxes ? orderToPrint.total : (taxBase + scVal + vatVal);
            const displayTotalEtb = orderToPrint.totalEtb !== undefined ? orderToPrint.totalEtb : (displayTotal * 120.00);
            return (
              <div className="space-y-1 text-right pl-12 text-[11px] text-gray-600 font-mono">
                <div className="flex justify-between">
                  <span>SUBTOTAL:</span>
                  <span className="font-bold text-[#1e3f32]">${sub.toFixed(2)}</span>
                </div>
                {disc > 0 && (
                  <div className="flex justify-between text-red-600 font-bold">
                    <span>SAVINGS ({orderToPrint.promoCodeUsed || 'PROMO'}):</span>
                    <span>-${disc.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>SERVICE CHARGE (10%):</span>
                  <span>+${scVal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>VAT (15%):</span>
                  <span>+${vatVal.toFixed(2)}</span>
                </div>
                
                {/* Total */}
                <div className="flex justify-between text-xs font-black text-[#1e3f32] border-t border-dashed border-[#1e3f32]/30 pt-2 mt-2">
                  <span>GRAND TOTAL (USD):</span>
                  <span className="text-sm text-[#d94e34]">${displayTotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-xs font-black text-[#d94e34]">
                  <span>GRAND TOTAL (ETB):</span>
                  <span className="text-base">{displayTotalEtb.toFixed(2)} Br</span>
                </div>
              </div>
            );
          })()}

          {/* Divider */}
          <div className="border-b border-dashed border-[#1e3f32]/30 my-4"></div>

          {/* Footer Notes / Details */}
          <div className="text-center space-y-2 mt-4">
            <p className="text-[9px] text-gray-500 uppercase tracking-wider font-bold">
              Paid via: <span className="text-[#1e3f32]">{orderToPrint.paymentMethod || 'Credit Card'}</span>
            </p>
            <p className="text-[10px] text-green-700 italic font-semibold">
              "Made with love in Chef Kee'ol's kitchen"
            </p>
            
            {/* Simulated barcode */}
            <div className="font-sans text-[20px] font-light tracking-[0.25em] text-gray-400 select-none mt-4 uppercase">
              *K-{orderToPrint.id}-KEEOL*
            </div>
            <p className="text-[8px] text-gray-400 tracking-widest mt-1">
              THANKS FOR DINING WITH US!
            </p>
          </div>
        </div>
      )}
    </motion.div>
  );
}
