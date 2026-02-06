import React, { useState, useEffect } from 'react';
import { 
  Calendar, 
  Users, 
  Clock, 
  Mail, 
  Phone, 
  User, 
  CheckCircle2, 
  Gift, 
  Award, 
  Sparkles, 
  Cake, 
  Camera, 
  Music, 
  Wine, 
  Heart,
  Star,
  Smile,
  Flame
} from 'lucide-react';
import { Reservation, CeremonyRatesConfig } from '../types';

interface ReservationSectionProps {
  onAddReservation: (res: Omit<Reservation, 'id' | 'createdAt' | 'status'>) => void;
  reservations: Reservation[];
  currentUser?: { name: string; email: string; phone: string } | null;
  ceremonyRates?: CeremonyRatesConfig;
}

export default function ReservationSection({
  onAddReservation,
  reservations,
  currentUser,
  ceremonyRates,
}: ReservationSectionProps) {
  const [name, setName] = useState(currentUser?.name || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [guests, setGuests] = useState(2);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [message, setMessage] = useState('');
  
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Special Ceremony Package States
  const [isCeremony, setIsCeremony] = useState(false);
  const [ceremonyType, setCeremonyType] = useState<string>('');
  const [ceremonyStyle, setCeremonyStyle] = useState<'standard' | 'premium' | 'deluxe'>('standard');
  const [addons, setAddons] = useState<string[]>([]);

  // Compute dynamic options based on custom arrays or standard defaults
  const activeTypes = ceremonyRates?.customTypes && ceremonyRates.customTypes.length > 0 
    ? ceremonyRates.customTypes 
    : [
        { id: 'birthday', name: 'Birthday', basePrice: ceremonyRates?.birthdayBase ?? 50, iconName: 'Gift' },
        { id: 'graduation', name: 'Graduation', basePrice: ceremonyRates?.graduationBase ?? 60, iconName: 'Award' },
        { id: 'anniversary', name: 'Anniversary', basePrice: ceremonyRates?.anniversaryBase ?? 55, iconName: 'Heart' },
        { id: 'ceremony_other', name: 'Other Party', basePrice: ceremonyRates?.otherBase ?? 75, iconName: 'Sparkles' }
      ];

  const activeAddons = ceremonyRates?.customAddons && ceremonyRates.customAddons.length > 0
    ? ceremonyRates.customAddons
    : [
        { id: 'cake', name: 'Celebration Cake', price: ceremonyRates?.addonCakePrice ?? 45, description: 'Customized signature recipe', iconName: 'Cake', priceUnit: 'flat' as const },
        { id: 'music', name: 'DJ Set / Live Duo', price: ceremonyRates?.addonMusicPrice ?? 150, description: 'Professional audio gear', iconName: 'Music', priceUnit: 'flat' as const },
        { id: 'photographer', name: 'Dedicated Photographer', price: ceremonyRates?.addonPhotographerPrice ?? 120, description: '2-hour raw & edited shoot', iconName: 'Camera', priceUnit: 'flat' as const },
        { id: 'champagne', name: 'Champagne Toast', price: ceremonyRates?.addonChampagnePerGuest ?? 8, description: 'Fine bubbly per guest', iconName: 'Wine', priceUnit: 'guest' as const }
      ];

  // Sync inputs with currentUser session if they login or logout
  useEffect(() => {
    setName(currentUser?.name || '');
    setEmail(currentUser?.email || '');
    setPhone(currentUser?.phone || '');
  }, [currentUser]);

  // Keep ceremonyType synchronized with first active package if deleted or updated
  useEffect(() => {
    if (activeTypes.length > 0) {
      if (!activeTypes.some(t => t.id === ceremonyType)) {
        setCeremonyType(activeTypes[0].id);
      }
    }
  }, [ceremonyRates, activeTypes, ceremonyType]);

  // Adjust default guests count when switching between standard dining and ceremony package
  useEffect(() => {
    if (isCeremony) {
      if (guests < 5) setGuests(15); // standard initial group size for events
    } else {
      if (guests > 10) setGuests(4); // standard group size for normal dining
    }
  }, [isCeremony]);

  // Calculate live ceremony rates based on standard rates set by admin
  const basePerGuest = ceremonyRates?.basePerGuest ?? 25;
  const styleCost = ceremonyStyle === 'premium' ? (ceremonyRates?.stylePremiumCost ?? 100) : ceremonyStyle === 'deluxe' ? (ceremonyRates?.styleDeluxeCost ?? 250) : 0;
  
  const selectedTypeObj = activeTypes.find(t => t.id === ceremonyType) || activeTypes[0];
  const ceremonyBase = selectedTypeObj ? selectedTypeObj.basePrice : 0;

  let addonsCost = 0;
  addons.forEach(addonId => {
    const addonObj = activeAddons.find(a => a.id === addonId);
    if (addonObj) {
      if (addonObj.priceUnit === 'guest') {
        addonsCost += addonObj.price * guests;
      } else {
        addonsCost += addonObj.price;
      }
    }
  });

  const totalCost = (basePerGuest * guests) + ceremonyBase + styleCost + addonsCost;

  const renderIcon = (iconName: string | undefined, className: string) => {
    const size = 18;
    switch (iconName) {
      case 'Gift': return <Gift className={className} size={size} />;
      case 'Award': return <Award className={className} size={size} />;
      case 'Heart': return <Heart className={className} size={size} />;
      case 'Sparkles': return <Sparkles className={className} size={size} />;
      case 'Star': return <Star className={className} size={size} />;
      case 'Smile': return <Smile className={className} size={size} />;
      case 'Flame': return <Flame className={className} size={size} />;
      case 'Cake': return <Cake className={className} size={size} />;
      case 'Music': return <Music className={className} size={size} />;
      case 'Camera': return <Camera className={className} size={size} />;
      case 'Wine': return <Wine className={className} size={size} />;
      default: return <Sparkles className={className} size={size} />;
    }
  };

  const toggleAddon = (addon: string) => {
    if (addons.includes(addon)) {
      setAddons(addons.filter(a => a !== addon));
    } else {
      setAddons([...addons, addon]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!name.trim() || !email.trim() || !phone.trim() || !date || !time) {
      setErrorMsg('Please fill in all required fields marked with *');
      return;
    }

    onAddReservation({
      name,
      email,
      phone,
      guests,
      date,
      time,
      message: message.trim() || undefined,
      isCeremony,
      ceremonyType: isCeremony ? ceremonyType : undefined,
      ceremonyStyle: isCeremony ? ceremonyStyle : undefined,
      ceremonyAddons: isCeremony ? addons : undefined,
      ceremonyPrice: isCeremony ? totalCost : undefined,
    });

    setSubmitted(true);
    
    // Clear form
    setName('');
    setEmail('');
    setPhone('');
    setGuests(2);
    setDate('');
    setTime('');
    setMessage('');
    setIsCeremony(false);
    setAddons([]);
    setCeremonyStyle('standard');

    setTimeout(() => {
      setSubmitted(false);
    }, 6000);
  };

  return (
    <section id="reservations-section" className="bg-[#fbf9f1] py-16 px-4 md:px-8 border-t-4 border-[#1e3f32]/10 relative">
      <div className="max-w-7xl mx-auto">
        
        {/* Main Grid: Form Left, Hours and Image Right */}
        <div className="grid md:grid-cols-12 gap-12 items-start bg-[#f2ebd1] border-4 border-[#1e3f32] rounded-[40px] overflow-hidden shadow-xl">
          
          {/* Left Column: Form (7 cols) */}
          <div className="md:col-span-7 p-6 sm:p-8 md:p-12 text-left">
            <p className="font-mono text-xs font-bold text-[#d94e34] tracking-widest uppercase mb-2">
              RESERVE YOUR TABLE
            </p>
            <h2 className="font-display font-black text-3xl md:text-4xl text-[#1e3f32] leading-none mb-3">
              BOOK YOUR SPOT IN ADVANCE
            </h2>
            <p className="text-sm text-[#1e3f32]/80 font-sans mb-8 leading-relaxed">
              Book your spot and enjoy fresh, fun, and flavorful dining. We offer standard dining tables as well as complete, customized event packages for birthdays, graduations, anniversaries, and special ceremonies with real-time live price calculation.
            </p>

            {/* Segmented Reservation Selector */}
            <div className="grid grid-cols-2 p-1.5 bg-[#1e3f32]/5 rounded-2xl border border-[#1e3f32]/10 mb-8 max-w-md">
              <button
                type="button"
                onClick={() => setIsCeremony(false)}
                className={`py-3 text-xs font-display font-black uppercase rounded-xl transition-all ${!isCeremony ? 'bg-[#1e3f32] text-[#f5c249] shadow-sm' : 'text-[#1e3f32]/60 hover:text-[#1e3f32]'}`}
                id="dining-tab-btn"
              >
                🍽️ Standard Dining
              </button>
              <button
                type="button"
                onClick={() => setIsCeremony(true)}
                className={`py-3 text-xs font-display font-black uppercase rounded-xl transition-all flex items-center justify-center gap-1.5 ${isCeremony ? 'bg-[#1e3f32] text-[#f5c249] shadow-sm' : 'text-[#1e3f32]/60 hover:text-[#1e3f32]'}`}
                id="ceremony-tab-btn"
              >
                🎉 Special Ceremony
              </button>
            </div>

            {submitted ? (
              <div className="bg-[#2b5a47] text-white p-8 rounded-3xl border-2 border-[#1e3f32] text-center animate-fade-in space-y-4 shadow-md">
                <CheckCircle2 size={48} className="text-[#f5c249] mx-auto animate-bounce" />
                <h4 className="font-display font-black text-xl text-[#f5c249] uppercase">RESERVATION REQUESTED!</h4>
                <p className="text-sm opacity-90 font-sans">
                  Thank you! Your booking has been submitted. Check your phone/email shortly for a validation ping from our cashier console.
                </p>
                <div className="pt-2">
                  <span className="font-mono text-xs bg-white/10 px-3 py-1.5 rounded-lg">Status: PENDING VALIDATION</span>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6" id="reservation-form">
                {errorMsg && (
                  <p className="text-xs text-[#e0533c] font-black">* {errorMsg}</p>
                )}

                {/* GUEST CONTACT DETAILS */}
                <div className="space-y-4">
                  <h3 className="font-display font-black text-xs text-[#1e3f32]/60 uppercase tracking-wider">
                    Contact Details
                  </h3>
                  <div className="grid sm:grid-cols-2 gap-4">
                    {/* Name */}
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 text-[#1e3f32]/40" size={16} />
                      <input
                        type="text"
                        placeholder="Full Name *"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full pl-11 pr-4 py-3.5 bg-white border-2 border-[#1e3f32]/10 focus:border-[#1e3f32] rounded-xl outline-none font-sans text-xs font-semibold text-[#1e3f32]"
                        id="res-name-input"
                      />
                    </div>

                    {/* Email */}
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-[#1e3f32]/40" size={16} />
                      <input
                        type="email"
                        placeholder="Email Address *"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full pl-11 pr-4 py-3.5 bg-white border-2 border-[#1e3f32]/10 focus:border-[#1e3f32] rounded-xl outline-none font-sans text-xs font-semibold text-[#1e3f32]"
                        id="res-email-input"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    {/* Phone */}
                    <div className="relative">
                      <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-[#1e3f32]/40" size={16} />
                      <input
                        type="tel"
                        placeholder="Phone Number *"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full pl-11 pr-4 py-3.5 bg-white border-2 border-[#1e3f32]/10 focus:border-[#1e3f32] rounded-xl outline-none font-sans text-xs font-semibold text-[#1e3f32]"
                        id="res-phone-input"
                      />
                    </div>

                    {/* Guest Count Input - Dynamic styled increment/decrement for Ceremonies */}
                    <div className="relative">
                      {!isCeremony ? (
                        <div className="relative">
                          <Users className="absolute left-4 top-1/2 -translate-y-1/2 text-[#1e3f32]/40 text-left pointer-events-none" size={16} />
                          <select
                            value={guests}
                            onChange={(e) => setGuests(Number(e.target.value))}
                            className="w-full pl-11 pr-4 py-3.5 bg-white border-2 border-[#1e3f32]/10 focus:border-[#1e3f32] rounded-xl outline-none font-sans text-xs font-semibold text-[#1e3f32] cursor-pointer appearance-none"
                            id="res-guests-select"
                          >
                            <option value="1">1 Guest</option>
                            <option value="2">2 Guests</option>
                            <option value="3">3 Guests</option>
                            <option value="4">4 Guests</option>
                            <option value="5">5 Guests</option>
                            <option value="6">6 Guests</option>
                            <option value="8">8 Guests</option>
                            <option value="10">10 Guests</option>
                          </select>
                        </div>
                      ) : (
                        <div className="flex items-center border-2 border-[#1e3f32]/10 bg-white rounded-xl overflow-hidden h-12">
                          <button
                            type="button"
                            onClick={() => setGuests(Math.max(5, guests - 1))}
                            className="px-4 h-full bg-gray-50 hover:bg-gray-100 text-[#1e3f32] font-black transition-colors"
                            id="btn-guests-dec"
                          >
                            -
                          </button>
                          <div className="flex-1 flex flex-col justify-center items-center text-center">
                            <span className="text-[9px] text-[#1e3f32]/40 font-mono leading-none">GUESTS</span>
                            <input
                              type="number"
                              min={5}
                              max={200}
                              value={guests}
                              onChange={(e) => setGuests(Math.max(5, Math.min(200, Number(e.target.value) || 5)))}
                              className="w-full text-center outline-none font-display font-black text-xs text-[#1e3f32]"
                              id="res-guests-num"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => setGuests(Math.min(200, guests + 1))}
                            className="px-4 h-full bg-gray-50 hover:bg-gray-100 text-[#1e3f32] font-black transition-colors"
                            id="btn-guests-inc"
                          >
                            +
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* DATE & TIME SELECTION */}
                <div className="space-y-4">
                  <h3 className="font-display font-black text-xs text-[#1e3f32]/60 uppercase tracking-wider">
                    Date & Seating Time
                  </h3>
                  <div className="grid sm:grid-cols-2 gap-4">
                    {/* Date */}
                    <div className="relative flex items-center">
                      <Calendar className="absolute left-4 text-[#1e3f32]/40 pointer-events-none" size={16} />
                      <input
                        type="date"
                        required
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="w-full pl-11 pr-4 py-3.5 bg-white border-2 border-[#1e3f32]/10 focus:border-[#1e3f32] rounded-xl outline-none font-sans text-xs font-semibold text-[#1e3f32]"
                        id="res-date-input"
                      />
                    </div>

                    {/* Time */}
                    <div className="relative flex items-center">
                      <Clock className="absolute left-4 text-[#1e3f32]/40 pointer-events-none" size={16} />
                      <input
                        type="time"
                        required
                        value={time}
                        onChange={(e) => setTime(e.target.value)}
                        className="w-full pl-11 pr-4 py-3.5 bg-white border-2 border-[#1e3f32]/10 focus:border-[#1e3f32] rounded-xl outline-none font-sans text-xs font-semibold text-[#1e3f32]"
                        id="res-time-input"
                      />
                    </div>
                  </div>
                </div>

                {/* CEREMONY PACKAGE OPTIONS (DYNAMICS) */}
                {isCeremony && (
                  <div className="p-6 bg-white border-2 border-[#1e3f32] rounded-3xl space-y-6 animate-fade-in text-[#1e3f32]">
                    <div className="flex items-center gap-2 border-b border-[#1e3f32]/10 pb-3">
                      <Sparkles size={20} className="text-[#f5c249] fill-[#f5c249]" />
                      <h3 className="font-display font-black text-sm uppercase tracking-wide">
                        Customize Ceremony Preferences
                      </h3>
                    </div>

                    {/* 1. Ceremony Type Card Selection */}
                    <div className="space-y-3">
                      <label className="text-[11px] font-bold uppercase tracking-wider text-gray-500 block">
                        Step 1: Ceremony / Event Type
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
                        {activeTypes.map((typeOption) => {
                          const isSelected = ceremonyType === typeOption.id;
                          return (
                            <button
                              key={typeOption.id}
                              type="button"
                              onClick={() => setCeremonyType(typeOption.id)}
                              className={`flex flex-col items-center justify-center p-2 rounded-2xl border-2 transition-all text-center min-h-[95px] w-full overflow-hidden hover:scale-[1.02] active:scale-[0.98] duration-200 cursor-pointer ${isSelected ? 'bg-[#1e3f32] text-white border-[#1e3f32] shadow-sm' : 'bg-gray-50 border-gray-100 hover:border-[#1e3f32]/20'}`}
                            >
                              {renderIcon(typeOption.iconName, isSelected ? 'text-[#f5c249]' : 'text-[#1e3f32]/50')}
                              <span className="text-[10px] font-display font-black uppercase mt-1.5 break-words w-full truncate px-0.5 leading-tight">
                                {typeOption.name}
                              </span>
                              <span className="text-[9px] font-mono opacity-60 mt-0.5">+${typeOption.basePrice}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* 2. Styling Style Options */}
                    <div className="space-y-3">
                      <label className="text-[11px] font-bold uppercase tracking-wider text-gray-500 block">
                        Step 2: Custom Theme & Table Styling
                      </label>
                      <div className="grid sm:grid-cols-3 gap-3">
                        {/* Standard Styling */}
                        <button
                          type="button"
                          onClick={() => setCeremonyStyle('standard')}
                          className={`p-3 sm:p-3.5 text-left rounded-2xl border-2 transition-all flex flex-col justify-between min-h-[135px] sm:min-h-[155px] ${ceremonyStyle === 'standard' ? 'border-[#1e3f32] bg-[#1e3f32]/5 shadow-sm' : 'border-gray-100 hover:border-[#1e3f32]/20 bg-gray-50'}`}
                        >
                          <div>
                            <span className="text-[10px] font-display font-black uppercase block text-[#1e3f32]">Standard Seating</span>
                            <span className="text-[9px] text-[#1e3f32]/70 font-sans block leading-tight mt-1">Elegant tables, standard ambient dimming setup.</span>
                          </div>
                          <span className="text-[9px] font-mono font-black text-green-700 bg-green-50 px-2 py-0.5 rounded-full mt-1.5 w-max shrink-0">INCLUDED</span>
                        </button>

                        {/* Premium Styling */}
                        <button
                          type="button"
                          onClick={() => setCeremonyStyle('premium')}
                          className={`p-3 sm:p-3.5 text-left rounded-2xl border-2 transition-all flex flex-col justify-between min-h-[135px] sm:min-h-[155px] ${ceremonyStyle === 'premium' ? 'border-[#1e3f32] bg-[#1e3f32]/5 shadow-sm' : 'border-gray-100 hover:border-[#1e3f32]/20 bg-gray-50'}`}
                        >
                          <div>
                            <span className="text-[10px] font-display font-black uppercase block text-[#1e3f32]">Premium Setup</span>
                            <span className="text-[9px] text-[#1e3f32]/70 font-sans block leading-tight mt-1">Fresh floral centerpieces, balloon clusters & printed welcome easel.</span>
                          </div>
                          <span className="text-[9px] font-mono font-black text-[#1e3f32]/80 bg-[#1e3f32]/10 px-2 py-0.5 rounded-full mt-1.5 w-max shrink-0">+${ceremonyRates?.stylePremiumCost ?? 100}</span>
                        </button>

                        {/* Deluxe Styling */}
                        <button
                          type="button"
                          onClick={() => setCeremonyStyle('deluxe')}
                          className={`p-3 sm:p-3.5 text-left rounded-2xl border-2 transition-all flex flex-col justify-between min-h-[135px] sm:min-h-[155px] ${ceremonyStyle === 'deluxe' ? 'border-[#1e3f32] bg-[#1e3f32]/5 shadow-sm' : 'border-gray-100 hover:border-[#1e3f32]/20 bg-gray-50'}`}
                        >
                          <div>
                            <span className="text-[10px] font-display font-black uppercase block text-[#1e3f32]">Deluxe Overhead</span>
                            <span className="text-[9px] text-[#1e3f32]/70 font-sans block leading-tight mt-1">Overhead floral canopies, LED marquee letters & dedicated photobooth backdrop.</span>
                          </div>
                          <span className="text-[9px] font-mono font-black text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full mt-1.5 w-max shrink-0">+${ceremonyRates?.styleDeluxeCost ?? 250}</span>
                        </button>
                      </div>
                    </div>

                    {/* 3. Event Extras Addons */}
                    <div className="space-y-3">
                      <label className="text-[11px] font-bold uppercase tracking-wider text-gray-500 block">
                        Step 3: Event Add-ons & Catering Enhancements
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {activeAddons.map((addonOption) => {
                          const isSelected = addons.includes(addonOption.id);
                          return (
                            <button
                              key={addonOption.id}
                              type="button"
                              onClick={() => toggleAddon(addonOption.id)}
                              className={`flex items-center gap-3 p-3 rounded-2xl border-2 transition-all text-left w-full overflow-hidden hover:scale-[1.01] duration-150 cursor-pointer ${isSelected ? 'border-[#1e3f32] bg-[#1e3f32]/5 shadow-sm' : 'border-gray-100 hover:border-[#1e3f32]/20 bg-gray-50'}`}
                            >
                              <div className={`p-2 rounded-xl shrink-0 ${isSelected ? 'bg-[#1e3f32] text-white' : 'bg-white text-gray-400 border border-gray-100'}`}>
                                {renderIcon(addonOption.iconName, isSelected ? 'text-[#f5c249]' : 'text-[#1e3f32]/50')}
                              </div>
                              <div className="flex-1 min-w-0">
                                <span className="text-[10px] font-display font-black uppercase block truncate">{addonOption.name}</span>
                                <span className="text-[9px] text-[#1e3f32]/60 font-mono block leading-tight mt-0.5 truncate">
                                  {addonOption.description || 'Custom choice'} • +${addonOption.price}{addonOption.priceUnit === 'guest' ? '/guest' : ''}
                                </span>
                              </div>
                              <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${isSelected ? 'border-[#1e3f32] bg-[#1e3f32]' : 'border-gray-300'}`}>
                                {isSelected && <div className="w-1.5 h-1.5 bg-white rounded-full"></div>}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* LIVE CALCULATION BILL BOARD */}
                    <div className="bg-[#1e3f32] text-[#fbf9f1] p-5 rounded-2xl space-y-3.5 shadow-md relative overflow-hidden">
                      <div className="absolute top-0 right-0 h-24 w-24 bg-white/5 rounded-full -mr-6 -mt-6"></div>
                      <h4 className="font-display font-black text-xs uppercase tracking-widest text-[#f5c249] flex items-center gap-1">
                        🧾 LIVE ESTIMATED QUOTATION
                      </h4>

                      <div className="space-y-1.5 font-mono text-[11px] opacity-90 border-b border-white/10 pb-3">
                        <div className="flex justify-between">
                          <span>Catering Cost ({guests} Guests × ${basePerGuest}):</span>
                          <span>${basePerGuest * guests}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>{(selectedTypeObj?.name || ceremonyType).toUpperCase()} Base Theme Setup:</span>
                          <span>+${ceremonyBase}</span>
                        </div>
                        {styleCost > 0 && (
                          <div className="flex justify-between">
                            <span>{ceremonyStyle.toUpperCase()} Styling Decor:</span>
                            <span>+${styleCost}</span>
                          </div>
                        )}
                        {addonsCost > 0 && (
                          <div className="flex justify-between">
                            <span>Optional Event Enhancements:</span>
                            <span>+${addonsCost}</span>
                          </div>
                        )}
                      </div>

                      <div className="flex justify-between items-center pt-1">
                        <span className="font-display font-black text-sm uppercase text-white">Estimated Total:</span>
                        <span className="font-display font-black text-xl text-[#f5c249]">${totalCost}</span>
                      </div>
                      <p className="text-[9px] text-gray-400 font-sans italic leading-none">
                        * Prices are dynamically calculated based on official standard rates set by restaurant operations managers.
                      </p>
                    </div>
                  </div>
                )}

                {/* Message */}
                <div>
                  <textarea
                    placeholder={isCeremony ? "Add ceremony coordinator requests (e.g. dietary restrictions, song requests for DJ, cake text label...)" : "Your message / Special requests (e.g. wheelchair access, child seat, window seat...)"}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full p-4 bg-white border-2 border-[#1e3f32]/10 focus:border-[#1e3f32] rounded-xl outline-none font-sans text-xs font-medium text-[#1e3f32] min-h-[80px]"
                    id="res-message-input"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-4 bg-[#1e3f32] text-[#f5c249] hover:bg-[#d94e34] hover:text-white rounded-2xl font-display font-black tracking-wide uppercase text-sm transition-all duration-300 shadow-md border-2 border-[#1e3f32]"
                  id="res-submit-btn"
                >
                  {isCeremony ? `Book ${(selectedTypeObj?.name || ceremonyType).toUpperCase()} Package • $${totalCost}` : 'Make a Table Reservation'}
                </button>
              </form>
            )}
          </div>

          {/* Right Column: Opening Hours & Visual Image Block (5 cols) */}
          <div className="md:col-span-5 h-full relative bg-[#1e3f32] flex flex-col justify-between border-l-4 border-[#1e3f32] min-h-[450px]">
            {/* Background Pattern */}
            <div className="absolute inset-0 bg-[radial-gradient(#f5c249_1.5px,transparent_1.5px)] [background-size:16px_16px] opacity-10"></div>
            
            {/* Hour Block */}
            <div className="p-8 md:p-12 relative z-10 text-center flex flex-col items-center justify-center flex-1">
              <h3 className="font-display font-black text-2xl text-[#f5c249] uppercase tracking-wide mb-6">
                🕒 OPENING HOURS
              </h3>
              
              <div className="space-y-8 w-full max-w-xs">
                {/* Mon - Fri */}
                <div className="bg-[#fbf9f1]/10 border border-white/15 rounded-3xl p-4 text-center hover:bg-[#f5c249]/10 transition-colors">
                  <p className="font-display font-black text-xs text-[#f5c249] tracking-widest uppercase mb-1">MON TO FRI</p>
                  <p className="font-display font-black text-2xl text-white">8:00 AM – 10:00 PM</p>
                </div>
                {/* Sat - Sun */}
                <div className="bg-[#fbf9f1]/10 border border-white/15 rounded-3xl p-4 text-center hover:bg-[#f5c249]/10 transition-colors">
                  <p className="font-display font-black text-xs text-[#f5c249] tracking-widest uppercase mb-1">SAT TO SUN</p>
                  <p className="font-display font-black text-2xl text-white">9:00 AM – 12:00 PM</p>
                </div>
              </div>
            </div>

            {/* Ambient image thumbnail matching layout */}
            <div className="w-full h-44 relative overflow-hidden border-t-4 border-[#1e3f32]">
              <img
                src="https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&q=80&w=600"
                alt="Inside Kee'ol restaurant dining room set up for special event"
                className="w-full h-full object-cover object-center"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1e3f32] to-transparent"></div>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
