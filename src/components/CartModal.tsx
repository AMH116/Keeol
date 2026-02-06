import React, { useState, useEffect } from 'react';
import { X, ShoppingBag, Plus, Minus, Trash2, Ticket, Check, ChevronRight, ChevronLeft, MapPin, Phone, CreditCard, ShieldAlert, Smartphone, Building, Wallet, Printer } from 'lucide-react';
import { motion } from 'motion/react';
import { CartItem, Order, PromoCode } from '../types';
import { PROMO_CODES } from '../data';
import { printOrderReceipt } from '../lib/printHelper';

interface CartModalProps {
  cart: CartItem[];
  onClose: () => void;
  onUpdateQuantity: (cartId: string, delta: number) => void;
  onRemoveItem: (cartId: string) => void;
  onPlaceOrder: (orderData: Omit<Order, 'id' | 'createdAt' | 'timeElapsed'>) => void;
  currentUser?: { name: string; email: string; phone: string } | null;
  initialChannel?: 'dine-in' | 'takeaway' | 'delivery';
  onChangeChannel?: (ch: 'dine-in' | 'takeaway' | 'delivery') => void;
}

export default function CartModal({
  cart,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onPlaceOrder,
  currentUser,
  initialChannel,
  onChangeChannel,
}: CartModalProps) {
  const [promoInput, setPromoInput] = useState('');
  const [activePromo, setActivePromo] = useState<PromoCode | null>(null);
  const [promoError, setPromoError] = useState('');
  const [promoSuccess, setPromoSuccess] = useState('');

  // Multi-step Checkout Wizard (F-CUST-06)
  const [wizardStep, setWizardStep] = useState<1 | 2 | 3>(1); // 1: Basket, 2: Channel, 3: Payment

  // Spatial data fields
  const [channel, setChannel] = useState<'dine-in' | 'takeaway' | 'delivery'>(initialChannel || 'dine-in');
  const [customerName, setCustomerName] = useState(currentUser?.name || '');
  const [customerPhone, setCustomerPhone] = useState(currentUser?.phone || '');

  // Payment mock state
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'cbe' | 'telebirr'>('card');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCVV, setCardCVV] = useState('');
  
  // Ethiopian banking integrations
  const [cbeAccount, setCbeAccount] = useState('');
  const [cbeReference, setCbeReference] = useState('');
  const [telebirrPhone, setTelebirrPhone] = useState(currentUser?.phone || '');
  const [telebirrPin, setTelebirrPin] = useState('');

  // Synchronize with currentUser changes
  useEffect(() => {
    if (currentUser) {
      setCustomerName(currentUser.name);
      setCustomerPhone(currentUser.phone);
      setTelebirrPhone(currentUser.phone);
    }
  }, [currentUser]);
  const [tableNumber, setTableNumber] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');

  const [formErrors, setFormErrors] = useState<string[]>([]);

  const subtotal = cart.reduce((sum, item) => sum + item.totalPrice * item.quantity, 0);
  const deliveryFee = channel === 'delivery' ? 4.50 : 0;
  
  // Calculate discount
  const discountAmount = activePromo 
    ? (subtotal >= activePromo.minOrder ? (subtotal * activePromo.discountPercent) / 100 : 0) 
    : 0;

  const taxableAmount = subtotal - discountAmount;
  const serviceCharge = taxableAmount * 0.10; // 10% standard service charge
  const vat = (taxableAmount + serviceCharge) * 0.15; // 15% standard Value Added Tax
  const total = taxableAmount + serviceCharge + vat + deliveryFee;

  const USD_TO_ETB = 120.00; // Exchange rate used for CBE / Telebirr gateway redirection (1 USD = 120 ETB)

  // Handle auto-revoking code if total drops below minimum
  useEffect(() => {
    if (activePromo && subtotal < activePromo.minOrder) {
      setActivePromo(null);
      setPromoSuccess('');
      setPromoError(`Code ${activePromo.code} revoked. Subtotal must be at least $${activePromo.minOrder}.`);
    }
  }, [subtotal, activePromo]);

  // Evaluate promo code (F-CUST-05)
  const handleApplyPromo = () => {
    setPromoError('');
    setPromoSuccess('');
    
    const code = promoInput.trim().toUpperCase();
    if (!code) return;

    const matched = PROMO_CODES.find(p => p.code === code);
    if (!matched) {
      setPromoError('Invalid promo code. Try KEEOL20, WELCOME10, or BUNBITE!');
      return;
    }

    if (subtotal < matched.minOrder) {
      setPromoError(`Minimum subtotal of $${matched.minOrder.toFixed(2)} required for this code.`);
      return;
    }

    setActivePromo(matched);
    setPromoSuccess(`Promo applied successfully! ${matched.discountPercent}% OFF!`);
  };

  // Validate current wizard step
  const validateStep2 = () => {
    const errors: string[] = [];
    if (!customerName.trim()) errors.push("Customer Name is required.");
    if (!customerPhone.trim()) errors.push("Customer Phone is required.");

    if (channel === 'dine-in') {
      const num = parseInt(tableNumber, 10);
      if (!tableNumber.trim()) {
        errors.push("Table Number is required for Dine-In.");
      } else if (isNaN(num) || num < 1 || num > 25) {
        errors.push("Please provide a valid table number (1 - 25).");
      }
    }

    if (channel === 'delivery' && !deliveryAddress.trim()) {
      errors.push("Delivery address is required for Delivery.");
    }

    setFormErrors(errors);
    return errors.length === 0;
  };

  const validateStep3 = () => {
    const errors: string[] = [];
    if (paymentMethod === 'card') {
      if (!cardNumber.trim() || cardNumber.length < 12) errors.push("Valid card number is required.");
      if (!cardExpiry.trim() || !cardExpiry.includes('/')) errors.push("Valid card expiration (MM/YY) is required.");
      if (!cardCVV.trim() || cardCVV.length < 3) errors.push("Valid CVV (3 digits) is required.");
    } else if (paymentMethod === 'cbe') {
      if (!cbeAccount.trim() || cbeAccount.length < 10) errors.push("Please provide a valid CBE Account Number (at least 10 digits).");
      if (!cbeReference.trim()) errors.push("CBE Transfer Reference or confirmation detail is required.");
    } else if (paymentMethod === 'telebirr') {
      if (!telebirrPhone.trim() || telebirrPhone.length < 9) errors.push("Please provide a valid Telebirr registered phone number.");
      if (!telebirrPin.trim() || telebirrPin.length < 4) errors.push("Telebirr security PIN (at least 4 digits) is required.");
    }

    setFormErrors(errors);
    return errors.length === 0;
  };

  const handleNextStep = () => {
    if (wizardStep === 1) {
      if (cart.length === 0) return;
      setWizardStep(2);
    } else if (wizardStep === 2) {
      if (validateStep2()) {
        setWizardStep(3);
      }
    }
  };

  const handlePrevStep = () => {
    if (wizardStep === 2) setWizardStep(1);
    if (wizardStep === 3) setWizardStep(2);
  };

  const handleSubmitCheckout = () => {
    if (!validateStep3()) return;

    // Proceed to place order
    onPlaceOrder({
      items: cart,
      subtotal,
      discount: discountAmount,
      serviceCharge,
      vat,
      total,
      totalEtb: total * USD_TO_ETB,
      channel,
      tableNumber: channel === 'dine-in' ? tableNumber : undefined,
      deliveryAddress: channel === 'delivery' ? deliveryAddress : undefined,
      customerPhone,
      customerName,
      status: 'placed',
      promoCodeUsed: activePromo?.code || undefined,
      paymentMethod,
    });
  };

  const handlePrintCart = () => {
    printOrderReceipt({
      id: 'BASKET-PREVIEW',
      items: cart,
      subtotal,
      discount: discountAmount,
      serviceCharge,
      vat,
      total,
      totalEtb: total * USD_TO_ETB,
      channel,
      tableNumber: channel === 'dine-in' ? tableNumber : undefined,
      deliveryAddress: channel === 'delivery' ? deliveryAddress : undefined,
      customerPhone,
      customerName: customerName || 'Kee\'ol Valued Guest',
      paymentMethod,
    }, "KEE'OL BASKET PREVIEW");
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 bg-[#1e3f32]/70 backdrop-blur-md flex items-center justify-center z-50 p-4"
    >
      <motion.div 
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 30, scale: 0.95 }}
        transition={{ type: "spring", duration: 0.45, bounce: 0.12 }}
        className="bg-[#fbf9f1] border-4 border-[#1e3f32] rounded-[36px] w-full max-w-2xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden"
        id="cart-modal"
      >
        {/* Header */}
        <div className="bg-[#1e3f32] p-5 text-white flex items-center justify-between border-b-4 border-[#1e3f32]">
          <div className="flex items-center gap-2">
            <ShoppingBag className="text-[#f5c249]" size={20} />
            <h3 className="font-display font-black text-xl text-[#f5c249] uppercase tracking-wide">
              🛍️ Kee'ol Basket ({cart.reduce((s, i) => s + i.quantity, 0)} Items)
            </h3>
          </div>
          <button 
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/10 text-white hover:text-[#f5c249] transition-colors"
            id="close-cart-btn"
          >
            <X size={20} />
          </button>
        </div>

        {/* Progress Stepper Bar for Checkout Wizard */}
        <div className="bg-[#f2ebd1] border-b border-[#1e3f32]/20 px-6 py-3 flex items-center justify-between text-xs font-mono font-bold text-[#1e3f32]/60">
          <div className={`flex items-center gap-1.5 ${wizardStep === 1 ? 'text-[#d94e34]' : ''}`}>
            <span className="h-5 w-5 rounded-full bg-[#1e3f32]/10 flex items-center justify-center text-[10px]">1</span>
            <span>BASKET</span>
          </div>
          <ChevronRight size={14} />
          <div className={`flex items-center gap-1.5 ${wizardStep === 2 ? 'text-[#d94e34]' : ''}`}>
            <span className="h-5 w-5 rounded-full bg-[#1e3f32]/10 flex items-center justify-center text-[10px]">2</span>
            <span>FULFILLMENT</span>
          </div>
          <ChevronRight size={14} />
          <div className={`flex items-center gap-1.5 ${wizardStep === 3 ? 'text-[#d94e34]' : ''}`}>
            <span className="h-5 w-5 rounded-full bg-[#1e3f32]/10 flex items-center justify-center text-[10px]">3</span>
            <span>PAYMENT</span>
          </div>
        </div>

        {/* Errors display panel */}
        {formErrors.length > 0 && (
          <div className="bg-[#e0533c]/10 border-b border-[#e0533c]/20 p-3 text-xs text-[#e0533c] font-semibold flex items-start gap-2">
            <ShieldAlert size={16} className="mt-0.5 shrink-0" />
            <div>
              <p className="font-bold uppercase mb-0.5">Please address the following:</p>
              <ul className="list-disc pl-4 space-y-0.5">
                {formErrors.map((err, i) => <li key={i}>{err}</li>)}
              </ul>
            </div>
          </div>
        )}

        {/* STEP 1: BASKET ITEMS REVIEW */}
        {wizardStep === 1 && (
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {cart.length === 0 ? (
              <div className="text-center py-16">
                <p className="font-display font-black text-xl text-[#1e3f32]/40 mb-3 uppercase">YOUR BASKET IS EMPTY</p>
                <button
                  onClick={onClose}
                  className="px-6 py-2 bg-[#1e3f32] text-[#f5c249] rounded-xl font-display font-black text-xs uppercase hover:bg-[#d94e34] hover:text-white transition-all"
                >
                  Explore Menu
                </button>
              </div>
            ) : (
              <div className="divide-y divide-[#1e3f32]/10">
                {cart.map((item) => (
                  <div key={item.cartId} className="py-4 first:pt-0 flex items-start gap-4" id={`cart-item-${item.menuItem.id}`}>
                    <img
                      src={item.menuItem.image}
                      alt={item.menuItem.name}
                      className="w-16 h-16 object-cover rounded-xl border border-[#1e3f32]/20 shadow-sm shrink-0"
                      referrerPolicy="no-referrer"
                    />
                    
                    <div className="flex-1 text-left">
                      <h4 className="font-display font-black text-base text-[#1e3f32] leading-tight">
                        {item.menuItem.name}
                      </h4>
                      <p className="text-xs text-[#1e3f32]/60 font-mono mt-0.5">
                        Base: ${item.menuItem.price.toFixed(2)}
                      </p>

                      {/* Display Customizations lists */}
                      {item.customizationType === 'burger' && item.burgerCustomization && (
                        <div className="bg-[#1e3f32]/5 p-2 rounded-lg mt-2 text-[10px] font-mono text-[#1e3f32]/80 space-y-0.5 border border-[#1e3f32]/5">
                          <p>🍔 Style: <strong className="uppercase">{item.burgerCustomization.pattyStyle}</strong></p>
                          <p>🔥 Temp: <strong className="uppercase">{item.burgerCustomization.doneness}</strong></p>
                          <p>🥩 Patties: <strong>{item.burgerCustomization.meatCount}x</strong></p>
                          {item.burgerCustomization.allergensToRemove.length > 0 && (
                            <p className="text-[#d94e34]">🚫 No: {item.burgerCustomization.allergensToRemove.join(', ')}</p>
                          )}
                          {item.burgerCustomization.specialInstructions && (
                            <p className="italic text-gray-500">💬 "{item.burgerCustomization.specialInstructions}"</p>
                          )}
                        </div>
                      )}

                      {item.customizationType === 'pizza' && item.pizzaCustomization && (
                        <div className="bg-[#1e3f32]/5 p-2 rounded-lg mt-2 text-[10px] font-mono text-[#1e3f32]/80 space-y-0.5 border border-[#1e3f32]/5">
                          <p>🍕 Size: <strong className="uppercase">{item.pizzaCustomization.size}</strong></p>
                          <p>🥖 Crust: <strong className="uppercase">{item.pizzaCustomization.crust.replace('-', ' ')}</strong></p>
                          {item.pizzaCustomization.toppings.length > 0 && (
                            <p>🧅 Toppings: <strong>{item.pizzaCustomization.toppings.join(', ')}</strong></p>
                          )}
                          <p>🧀 Extra Cheese: <strong>{item.pizzaCustomization.extraCheese ? 'YES' : 'NO'}</strong></p>
                          {item.pizzaCustomization.specialInstructions && (
                            <p className="italic text-gray-500">💬 "{item.pizzaCustomization.specialInstructions}"</p>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col items-end gap-3 justify-between h-full min-h-[64px]">
                      <span className="font-display font-black text-base text-[#1e3f32]">
                        ${(item.totalPrice * item.quantity).toFixed(2)}
                      </span>
                      
                      <div className="flex items-center gap-1 bg-[#1e3f32]/5 border border-[#1e3f32]/20 rounded-xl p-0.5">
                        <button
                          onClick={() => onUpdateQuantity(item.cartId, -1)}
                          className="p-1 text-[#1e3f32] hover:bg-white rounded-lg transition-colors"
                          id={`qty-minus-${item.menuItem.id}`}
                        >
                          <Minus size={12} />
                        </button>
                        <span className="px-2 font-mono text-xs font-bold text-[#1e3f32]">{item.quantity}</span>
                        <button
                          onClick={() => onUpdateQuantity(item.cartId, 1)}
                          className="p-1 text-[#1e3f32] hover:bg-white rounded-lg transition-colors"
                          id={`qty-plus-${item.menuItem.id}`}
                        >
                          <Plus size={12} />
                        </button>
                        <button
                          onClick={() => onRemoveItem(item.cartId)}
                          className="p-1 text-[#d94e34] hover:bg-white rounded-lg transition-colors ml-1"
                          id={`remove-item-${item.menuItem.id}`}
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* STEP 2: CHANNEL SELECTOR & SPATIAL DATA (F-CUST-06) */}
        {wizardStep === 2 && (
          <div className="flex-1 overflow-y-auto p-6 space-y-6 text-left">
            <div>
              <h4 className="font-display font-black text-lg text-[#1e3f32] uppercase mb-3">
                Select Order Channel (Fulfillment Way)
              </h4>
              <div className="grid grid-cols-3 gap-3">
                {(['dine-in', 'takeaway', 'delivery'] as const).map((ch) => (
                  <button
                    key={ch}
                    onClick={() => {
                      setChannel(ch);
                      onChangeChannel?.(ch);
                      setFormErrors([]);
                    }}
                    className={`p-4 border-2 rounded-2xl text-center flex flex-col items-center justify-center gap-2 font-display font-black text-xs uppercase tracking-wide transition-all ${
                      channel === ch
                        ? 'bg-[#1e3f32] text-white border-[#1e3f32] scale-102 shadow-md'
                        : 'bg-white text-[#1e3f32] border-[#1e3f32]/10 hover:border-[#1e3f32]/30'
                    }`}
                    id={`channel-btn-${ch}`}
                  >
                    <span className="text-xl">
                      {ch === 'dine-in' ? '🍽️' : ch === 'takeaway' ? '🥡' : '🚗'}
                    </span>
                    {ch.replace('-', ' ')}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4 border-t border-[#1e3f32]/10 pt-5">
              <h4 className="font-display font-black text-sm text-[#1e3f32] uppercase">
                Customer Information
              </h4>
              
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-mono text-[10px] font-bold text-[#1e3f32]/60 uppercase mb-1">
                    Your Name
                  </label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full px-4 py-3 bg-white border-2 border-[#1e3f32]/10 rounded-xl outline-none text-sm focus:border-[#1e3f32] text-[#1e3f32] font-semibold"
                    id="input-customer-name"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] font-bold text-[#1e3f32]/60 uppercase mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="e.g. +1 (555) 123-4567"
                    className="w-full px-4 py-3 bg-white border-2 border-[#1e3f32]/10 rounded-xl outline-none text-sm focus:border-[#1e3f32] text-[#1e3f32] font-semibold"
                    id="input-customer-phone"
                  />
                </div>
              </div>

              {/* Dine-In Custom field */}
              {channel === 'dine-in' && (
                <div className="bg-[#f5c249]/10 border border-[#f5c249]/30 rounded-2xl p-4 animate-fade-in">
                  <label className="block font-display font-black text-xs text-[#1e3f32] uppercase mb-1">
                    🍽️ ASSIGNED TABLE NUMBER (REQUIRED)
                  </label>
                  <p className="text-[10px] text-[#1e3f32]/60 font-sans mb-3">Please input your current dining table number (1 to 25)</p>
                  <input
                    type="number"
                    min="1"
                    max="25"
                    value={tableNumber}
                    onChange={(e) => setTableNumber(e.target.value)}
                    placeholder="e.g. 12"
                    className="w-24 px-4 py-3 bg-white border-2 border-[#1e3f32]/10 focus:border-[#1e3f32] rounded-xl outline-none text-sm text-[#1e3f32] font-black"
                    id="input-table-number"
                  />
                </div>
              )}

              {/* Delivery Custom field */}
              {channel === 'delivery' && (
                <div className="bg-[#2b5a47]/5 border border-[#2b5a47]/10 rounded-2xl p-4 animate-fade-in space-y-3">
                  <div>
                    <label className="block font-display font-black text-xs text-[#1e3f32] uppercase mb-1 flex items-center gap-1">
                      <MapPin size={14} className="text-[#d94e34]" /> DELIVERY DROP-OFF ADDRESS (REQUIRED)
                    </label>
                    <textarea
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      placeholder="Street address, apartment/suite number, postal code"
                      className="w-full px-4 py-3 bg-white border-2 border-[#1e3f32]/10 focus:border-[#1e3f32] rounded-xl outline-none text-xs min-h-[60px] text-[#1e3f32] font-semibold"
                      id="input-delivery-address"
                    />
                  </div>
                  <div className="text-[10px] font-mono text-[#d94e34] font-bold">
                    * Standard delivery fee of $4.50 applies.
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* STEP 3: PAYMENT MOCK SIMULATION (F-CUST-06) */}
        {wizardStep === 3 && (
          <div className="flex-1 overflow-y-auto p-6 space-y-6 text-left">
            <h4 className="font-display font-black text-lg text-[#1e3f32] uppercase flex items-center gap-2">
              <CreditCard size={20} className="text-[#f5c249]" /> Secure Checkout Payment
            </h4>

            {/* Payment Method Selector Tab buttons */}
            <div className="grid grid-cols-3 gap-2 bg-[#1e3f32]/5 p-1.5 rounded-2xl border border-[#1e3f32]/10">
              <button
                type="button"
                onClick={() => {
                  setPaymentMethod('card');
                  setFormErrors([]);
                }}
                className={`py-2.5 rounded-xl text-[10px] font-display font-black uppercase tracking-wide transition-all flex flex-col items-center justify-center gap-1 border ${
                  paymentMethod === 'card'
                    ? 'bg-[#1e3f32] text-white border-[#1e3f32] shadow-md'
                    : 'bg-white text-gray-600 hover:text-[#1e3f32] border-transparent'
                }`}
                id="pay-method-card"
              >
                <CreditCard size={16} />
                <span>Card Pay</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setPaymentMethod('cbe');
                  setFormErrors([]);
                }}
                className={`py-2.5 rounded-xl text-[10px] font-display font-black uppercase tracking-wide transition-all flex flex-col items-center justify-center gap-1 border ${
                  paymentMethod === 'cbe'
                    ? 'bg-[#522d80] text-white border-[#522d80] shadow-md'
                    : 'bg-white text-gray-600 hover:text-[#522d80] border-transparent'
                }`}
                id="pay-method-cbe"
              >
                <Building size={16} />
                <span>CBE Birr</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setPaymentMethod('telebirr');
                  setFormErrors([]);
                }}
                className={`py-2.5 rounded-xl text-[10px] font-display font-black uppercase tracking-wide transition-all flex flex-col items-center justify-center gap-1 border ${
                  paymentMethod === 'telebirr'
                    ? 'bg-[#005fa9] text-white border-[#005fa9] shadow-md'
                    : 'bg-white text-gray-600 hover:text-[#005fa9] border-transparent'
                }`}
                id="pay-method-telebirr"
              >
                <Smartphone size={16} />
                <span>Telebirr</span>
              </button>
            </div>

            {/* RENDER ACTIVE PAYMENT FORM */}
            {paymentMethod === 'card' && (
              <div className="bg-[#1e3f32] text-[#fbf9f1] p-6 rounded-3xl border-2 border-[#1e3f32] relative shadow-lg animate-fade-in">
                <div className="absolute top-4 right-4 text-[10px] font-mono bg-white/15 px-2.5 py-1 rounded-full text-[#f5c249] font-bold">
                  KEE'OL SAFE CARD
                </div>
                
                <div className="space-y-4">
                  <div>
                    <label className="block font-mono text-[9px] text-[#fbf9f1]/70 uppercase mb-1">Card Number</label>
                    <input
                      type="text"
                      maxLength={16}
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, ''))}
                      placeholder="4000 1234 5678 9010"
                      className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-[#f5c249] placeholder-white/30 font-mono tracking-widest"
                      id="input-card-number"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block font-mono text-[9px] text-[#fbf9f1]/70 uppercase mb-1">Expiration Date</label>
                      <input
                        type="text"
                        maxLength={5}
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        placeholder="MM/YY"
                        className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-[#f5c249] placeholder-white/30 font-mono"
                        id="input-card-expiry"
                      />
                    </div>
                    <div>
                      <label className="block font-mono text-[9px] text-[#fbf9f1]/70 uppercase mb-1">CVV Security Code</label>
                      <input
                        type="password"
                        maxLength={3}
                        value={cardCVV}
                        onChange={(e) => setCardCVV(e.target.value.replace(/\D/g, ''))}
                        placeholder="***"
                        className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-[#f5c249] placeholder-white/30 font-mono"
                        id="input-card-cvv"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {paymentMethod === 'cbe' && (
              <div className="bg-[#522d80] text-[#fbf9f1] p-6 rounded-3xl border-2 border-[#522d80] relative shadow-lg animate-fade-in">
                <div className="absolute top-4 right-4 text-[10px] font-mono bg-white/15 px-2.5 py-1 rounded-full text-[#f5c249] font-bold">
                  CBE MOB-PAY
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block font-mono text-[9px] text-purple-200 uppercase mb-1">CBE Account Number</label>
                    <input
                      type="text"
                      maxLength={15}
                      value={cbeAccount}
                      onChange={(e) => setCbeAccount(e.target.value.replace(/\D/g, ''))}
                      placeholder="1000123456789"
                      className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-[#f5c249] placeholder-white/30 font-mono tracking-widest"
                      id="input-cbe-account"
                    />
                  </div>

                  <div>
                    <label className="block font-mono text-[9px] text-purple-200 uppercase mb-1">CBE Birr reference or PIN</label>
                    <input
                      type="text"
                      maxLength={12}
                      value={cbeReference}
                      onChange={(e) => setCbeReference(e.target.value)}
                      placeholder="FT26180XXXXX or confirmation code"
                      className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-[#f5c249] placeholder-white/30 font-mono"
                      id="input-cbe-reference"
                    />
                  </div>
                </div>
              </div>
            )}

            {paymentMethod === 'telebirr' && (
              <div className="bg-[#005fa9] text-[#fbf9f1] p-6 rounded-3xl border-2 border-[#005fa9] relative shadow-lg animate-fade-in">
                <div className="absolute top-4 right-4 text-[10px] font-mono bg-white/15 px-2.5 py-1 rounded-full text-[#f5c249] font-bold">
                  TELEBIRR PAY
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block font-mono text-[9px] text-blue-100 uppercase mb-1">Telebirr Mobile Number</label>
                    <input
                      type="tel"
                      value={telebirrPhone}
                      onChange={(e) => setTelebirrPhone(e.target.value)}
                      placeholder="e.g. 0912345678"
                      className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-[#f5c249] placeholder-white/30 font-mono tracking-wide"
                      id="input-telebirr-phone"
                    />
                  </div>

                  <div>
                    <label className="block font-mono text-[9px] text-blue-100 uppercase mb-1">Telebirr Wallet PIN</label>
                    <input
                      type="password"
                      maxLength={6}
                      value={telebirrPin}
                      onChange={(e) => setTelebirrPin(e.target.value.replace(/\D/g, ''))}
                      placeholder="••••"
                      className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-[#f5c249] placeholder-white/30 font-mono tracking-widest"
                      id="input-telebirr-pin"
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="border border-[#1e3f32]/15 rounded-2xl p-4 bg-[#fbf9f1] text-xs space-y-1 text-[#1e3f32]/80">
              <p className="font-bold flex items-center gap-1 text-[#d94e34] uppercase"><Check size={14} /> SECURE MOCK GATEWAY</p>
              <p>Your transactions are secured by a local sandbox simulator environment. Feel free to input any mock credentials to authorize and fulfill your gourmet order.</p>
            </div>
          </div>
        )}

        {/* BOTTOM SUMMARY & CONTROL FOOTER (PROMO WRAPPER F-CUST-05) */}
        <div className="bg-[#f2ebd1] p-5 border-t-4 border-[#1e3f32] space-y-4">
          
          {/* Promo application wrapper (Only shown on Step 1) */}
          {wizardStep === 1 && cart.length > 0 && (
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Ticket className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#1e3f32]/50" size={16} />
                <input
                  type="text"
                  placeholder="HAVE A PROMO? (KEEOL20, WELCOME10)"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  className="w-full pl-10 pr-3 py-2.5 bg-white border-2 border-[#1e3f32]/10 focus:border-[#1e3f32] rounded-xl text-xs uppercase outline-none text-[#1e3f32] font-black"
                  id="promo-input"
                />
              </div>
              <button
                onClick={handleApplyPromo}
                className="px-4 bg-[#1e3f32] text-[#f5c249] hover:bg-[#d94e34] hover:text-white rounded-xl font-display font-black text-xs uppercase transition-all"
                id="apply-promo-btn"
              >
                Apply
              </button>
            </div>
          )}

          {/* Promo Feedback Messages */}
          {promoError && <p className="text-xs text-[#e0533c] font-bold text-left">* {promoError}</p>}
          {promoSuccess && <p className="text-xs text-[#2b5a47] font-bold text-left flex items-center gap-1"><Check size={12} /> {promoSuccess}</p>}

          {/* Pricing Ledger summary */}
          {cart.length > 0 && (
            <div className="space-y-1.5 text-xs font-semibold border-b border-[#1e3f32]/10 pb-3">
              <div className="flex justify-between text-[#1e3f32]/70">
                <span>Basket Subtotal</span>
                <span>${subtotal.toFixed(2)} <span className="text-[10px] font-mono opacity-60">({(subtotal * USD_TO_ETB).toFixed(2)} Br)</span></span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-[#d94e34]">
                  <span>Discount ({activePromo?.discountPercent}%)</span>
                  <span>-${discountAmount.toFixed(2)} <span className="text-[10px] font-mono opacity-85">(-{(discountAmount * USD_TO_ETB).toFixed(2)} Br)</span></span>
                </div>
              )}
              <div className="flex justify-between text-[#1e3f32]/70">
                <span>Service Charge (10% standard)</span>
                <span>+${serviceCharge.toFixed(2)} <span className="text-[10px] font-mono opacity-60">(+{(serviceCharge * USD_TO_ETB).toFixed(2)} Br)</span></span>
              </div>
              <div className="flex justify-between text-[#1e3f32]/70">
                <span>VAT (15% Adama/Oromia)</span>
                <span>+${vat.toFixed(2)} <span className="text-[10px] font-mono opacity-60">(+{(vat * USD_TO_ETB).toFixed(2)} Br)</span></span>
              </div>
              {deliveryFee > 0 && (
                <div className="flex justify-between text-[#1e3f32]/70">
                  <span>Delivery Service Fee</span>
                  <span>+${deliveryFee.toFixed(2)} <span className="text-[10px] font-mono opacity-60">(+{(deliveryFee * USD_TO_ETB).toFixed(2)} Br)</span></span>
                </div>
              )}
              <div className="flex justify-between text-xs font-display font-black text-[#1e3f32] pt-1.5 border-t border-dashed border-[#1e3f32]/10 mt-1">
                <span>Final Total Price (USD)</span>
                <span>${total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm font-display font-black text-[#d94e34]">
                <span>Required Amount (ETB)</span>
                <span>{(total * USD_TO_ETB).toFixed(2)} Br</span>
              </div>
            </div>
          )}

          {/* Navigation Controls */}
          <div className="flex gap-3">
            {cart.length > 0 && (
              <button
                type="button"
                onClick={handlePrintCart}
                className="px-4 bg-[#1e3f32]/10 text-[#1e3f32] hover:bg-[#1e3f32] hover:text-[#f5c249] border border-[#1e3f32]/20 rounded-2xl font-display font-black uppercase text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                title="Print Basket Receipt"
                id="print-cart-btn"
              >
                <Printer size={16} /> Print
              </button>
            )}

            {wizardStep > 1 && (
              <button
                onClick={handlePrevStep}
                className="flex-1 py-3.5 bg-white text-[#1e3f32] border-2 border-[#1e3f32] hover:bg-gray-100 rounded-2xl font-display font-black uppercase text-xs transition-all flex items-center justify-center gap-1"
                id="wizard-back-btn"
              >
                <ChevronLeft size={16} /> Back
              </button>
            )}

            {wizardStep < 3 ? (
              <button
                onClick={handleNextStep}
                disabled={cart.length === 0}
                className="flex-[2] py-3.5 bg-[#1e3f32] text-[#f5c249] hover:bg-[#d94e34] hover:text-white rounded-2xl font-display font-black uppercase text-xs transition-all shadow-md flex items-center justify-center gap-1 disabled:opacity-50 border-2 border-[#1e3f32]"
                id="wizard-next-btn"
              >
                Next Step <ChevronRight size={16} />
              </button>
            ) : (
              <button
                onClick={handleSubmitCheckout}
                className="flex-[2] py-3.5 bg-[#d94e34] text-white hover:bg-[#1e3f32] hover:text-[#f5c249] rounded-2xl font-display font-black uppercase text-xs transition-all shadow-md flex items-center justify-center gap-1.5 border-2 border-[#d94e34]"
                id="wizard-submit-btn"
              >
                💳 PAY &amp; REDIRECT • {(total * USD_TO_ETB).toFixed(2)} Br
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
