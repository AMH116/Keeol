import React, { useState, useEffect } from 'react';
import { X, Check, Plus, Minus, HelpCircle, Star, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { MenuItem, BurgerCustomization, PizzaCustomization, CartItem } from '../types';

interface ConfiguratorProps {
  item: MenuItem | null;
  onClose: () => void;
  onAddToCart: (cartItem: Omit<CartItem, 'cartId'>) => void;
}

export default function Configurators({ item, onClose, onAddToCart }: ConfiguratorProps) {
  if (!item) return null;

  const isBurger = item.category === 'burger';
  const isPizza = item.category === 'pizza';

  // State for Burger Customizer (F-CUST-04)
  const [burgerPatty, setBurgerPatty] = useState<BurgerCustomization['pattyStyle']>('beef');
  const [burgerDoneness, setBurgerDoneness] = useState<BurgerCustomization['doneness']>('medium-well');
  const [burgerMeatCount, setBurgerMeatCount] = useState<number>(1);
  const [burgerAllergens, setBurgerAllergens] = useState<string[]>([]);
  const [burgerNotes, setBurgerNotes] = useState('');

  // State for Pizza Configurator (F-CUST-03)
  const [pizzaSize, setPizzaSize] = useState<PizzaCustomization['size']>('medium');
  const [pizzaCrust, setPizzaCrust] = useState<PizzaCustomization['crust']>('classic-thin');
  const [pizzaExtraCheese, setPizzaExtraCheese] = useState(false);
  const [pizzaNotes, setPizzaNotes] = useState('');
  
  // Custom toppings with half-half coverage! (Left Half, Right Half, Whole)
  interface ToppingCoverage {
    name: string;
    coverage: 'whole' | 'left' | 'right' | 'none';
    cost: number;
    color: string;
  }
  const [pizzaToppings, setPizzaToppings] = useState<ToppingCoverage[]>([
    { name: 'Pepperoni', coverage: 'none', cost: 1.50, color: '#b91c1c' },
    { name: 'Italian Sausage', coverage: 'none', cost: 1.75, color: '#78350f' },
    { name: 'Mushrooms', coverage: 'none', cost: 1.25, color: '#d1fae5' },
    { name: 'Black Olives', coverage: 'none', cost: 1.00, color: '#111827' },
    { name: 'Bell Peppers', coverage: 'none', cost: 1.00, color: '#16a34a' },
    { name: 'Jalapeños', coverage: 'none', cost: 1.25, color: '#15803d' },
    { name: 'Pineapple', coverage: 'none', cost: 1.50, color: '#fbbf24' },
  ]);

  const toggleAllergen = (allergen: string) => {
    setBurgerAllergens(prev =>
      prev.includes(allergen) ? prev.filter(a => a !== allergen) : [...prev, allergen]
    );
  };

  // Dynamic Price Calculations
  const [totalPrice, setTotalPrice] = useState(item.price);

  useEffect(() => {
    let price = item.price;

    if (isBurger) {
      // Patty multiplying logic (+3.50 for double, +6.00 for triple)
      if (burgerMeatCount === 2) price += 3.50;
      if (burgerMeatCount === 3) price += 6.00;
      
      // Premium patties
      if (burgerPatty === 'vegan') price += 1.50;
    }

    if (isPizza) {
      // Size pricing
      if (pizzaSize === 'small') price -= 2.00;
      if (pizzaSize === 'large') price += 4.00;

      // Crust pricing
      if (pizzaCrust === 'stuffed-crust') price += 2.50;
      if (pizzaCrust === 'deep-dish') price += 2.00;
      if (pizzaCrust === 'gluten-free') price += 1.50;

      // Extra cheese pricing
      if (pizzaExtraCheese) price += 2.00;

      // Toppings half-pricing rules: full price if whole, half price if left/right!
      pizzaToppings.forEach((top) => {
        if (top.coverage === 'whole') price += top.cost;
        if (top.coverage === 'left' || top.coverage === 'right') price += top.cost * 0.6; // 60% of price
      });
    }

    setTotalPrice(price);
  }, [item, isBurger, isPizza, burgerPatty, burgerMeatCount, pizzaSize, pizzaCrust, pizzaExtraCheese, pizzaToppings]);

  const handleToppingCoverageChange = (toppingName: string, coverage: ToppingCoverage['coverage']) => {
    setPizzaToppings(prev =>
      prev.map(t => (t.name === toppingName ? { ...t, coverage } : t))
    );
  };

  const handleAdd = () => {
    if (isBurger) {
      const customizations: BurgerCustomization = {
        pattyStyle: burgerPatty,
        doneness: burgerDoneness,
        meatCount: burgerMeatCount,
        allergensToRemove: burgerAllergens,
        specialInstructions: burgerNotes,
      };

      onAddToCart({
        menuItem: item,
        quantity: 1,
        customizationType: 'burger',
        burgerCustomization: customizations,
        totalPrice: totalPrice,
      });
    } else if (isPizza) {
      // Map toppings
      const activeToppings = pizzaToppings
        .filter(t => t.coverage !== 'none')
        .map(t => `${t.name} (${t.coverage.toUpperCase()})`);

      const customizations: PizzaCustomization = {
        size: pizzaSize,
        crust: pizzaCrust,
        toppings: activeToppings,
        extraCheese: pizzaExtraCheese,
        specialInstructions: pizzaNotes,
      };

      onAddToCart({
        menuItem: item,
        quantity: 1,
        customizationType: 'pizza',
        pizzaCustomization: customizations,
        totalPrice: totalPrice,
      });
    }

    onClose();
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      transition={{ duration: 0.2 }}
      className="fixed inset-0 bg-[#1e3f32]/70 backdrop-blur-md flex items-center justify-center z-50 p-4 overflow-y-auto"
    >
      <motion.div 
        initial={{ opacity: 0, y: 15, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", duration: 0.4, bounce: 0.15 }}
        className="bg-[#fbf9f1] border-4 border-[#1e3f32] rounded-[36px] w-full max-w-4xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] relative"
        id="configurator-modal"
      >
        {/* Modal Header */}
        <div className="bg-[#1e3f32] p-6 text-white flex items-center justify-between border-b-4 border-[#1e3f32]">
          <div className="flex items-center gap-2">
            <Sparkles className="text-[#f5c249] fill-[#f5c249] animate-pulse" size={20} />
            <h3 className="font-display font-black text-2xl tracking-tight text-[#f5c249] uppercase">
              {isBurger ? '🔥 ADVANCED BURGER CANVAS' : '🍕 PIZZA CONFIGURATOR ENGINE'}
            </h3>
          </div>
          <button 
            onClick={onClose}
            className="bg-white/10 text-white hover:bg-white/20 hover:text-[#f5c249] p-2 rounded-full transition-all"
            id="close-configurator-btn"
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal Main Content (Scrollable Grid) */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8 grid md:grid-cols-2 gap-8">
          
          {/* LEFT PANEL: Interactive Visualizer Canvas */}
          <div className="bg-[#f2ebd1] border-2 border-[#1e3f32] rounded-3xl p-6 flex flex-col items-center justify-center min-h-[300px] relative overflow-hidden shadow-inner">
            <div className="absolute top-4 left-4 text-[#1e3f32]/40 font-mono text-[10px] font-bold">
              REAL-TIME UI VISUALIZER
            </div>

            {/* Render Pizza Visualizer */}
            {isPizza && (
              <div className="relative w-64 h-64 flex items-center justify-center">
                {/* Pizza Plate/Crust */}
                <div className={`relative w-56 h-56 rounded-full bg-[#e3a857] border-4 border-[#854d0e] flex items-center justify-center transition-all shadow-md ${
                  pizzaSize === 'small' ? 'scale-75' : pizzaSize === 'large' ? 'scale-110' : 'scale-95'
                }`}>
                  {/* Marinara base */}
                  <div className="w-48 h-48 rounded-full bg-[#dc2626] border-2 border-[#b91c1c] flex items-center justify-center overflow-hidden">
                    {/* Mozzarella cheese */}
                    <div className="w-44 h-44 rounded-full bg-[#fef08a] border border-[#fde047] opacity-90 relative">
                      
                      {/* Extra cheese layer */}
                      {pizzaExtraCheese && (
                        <div className="absolute inset-2 bg-[#fef9c3] rounded-full opacity-80 border-2 border-dashed border-[#f5c249] animate-pulse"></div>
                      )}

                      {/* Halves Splitter indicator */}
                      <div className="absolute inset-y-0 left-1/2 w-0.5 border-l border-dashed border-[#1e3f32]/25"></div>

                      {/* Toppings visualization dots */}
                      {pizzaToppings.map((top) => {
                        if (top.coverage === 'none') return null;
                        
                        // Let's draw structured dots based on half
                        const items = [];
                        const count = 12;
                        for (let i = 0; i < count; i++) {
                          const angle = (i * 360) / count;
                          const r = 30 + Math.random() * 40;
                          const x = 88 + r * Math.cos((angle * Math.PI) / 180);
                          const y = 88 + r * Math.sin((angle * Math.PI) / 180);

                          const isLeft = x < 88;
                          const isRight = x > 88;

                          if (top.coverage === 'whole' || (top.coverage === 'left' && isLeft) || (top.coverage === 'right' && isRight)) {
                            items.push(
                              <div
                                key={i}
                                className="absolute w-3.5 h-3.5 rounded-full shadow-sm animate-bounce"
                                style={{
                                  backgroundColor: top.color,
                                  left: `${x}px`,
                                  top: `${y}px`,
                                  transform: `translate(-50%, -50%)`,
                                  border: '1px solid rgba(0,0,0,0.25)'
                                }}
                                title={top.name}
                              />
                            );
                          }
                        }
                        return <React.Fragment key={top.name}>{items}</React.Fragment>;
                      })}

                    </div>
                  </div>
                </div>
                {/* Quick crust display text */}
                <div className="absolute bottom-2 bg-[#1e3f32] text-[#f5c249] font-mono text-[9px] px-2.5 py-1 rounded-full uppercase font-bold border border-[#f5c249]/20">
                  {pizzaSize.toUpperCase()} size • {pizzaCrust.replace('-', ' ').toUpperCase()} crust
                </div>
              </div>
            )}

            {/* Render Burger Visualizer stack (F-CUST-04) */}
            {isBurger && (
              <div className="flex flex-col items-center justify-center w-full py-8 space-y-1.5 max-w-[200px]">
                {/* Top Bun */}
                <div className="w-36 h-10 bg-[#e5a93b] rounded-t-full border-2 border-[#1e3f32] flex items-center justify-center relative shadow-md">
                  <div className="absolute top-1 flex gap-2">
                    {Array(4).fill(0).map((_, i) => <div key={i} className="w-1 h-0.5 bg-white/70 rounded-full rotate-45" />)}
                  </div>
                </div>

                {/* Sauce Layer */}
                <div className="w-32 h-1.5 bg-[#dc2626] rounded-full border border-[#1e3f32] relative z-10"></div>

                {/* Condiment/Onions */}
                {!burgerAllergens.includes('Onions') && (
                  <div className="flex gap-1 justify-center relative z-10">
                    <div className="w-10 h-2 bg-pink-100 rounded-full border border-[#1e3f32] -rotate-12" />
                    <div className="w-8 h-2 bg-pink-100 rounded-full border border-[#1e3f32] rotate-12" />
                  </div>
                )}

                {/* Melted Cheese (only if not dairy allergen) */}
                {!burgerAllergens.includes('Dairy') && (
                  <div className="w-34 h-2 bg-[#fde047] rounded-md border-b-2 border-dashed border-[#eab308] relative">
                    <div className="absolute -bottom-1 left-4 w-3 h-3 bg-[#fde047] rotate-45 rounded-sm"></div>
                    <div className="absolute -bottom-1 right-8 w-3 h-3 bg-[#fde047] rotate-45 rounded-sm"></div>
                  </div>
                )}

                {/* Multi-Patties Stack! Response to burgerMeatCount */}
                {Array(burgerMeatCount).fill(0).map((_, i) => (
                  <div key={i} className="flex flex-col items-center -space-y-1 w-full animate-fade-in">
                    {/* Smashed Patty */}
                    <div className="w-36 h-6 bg-[#6b4423] rounded-lg border-2 border-[#1e3f32] flex items-center justify-center relative shadow-md">
                      <span className="font-mono text-[8px] text-white/50">{burgerPatty.toUpperCase()} PATTY</span>
                    </div>
                    {/* Extra melted cheese inside stack if not single and no dairy */}
                    {i < burgerMeatCount - 1 && !burgerAllergens.includes('Dairy') && (
                      <div className="w-32 h-1 bg-[#fbbf24] z-10"></div>
                    )}
                  </div>
                ))}

                {/* Fresh Lettuce */}
                <div className="w-34 h-3 bg-[#22c55e] rounded-md border-2 border-dashed border-[#166534] relative"></div>

                {/* Bottom Bun */}
                <div className="w-34 h-6 bg-[#e5a93b] rounded-b-xl border-2 border-[#1e3f32] shadow-sm"></div>

                {/* Visual Attributes */}
                <div className="pt-4 text-center">
                  <span className="bg-[#1e3f32] text-[#f5c249] font-mono text-[9px] px-2.5 py-1 rounded-full uppercase font-bold border border-[#f5c249]/20">
                    {burgerMeatCount === 1 ? 'Single' : burgerMeatCount === 2 ? 'Double' : 'Triple'} {burgerPatty.toUpperCase()} • {burgerDoneness.replace('-', ' ').toUpperCase()}
                  </span>
                </div>
              </div>
            )}

            <div className="mt-4 text-center">
              <span className="font-display font-black text-3xl text-[#1e3f32]">
                ${totalPrice.toFixed(2)}
              </span>
            </div>
          </div>

          {/* RIGHT PANEL: Customization Options Form */}
          <div className="flex flex-col justify-between">
            <div className="space-y-6 text-left">
              <div>
                <h4 className="font-display font-black text-2xl text-[#1e3f32]">{item.name}</h4>
                <p className="text-sm text-[#1e3f32]/50 mt-1 font-bold">{item.description}</p>
              </div>

              {/* BURGER BUILDER FORM */}
              {isBurger && (
                <div className="space-y-5">
                  {/* Patty Style */}
                  <div>
                    <label className="block font-display font-black text-xs uppercase tracking-wide text-[#1e3f32] mb-2">
                      1. SELECT PATTY STYLE
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {(['beef', 'crispy-chicken', 'grilled-chicken', 'vegan'] as const).map((style) => (
                        <button
                          key={style}
                          onClick={() => setBurgerPatty(style)}
                          className={`px-4 py-2.5 border-2 rounded-xl text-left font-display font-black text-xs uppercase transition-all ${
                            burgerPatty === style
                              ? 'bg-[#1e3f32] text-white border-[#1e3f32]'
                              : 'bg-white text-[#1e3f32]/80 border-[#1e3f32]/10 hover:border-[#1e3f32]/40'
                          }`}
                        >
                          {style.replace('-', ' ')} {style === 'vegan' && '(+$1.50)'}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Meat Count (Single, Double, Triple) */}
                  <div>
                    <label className="block font-display font-black text-xs uppercase tracking-wide text-[#1e3f32] mb-2">
                      2. PATTY QUANTITY (SMASH MULTIPLIER)
                    </label>
                    <div className="flex items-center gap-3 bg-[#1e3f32]/5 p-2 rounded-2xl border border-[#1e3f32]/10">
                      <button
                        onClick={() => setBurgerMeatCount(prev => Math.max(1, prev - 1))}
                        disabled={burgerMeatCount <= 1}
                        className="bg-white text-[#1e3f32] border border-[#1e3f32]/20 rounded-xl p-2 hover:bg-[#1e3f32] hover:text-white transition-all disabled:opacity-40"
                      >
                        <Minus size={16} />
                      </button>
                      <div className="flex-1 text-center">
                        <span className="font-display font-black text-base text-[#1e3f32] uppercase">
                          {burgerMeatCount === 1 ? 'Single Patty' : burgerMeatCount === 2 ? 'Double Patties (+$3.50)' : 'Triple Patties (+$6.00)'}
                        </span>
                      </div>
                      <button
                        onClick={() => setBurgerMeatCount(prev => Math.min(3, prev + 1))}
                        disabled={burgerMeatCount >= 3}
                        className="bg-white text-[#1e3f32] border border-[#1e3f32]/20 rounded-xl p-2 hover:bg-[#1e3f32] hover:text-white transition-all disabled:opacity-40"
                      >
                        <Plus size={16} />
                      </button>
                    </div>
                  </div>

                  {/* Meat Doneness */}
                  {burgerPatty === 'beef' && (
                    <div>
                      <label className="block font-display font-black text-xs uppercase tracking-wide text-[#1e3f32] mb-2">
                        3. CHOOSE BEEF DONENESS
                      </label>
                      <div className="grid grid-cols-4 gap-1.5">
                        {(['medium-rare', 'medium', 'medium-well', 'well-done'] as const).map((temp) => (
                          <button
                            key={temp}
                            onClick={() => setBurgerDoneness(temp)}
                            className={`px-1 py-2 border-2 rounded-lg text-center font-mono text-[9px] font-bold uppercase transition-all ${
                              burgerDoneness === temp
                                ? 'bg-[#1e3f32] text-white border-[#1e3f32]'
                                : 'bg-white text-[#1e3f32]/70 border-[#1e3f32]/10'
                            }`}
                          >
                            {temp.replace('-', ' ')}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Allergen removals */}
                  <div>
                    <label className="block font-display font-black text-xs uppercase tracking-wide text-[#1e3f32] mb-2">
                      ⚠️ ALLERGEN REMOVALS (FLAG DECORATIONS)
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {['Onions', 'Gluten', 'Dairy', 'Sesame', 'Mustard'].map((allergen) => (
                        <button
                          key={allergen}
                          onClick={() => toggleAllergen(allergen)}
                          className={`px-3 py-1.5 border-2 rounded-xl font-display font-black text-[10px] uppercase flex items-center gap-1.5 transition-all ${
                            burgerAllergens.includes(allergen)
                              ? 'bg-[#d94e34] text-white border-[#d94e34] scale-102'
                              : 'bg-white text-[#1e3f32]/70 border-[#1e3f32]/10 hover:border-[#d94e34]/30'
                          }`}
                        >
                          {burgerAllergens.includes(allergen) ? <Check size={10} /> : <X size={10} />}
                          No {allergen}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* PIZZA CONFIGURATOR FORM */}
              {isPizza && (
                <div className="space-y-5">
                  {/* Size Select */}
                  <div>
                    <label className="block font-display font-black text-xs uppercase tracking-wide text-[#1e3f32] mb-2">
                      1. SELECT PIZZA SIZE
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {(['small', 'medium', 'large'] as const).map((size) => (
                        <button
                          key={size}
                          onClick={() => setPizzaSize(size)}
                          className={`px-4 py-2.5 border-2 rounded-xl text-center font-display font-black text-xs uppercase transition-all ${
                            pizzaSize === size
                              ? 'bg-[#1e3f32] text-white border-[#1e3f32]'
                              : 'bg-white text-[#1e3f32]/80 border-[#1e3f32]/10 hover:border-[#1e3f32]/40'
                          }`}
                        >
                          {size} {size === 'small' ? '(-$2)' : size === 'large' ? '(+$4)' : ''}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Crust Select */}
                  <div>
                    <label className="block font-display font-black text-xs uppercase tracking-wide text-[#1e3f32] mb-2">
                      2. CHOOSE CRUST STRUCTURE
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {(['classic-thin', 'stuffed-crust', 'deep-dish', 'gluten-free'] as const).map((crust) => (
                        <button
                          key={crust}
                          onClick={() => setPizzaCrust(crust)}
                          className={`px-4 py-2.5 border-2 rounded-xl text-left font-display font-black text-xs uppercase transition-all ${
                            pizzaCrust === crust
                              ? 'bg-[#1e3f32] text-white border-[#1e3f32]'
                              : 'bg-white text-[#1e3f32]/80 border-[#1e3f32]/10'
                          }`}
                        >
                          {crust.replace('-', ' ')} {crust === 'stuffed-crust' ? '(+$2.5)' : crust === 'deep-dish' ? '(+$2)' : crust === 'gluten-free' ? '(+$1.5)' : ''}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Half-Half Toppings Coverage Matrix (F-CUST-03) */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="font-display font-black text-xs uppercase tracking-wide text-[#1e3f32]">
                        3. TOPPINGS COVERAGE MATRIX
                      </label>
                      <span className="text-[10px] font-mono text-[#d94e34]">Each whole: +$1.00-$1.75 | Half: 60%</span>
                    </div>
                    <div className="border border-[#1e3f32]/10 rounded-2xl overflow-hidden max-h-[160px] overflow-y-auto divide-y divide-[#1e3f32]/10 bg-white">
                      {pizzaToppings.map((topping) => (
                        <div key={topping.name} className="flex items-center justify-between p-2 text-xs">
                          <span className="font-display font-bold text-[#1e3f32]">{topping.name} (${topping.cost.toFixed(2)})</span>
                          <div className="flex border border-[#1e3f32]/20 rounded-lg overflow-hidden font-mono text-[9px] font-bold">
                            {(['none', 'left', 'right', 'whole'] as const).map((cover) => (
                              <button
                                key={cover}
                                type="button"
                                onClick={() => handleToppingCoverageChange(topping.name, cover)}
                                className={`px-2.5 py-1 border-r last:border-0 border-[#1e3f32]/20 uppercase transition-all ${
                                  topping.coverage === cover
                                    ? 'bg-[#1e3f32] text-[#f5c249]'
                                    : 'bg-white hover:bg-gray-50 text-gray-500'
                                }`}
                              >
                                {cover}
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Extra cheese toggle */}
                  <div className="flex items-center justify-between bg-[#1e3f32]/5 p-3 rounded-xl border border-[#1e3f32]/10">
                    <div>
                      <p className="font-display font-black text-xs text-[#1e3f32] uppercase">🧀 EXTRA MOZZARELLA LAYER</p>
                      <p className="text-[10px] text-[#1e3f32]/60 font-sans">Covers the whole pizza with melted premium dairy</p>
                    </div>
                    <button
                      onClick={() => setPizzaExtraCheese(prev => !prev)}
                      className={`w-14 h-8 rounded-full p-1 border-2 border-[#1e3f32] transition-colors duration-300 flex ${
                        pizzaExtraCheese ? 'bg-[#1e3f32] justify-end' : 'bg-white justify-start'
                      }`}
                    >
                      <div className={`w-5.5 h-5.5 rounded-full ${pizzaExtraCheese ? 'bg-[#f5c249]' : 'bg-[#1e3f32]'} transition-colors duration-300`} />
                    </button>
                  </div>
                </div>
              )}

              {/* Special Notes box */}
              <div className="mt-4">
                <label className="block font-display font-black text-xs uppercase tracking-wide text-[#1e3f32] mb-1">
                  💡 SPECIAL INSTRUCTIONS
                </label>
                <textarea
                  value={isBurger ? burgerNotes : pizzaNotes}
                  onChange={(e) => isBurger ? setBurgerNotes(e.target.value) : setPizzaNotes(e.target.value)}
                  placeholder="e.g. well toasted bun, light marinara sauce, cut into 8 pieces..."
                  className="w-full bg-white border-2 border-[#1e3f32]/10 focus:border-[#1e3f32] rounded-xl p-3 outline-none font-sans text-xs min-h-[50px] font-medium text-[#1e3f32]"
                  id="config-special-instructions"
                />
              </div>
            </div>

            {/* Modal Bottom Add Bar */}
            <div className="pt-6 border-t border-[#1e3f32]/10 flex gap-4 mt-6">
              <button
                onClick={onClose}
                className="flex-1 py-3 bg-[#e0533c]/10 text-[#e0533c] hover:bg-[#e0533c]/25 border border-[#e0533c]/20 rounded-2xl font-display font-black uppercase text-xs transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleAdd}
                className="flex-[2] py-3 bg-[#1e3f32] text-[#f5c249] hover:bg-[#d94e34] hover:text-white rounded-2xl font-display font-black uppercase text-xs transition-all shadow-md flex items-center justify-center gap-2 border-2 border-[#1e3f32]"
                id="add-customized-cart-btn"
              >
                📥 ADD TO BASKET • ${totalPrice.toFixed(2)}
              </button>
            </div>

          </div>

        </div>
      </motion.div>
    </motion.div>
  );
}
