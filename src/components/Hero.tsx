import React from 'react';
import { ArrowDown, Star, Sparkles, Flame, Clock } from 'lucide-react';

interface HeroProps {
  onReserveClick: () => void;
  onExploreClick: () => void;
}

export default function Hero({ onReserveClick, onExploreClick }: HeroProps) {
  return (
    <section id="hero" className="relative bg-[#fbf9f1] pt-8 pb-16 overflow-hidden">
      {/* Background Decorative Vector Grids / Outlines */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.03]">
        <div className="absolute top-10 left-10 w-32 h-32 border-4 border-dashed border-[#1e3f32] rounded-full"></div>
        <div className="absolute bottom-20 right-10 w-48 h-48 border-4 border-[#1e3f32] rotate-12 rounded-3xl"></div>
        <div className="absolute top-1/2 left-2/3 w-20 h-20 border-2 border-[#1e3f32] rotate-45"></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-8 grid md:grid-cols-12 gap-8 items-center">
        {/* Left column: Text content */}
        <div className="md:col-span-6 flex flex-col items-start space-y-6 text-left">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#1e3f32]/5 border border-[#1e3f32]/10 rounded-full text-xs text-[#1e3f32] font-mono">
            <Sparkles size={14} className="text-[#f5c249] fill-[#f5c249]" />
            <span>ESTABLISHED IN JUNE 2026</span>
          </div>

          <h1 className="font-display font-black text-5xl sm:text-6xl md:text-7xl leading-[0.95] text-[#1e3f32] tracking-tight">
            DELICIOUS <br />
            <span className="text-[#d94e34]">KEE'OL</span> <br />
            KITCHEN
          </h1>

          <p className="text-lg text-[#1e3f32]/80 font-sans max-w-lg leading-relaxed">
            Where fresh ingredients meet fun flavors. Experience our legendary double smashed burgers, artisanal truffle-drizzled pizzas, and handcrafted refreshing beverages.
          </p>

          <div className="flex flex-wrap gap-4 w-full pt-2">
            <button
              onClick={onExploreClick}
              className="px-8 py-4 bg-[#1e3f32] text-[#f5c249] rounded-2xl font-display font-black tracking-wide uppercase hover:bg-[#d94e34] hover:text-white transition-all duration-300 shadow-lg hover:-translate-y-1 border-2 border-[#1e3f32]"
              id="hero-explore-btn"
            >
              Explore Menu
            </button>
            <button
              onClick={onReserveClick}
              className="px-8 py-4 bg-transparent text-[#1e3f32] border-2 border-[#1e3f32] rounded-2xl font-display font-black tracking-wide uppercase hover:bg-[#1e3f32]/5 transition-all duration-300 hover:-translate-y-1"
              id="hero-reserve-btn"
            >
              Book Table
            </button>
          </div>

          {/* Core Specs / Mini Badges */}
          <div className="grid grid-cols-3 gap-4 pt-6 w-full border-t border-[#1e3f32]/10">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-[#f5c249]/20 text-[#ebaf2e] rounded-xl">
                <Flame size={18} />
              </div>
              <div className="text-left">
                <p className="font-display font-bold text-sm text-[#1e3f32]">100% Fresh</p>
                <p className="text-[11px] text-[#1e3f32]/60">Angus Beef</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="p-2 bg-[#d94e34]/10 text-[#d94e34] rounded-xl">
                <Clock size={18} />
              </div>
              <div className="text-left">
                <p className="font-display font-bold text-sm text-[#1e3f32]">Fast Service</p>
                <p className="text-[11px] text-[#1e3f32]/60">Within 15 mins</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="p-2 bg-[#1e3f32]/10 text-[#1e3f32] rounded-xl">
                <Star size={18} className="fill-[#1e3f32]" />
              </div>
              <div className="text-left">
                <p className="font-display font-bold text-sm text-[#1e3f32]">4.9 Rated</p>
                <p className="text-[11px] text-[#1e3f32]/60">By 1,200+ guests</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right column: Image container matching the BunBite mockup */}
        <div className="md:col-span-6 relative flex items-center justify-center">
          <div className="relative w-full max-w-md aspect-square md:aspect-[4/5] lg:aspect-square bg-[#2b5a47] rounded-[40px] border-4 border-[#1e3f32] shadow-2xl overflow-hidden flex items-center justify-center group">
            {/* Background pattern */}
            <div className="absolute inset-0 bg-[radial-gradient(#f5c249_1.5px,transparent_1.5px)] [background-size:16px_16px] opacity-10"></div>
            
            {/* Main appetizing gourmet burger image */}
            <img
              src="/src/assets/images/keeol_hero_burger_1782818802058.jpg"
              alt="Kee'ol Signature Burger"
              className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
              referrerPolicy="no-referrer"
              id="hero-burger-image"
            />

            {/* Accent frame overlay */}
            <div className="absolute inset-4 border-2 border-dashed border-[#f5c249]/40 rounded-[28px] pointer-events-none"></div>

            {/* Rotating Yellow badge "Reserve a Table" directly matching BunBite screenshot */}
            <div 
              onClick={onReserveClick}
              className="absolute -bottom-4 -right-4 w-32 h-32 bg-[#f5c249] text-[#1e3f32] rounded-full border-4 border-[#1e3f32] shadow-lg flex flex-col items-center justify-center cursor-pointer hover:scale-105 hover:bg-[#d94e34] hover:text-white transition-all duration-300 group z-10"
            >
              <div className="relative w-full h-full flex items-center justify-center">
                <Star size={14} className="absolute top-3 text-[#1e3f32] group-hover:text-white" />
                <p className="font-display font-black text-center text-xs leading-none tracking-tighter select-none rotate-[-8deg] uppercase px-2">
                  Reserve <br />a Table
                </p>
                <span className="absolute bottom-3 font-bold text-sm">→</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Repeating Banner ticker matching screenshot: HAPPY BITES * FUN FLAVORS * SO TASTY */}
      <div className="w-full bg-[#f5c249] border-y-4 border-[#1e3227] py-3 mt-12 overflow-hidden rotate-[-1deg] scale-[1.02]">
        <div className="flex whitespace-nowrap animate-[marquee_25s_linear_infinite] gap-8">
          {Array(4).fill([
            { text: 'HAPPY BITES', emoji: '🍔' },
            { text: 'FUN FLAVORS', emoji: '🍕' },
            { text: 'SO TASTY', emoji: '🔥' },
            { text: 'FAST & FRESH', emoji: '⚡' },
            { text: 'SNACK TIMES', emoji: '🍟' },
          ]).flat().map((item, idx) => (
            <div key={idx} className="flex items-center gap-3">
              <span className="font-display font-black text-lg md:text-xl text-[#1e3f32] tracking-wider uppercase">
                {item.text}
              </span>
              <span className="text-[#d94e34] text-lg">{item.emoji}</span>
              <span className="text-[#1e3f32] font-bold">•</span>
            </div>
          ))}
        </div>
      </div>

      {/* Custom Keyframe animations for marquee */}
      <style>{`
        @keyframes marquee {
          0% { transform: translateX(0%); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </section>
  );
}
