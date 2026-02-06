import React, { useState } from 'react';
import { Search, SlidersHorizontal, ShoppingCart, Star, Heart, Flame } from 'lucide-react';
import { motion } from 'motion/react';
import { MenuItem, FoodCategory } from '../types';

interface MenuExplorerProps {
  menuItems: MenuItem[];
  onSelectItem: (item: MenuItem) => void;
  onAddToCartDirectly: (item: MenuItem) => void;
  favoriteItemIds?: string[];
  onToggleFavorite?: (itemId: string) => void;
}

export default function MenuExplorer({
  menuItems,
  onSelectItem,
  onAddToCartDirectly,
  favoriteItemIds = [],
  onToggleFavorite,
}: MenuExplorerProps) {
  const [activeCategory, setActiveCategory] = useState<FoodCategory | 'all'>('all');
  const [activeDrinkSubcategory, setActiveDrinkSubcategory] = useState<'all' | 'softdrink' | 'hot-drink' | 'juice' | 'other'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'default' | 'price-low' | 'price-high' | 'name'>('default');

  // Filter chef specials (discounted items)
  const chefSpecials = menuItems.filter((item) => item.isChefSpecial);

  // Categories metadata matching the visual style in BunBite
  const categories: { id: FoodCategory | 'all'; label: string; icon: string }[] = [
    { id: 'all', label: 'All Items', icon: '🍽️' },
    { id: 'burger', label: 'Burgers', icon: '🍔' },
    { id: 'pizza', label: 'Pizzas', icon: '🍕' },
    { id: 'sides', label: 'Sides', icon: '🍟' },
    { id: 'drinks', label: 'Drinks', icon: '🥤' },
  ];

  // Filtering & Sorting
  const filteredItems = menuItems
    .filter((item) => {
      const matchesCategory = activeCategory === 'all' || item.category === activeCategory;
      const matchesDrinkSubcategory = 
        activeCategory !== 'drinks' || 
        activeDrinkSubcategory === 'all' || 
        item.drinkSubcategory === activeDrinkSubcategory;
      const matchesSearch =
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.ingredients.some((ing) => ing.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesCategory && matchesDrinkSubcategory && matchesSearch;
    })
    .sort((a, b) => {
      if (sortBy === 'price-low') return a.price - b.price;
      if (sortBy === 'price-high') return b.price - a.price;
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      return 0; // default
    });

  const getCategoryTheme = (cat: string) => {
    switch (cat) {
      case 'burger':
        return 'bg-[#f5c249] border-[#1e3f32] text-[#1e3f32]';
      case 'pizza':
        return 'bg-[#e0533c] border-[#1e3f32] text-white';
      case 'sides':
        return 'bg-[#2b5a47] border-[#1e3f32] text-white';
      default:
        return 'bg-[#1e3f32]/10 border-transparent text-[#1e3f32]';
    }
  };

  return (
    <section id="menu-section" className="bg-[#f2ebd1] py-16 px-4 md:px-8 border-t-4 border-[#1e3f32]/10">
      <div className="max-w-7xl mx-auto">
        
        {/* Title Block */}
        <div className="text-center mb-10 max-w-xl mx-auto">
          <p className="font-mono text-xs font-bold text-[#d94e34] tracking-widest uppercase mb-2">
            DISCOVER OUR MENUS
          </p>
          <h2 className="font-display font-black text-4xl md:text-5xl text-[#1e3f32] tracking-tight mb-4">
            KEE'OL SIGNATURES
          </h2>
          <div className="h-1.5 w-24 bg-[#1e3f32] mx-auto rounded-full"></div>
        </div>

        {/* Search, Sort and Category Filters */}
        <div className="bg-[#fbf9f1] border-2 border-[#1e3f32] rounded-3xl p-6 md:p-8 shadow-md mb-12">
          <div className="flex flex-col lg:flex-row gap-6 items-center justify-between">
            
            {/* Search Input */}
            <div className="relative w-full lg:max-w-md">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#1e3f32]/50" size={18} />
              <input
                type="text"
                placeholder="Search juicy burgers, cheesy pizzas, loaded fries..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3.5 bg-white border-2 border-[#1e3f32]/10 focus:border-[#1e3f32] rounded-2xl outline-none font-sans text-sm transition-all text-[#1e3f32] font-semibold"
                id="search-menu-input"
              />
            </div>

            {/* Category Filter Pills (Scrollable on Mobile) */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 lg:pb-0 w-full lg:w-auto scrollbar-none justify-start md:justify-center">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => {
                    setActiveCategory(cat.id);
                    setActiveDrinkSubcategory('all');
                  }}
                  className={`flex items-center gap-2 px-5 py-3 rounded-2xl border-2 font-display font-black text-sm uppercase tracking-wide transition-all whitespace-nowrap ${
                    activeCategory === cat.id
                      ? 'bg-[#1e3f32] text-[#f5c249] border-[#1e3f32] scale-105 shadow-md'
                      : 'bg-[#fbf9f1] hover:bg-[#1e3f32]/5 text-[#1e3f32] border-[#1e3f32]/10'
                  }`}
                  id={`cat-tab-${cat.id}`}
                >
                  <span className="text-lg">{cat.icon}</span>
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-2 w-full lg:w-auto justify-end">
              <SlidersHorizontal size={16} className="text-[#1e3f32]/70" />
              <select
                value={sortBy}
                onChange={(e: any) => setSortBy(e.target.value)}
                className="bg-white border-2 border-[#1e3f32]/10 text-[#1e3f32] font-display font-bold text-sm rounded-xl px-4 py-2.5 outline-none focus:border-[#1e3f32]"
                id="sort-menu-select"
              >
                <option value="default">Sort: Default</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="name">Alphabetical (A-Z)</option>
              </select>
            </div>
          </div>

          {activeCategory === 'drinks' && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="mt-6 pt-6 border-t border-[#1e3f32]/10"
            >
              <p className="font-mono text-[10px] font-black text-[#d94e34] tracking-widest uppercase mb-3 text-center">
                Select Drinks Option
              </p>
              <div className="flex flex-wrap items-center gap-2 justify-center">
                {[
                  { id: 'all', label: 'All Drinks', icon: '🥤' },
                  { id: 'softdrink', label: 'Softdrinks', icon: '🥤' },
                  { id: 'hot-drink', label: 'Hot Drinks', icon: '☕' },
                  { id: 'juice', label: 'Juices', icon: '🍹' },
                  { id: 'other', label: 'Other Drinks', icon: '🥛' },
                ].map((sub) => (
                  <button
                    key={sub.id}
                    onClick={() => setActiveDrinkSubcategory(sub.id as any)}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 font-display font-black text-xs uppercase tracking-wide transition-all whitespace-nowrap cursor-pointer ${
                      activeDrinkSubcategory === sub.id
                        ? 'bg-[#d94e34] text-white border-[#d94e34] scale-105 shadow-md'
                        : 'bg-[#fbf9f1]/90 hover:bg-[#1e3f32]/5 text-[#1e3f32] border-[#1e3f32]/10'
                    }`}
                    id={`subcat-tab-${sub.id}`}
                  >
                    <span>{sub.icon}</span>
                    {sub.label}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </div>

        {/* Bestseller/Specialty Promo Section (If viewing all) */}
        {activeCategory === 'all' && searchQuery === '' && (
          <div className="space-y-12 mb-14">
            
            {/* Chef's Specials Section */}
            {chefSpecials.length > 0 && (
              <div className="bg-gradient-to-br from-[#1e3f32]/5 to-[#d94e34]/5 border-4 border-[#d94e34] rounded-[40px] p-6 md:p-8 relative">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-[#d94e34] text-white border-2 border-white rounded-full px-5 py-1.5 font-display font-black text-xs uppercase tracking-widest shadow-md flex items-center gap-1.5 animate-pulse">
                  ✨ TODAY'S EXCLUSIVE DEALS
                </div>

                <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4 mt-2">
                  <div className="text-left">
                    <h3 className="font-display font-black text-2xl md:text-3xl text-[#1e3f32] tracking-tight flex items-center gap-2">
                      👨‍🍳 CHEF'S DAILY SPECIALS
                    </h3>
                    <p className="text-xs text-[#1e3f32]/50 font-sans font-bold mt-1">
                      Our signature recipes prepared fresh by Chef Kee'ol with premium ingredients and an exclusive markdown price!
                    </p>
                  </div>
                  <div className="shrink-0 font-mono text-[11px] font-bold text-[#d94e34] bg-[#d94e34]/10 border border-[#d94e34]/20 rounded-xl px-3 py-1.5 flex items-center gap-1.5">
                    ⏱️ Limited quantities available today!
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {chefSpecials.map((item) => (
                    <div 
                      key={item.id + '-special'} 
                      className="bg-[#fbf9f1] border-2 border-[#1e3f32] rounded-[28px] overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 group flex flex-col justify-between relative"
                      id={`chef-special-card-${item.id}`}
                    >
                      <div className="absolute top-3 left-3 z-10 bg-[#d94e34] text-white border border-[#1e3f32] rounded-full px-2.5 py-1 font-mono text-[9px] font-black uppercase tracking-wider shadow-sm">
                        🔥 SAVE {item.discountPercent}%
                      </div>

                      <div className="relative aspect-square overflow-hidden border-b-2 border-[#1e3f32]">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute bottom-3 right-3 bg-[#fbf9f1] text-[#1e3f32] border border-[#1e3f32] rounded-full px-2.5 py-0.5 text-[8px] font-mono font-black uppercase tracking-wider shadow-sm">
                          🧑‍🍳 SPECIAL
                        </div>

                        {/* Favorite button (Heart) overlay */}
                        {onToggleFavorite && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleFavorite(item.id);
                            }}
                            className="absolute top-3 right-3 z-10 bg-[#fbf9f1]/95 hover:bg-white text-[#d94e34] border border-[#1e3f32] rounded-full p-1.5 shadow-md hover:scale-110 active:scale-95 transition-all cursor-pointer flex items-center justify-center"
                            title={favoriteItemIds.includes(item.id) ? "Remove from Favorites" : "Add to Favorites"}
                            id={`fav-btn-special-${item.id}`}
                          >
                            <Heart 
                              size={12} 
                              className={favoriteItemIds.includes(item.id) ? "fill-[#d94e34] text-[#d94e34]" : "text-[#1e3f32]/60 hover:text-[#d94e34]"} 
                            />
                          </button>
                        )}
                      </div>
                      
                      <div className="p-4 flex-1 flex flex-col justify-between text-left">
                        <div>
                          <div className="flex items-center gap-1 text-[#f5c249] mb-1">
                            {Array(5).fill(0).map((_, i) => <Star key={i} size={11} className="fill-[#f5c249] text-[#f5c249]" />)}
                            <span className="text-[9px] text-[#1e3f32]/60 font-mono ml-1 font-bold">(5.0)</span>
                          </div>
                          
                          <h4 className="font-display font-black text-base text-[#1e3f32] leading-tight mb-1 group-hover:text-[#d94e34] transition-colors">
                            {item.name}
                          </h4>
                          <p className="text-[11px] text-[#1e3f32]/50 leading-relaxed font-sans font-bold mb-3 line-clamp-2">
                            {item.description}
                          </p>
                        </div>

                        <div>
                          <div className="flex flex-wrap gap-1 mb-3">
                            {item.ingredients.slice(0, 2).map((ing, idx) => (
                              <span key={idx} className="bg-[#1e3f32]/5 text-[#1e3f32]/70 font-mono text-[9px] px-1.5 py-0.5 rounded border border-[#1e3f32]/10">
                                {ing}
                              </span>
                            ))}
                            {item.ingredients.length > 2 && <span className="text-gray-400 font-mono text-[9px] pt-0.5">+{item.ingredients.length - 2} more</span>}
                          </div>

                          <div className="flex items-center justify-between pt-3 border-t border-[#1e3f32]/10">
                            <div className="flex flex-col">
                              {item.originalPrice && (
                                <span className="font-mono text-[10px] text-gray-400 line-through leading-none mb-1">
                                  ${item.originalPrice.toFixed(2)}
                                </span>
                              )}
                              <span className="font-display font-black text-lg text-[#d94e34] leading-none">
                                ${item.price.toFixed(2)}
                              </span>
                            </div>
                            
                            {item.stock > 0 ? (
                              <button
                                onClick={() => onSelectItem(item)}
                                className="bg-[#d94e34] text-white border-2 border-[#1e3f32] rounded-xl px-3 py-2 font-display font-black uppercase text-[9px] hover:bg-[#1e3f32] hover:text-[#f5c249] transition-all duration-300 shadow-sm"
                                id={`select-special-btn-${item.id}`}
                              >
                                {item.category === 'burger' || item.category === 'pizza' ? '🍔 Customize' : '🛒 Add'}
                              </button>
                            ) : (
                              <span className="bg-[#e0533c]/10 border border-[#e0533c]/30 text-[#e0533c] font-display font-bold text-[9px] uppercase px-2.5 py-1.5 rounded-xl">
                                Sold Out
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Bestsellers Section */}
            <div>
              <h3 className="font-display font-black text-2xl text-[#1e3f32] tracking-tight mb-6 text-left flex items-center gap-2">
                🔥 CHEF'S BEST SELLERS
              </h3>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {menuItems.slice(0, 3).map((item) => (
                  <div 
                    key={item.id + '-bestseller'} 
                    className="bg-[#fbf9f1] border-2 border-[#1e3f32] rounded-[32px] overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 group flex flex-col justify-between"
                    id={`bestseller-card-${item.id}`}
                  >
                    <div className="relative aspect-video overflow-hidden border-b-2 border-[#1e3f32]">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute top-4 right-4 bg-[#f5c249] text-[#1e3f32] border border-[#1e3f32] rounded-full px-3 py-1 font-mono text-[10px] font-black uppercase tracking-wider flex items-center gap-1 shadow-md">
                        <Flame size={12} className="fill-[#1e3f32]" /> Best Seller
                      </div>

                      {/* Favorite button (Heart) overlay */}
                      {onToggleFavorite && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleFavorite(item.id);
                          }}
                          className="absolute top-4 left-4 z-10 bg-[#fbf9f1]/95 hover:bg-white text-[#d94e34] border border-[#1e3f32] rounded-full p-1.5 shadow-md hover:scale-110 active:scale-95 transition-all cursor-pointer flex items-center justify-center"
                          title={favoriteItemIds.includes(item.id) ? "Remove from Favorites" : "Add to Favorites"}
                          id={`fav-btn-bestseller-${item.id}`}
                        >
                          <Heart 
                            size={12} 
                            className={favoriteItemIds.includes(item.id) ? "fill-[#d94e34] text-[#d94e34]" : "text-[#1e3f32]/60 hover:text-[#d94e34]"} 
                          />
                        </button>
                      )}
                    </div>
                    
                    <div className="p-6 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-1 text-[#f5c249] mb-1">
                          {Array(5).fill(0).map((_, i) => <Star key={i} size={14} className="fill-[#f5c249]" />)}
                          <span className="text-xs text-[#1e3f32]/60 font-mono ml-1.5">(4.9)</span>
                        </div>
                        
                        <h4 className="font-display font-black text-xl text-[#1e3f32] leading-tight mb-2 group-hover:text-[#d94e34] transition-colors">
                          {item.name}
                        </h4>
                        <p className="text-sm text-[#1e3f32]/50 leading-relaxed font-sans font-bold mb-4">
                          {item.description}
                        </p>
                      </div>

                      <div>
                        <div className="flex flex-wrap gap-1.5 mb-4">
                          {item.ingredients.slice(0, 3).map((ing, idx) => (
                            <span key={idx} className="bg-[#1e3f32]/5 text-[#1e3f32]/70 font-mono text-[10px] px-2 py-0.5 rounded-lg border border-[#1e3f32]/10">
                              {ing}
                            </span>
                          ))}
                          {item.ingredients.length > 3 && <span className="text-[#1e3f32]/50 font-mono text-[10px] pt-0.5 px-1">+{item.ingredients.length - 3} more</span>}
                        </div>

                        <div className="flex items-center justify-between pt-4 border-t border-[#1e3f32]/10">
                          <span className="font-display font-black text-2xl text-[#1e3f32]">
                            ${item.price.toFixed(2)}
                          </span>
                          
                          {item.stock > 0 ? (
                            <button
                              onClick={() => onSelectItem(item)}
                              className="bg-[#f5c249] text-[#1e3f32] border-2 border-[#1e3f32] rounded-2xl px-5 py-2.5 font-display font-black uppercase text-xs hover:bg-[#1e3f32] hover:text-[#f5c249] transition-all duration-300 shadow-sm"
                              id={`add-bestseller-btn-${item.id}`}
                            >
                              {item.category === 'burger' || item.category === 'pizza' ? '🍔 Customize' : '🛒 Add To Cart'}
                            </button>
                          ) : (
                            <span className="bg-[#e0533c]/10 border border-[#e0533c]/30 text-[#e0533c] font-display font-bold text-xs uppercase px-4 py-2 rounded-xl">
                              ❌ Sold Out
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* Menu Grid */}
        <h3 className="font-display font-black text-2xl text-[#1e3f32] tracking-tight mb-6 text-left flex items-center gap-2">
          📖 FULL DIGITAL MENU {activeCategory !== 'all' && `(${activeCategory.toUpperCase()}S)`}
        </h3>

        {filteredItems.length === 0 ? (
          <div className="bg-[#fbf9f1] border-2 border-dashed border-[#1e3f32]/30 rounded-3xl p-12 text-center">
            <p className="font-display font-black text-lg text-[#1e3f32]/60 mb-2">NO MENU ITEMS FOUND</p>
            <p className="text-sm text-[#1e3f32]/50">Try broadening your search or choosing another category tab.</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                onClick={() => item.stock > 0 && onSelectItem(item)}
                className={`bg-[#fbf9f1] border-2 border-[#1e3f32] rounded-[24px] overflow-hidden shadow-md hover:shadow-lg transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between group cursor-pointer ${
                  item.stock === 0 ? 'opacity-70 grayscale-[20%]' : ''
                }`}
                id={`menu-card-${item.id}`}
              >
                <div className="relative aspect-square overflow-hidden border-b-2 border-[#1e3f32]">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                  
                  {/* Category Badge overlay matching BunBite */}
                  <span className="absolute top-3 left-3 bg-[#fbf9f1] text-[#1e3f32] border border-[#1e3f32] rounded-full px-2.5 py-0.5 text-[9px] font-mono font-black uppercase tracking-wider shadow-sm">
                    {item.category}
                  </span>

                  {item.isChefSpecial && (
                    <span className="absolute top-3 right-12 bg-[#d94e34] text-white border border-[#1e3f32] rounded-full px-2 py-0.5 text-[9px] font-mono font-black uppercase tracking-wider shadow-md animate-pulse">
                      🔥 SPECIAL
                    </span>
                  )}

                  {/* Favorite button (Heart) overlay */}
                  {onToggleFavorite && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFavorite(item.id);
                      }}
                      className="absolute top-3 right-3 z-10 bg-[#fbf9f1]/95 hover:bg-white text-[#d94e34] border border-[#1e3f32] rounded-full p-1.5 shadow-md hover:scale-110 active:scale-95 transition-all cursor-pointer flex items-center justify-center"
                      title={favoriteItemIds.includes(item.id) ? "Remove from Favorites" : "Add to Favorites"}
                      id={`fav-btn-grid-${item.id}`}
                    >
                      <Heart 
                        size={12} 
                        className={favoriteItemIds.includes(item.id) ? "fill-[#d94e34] text-[#d94e34]" : "text-[#1e3f32]/60 hover:text-[#d94e34]"} 
                      />
                    </button>
                  )}

                  {item.stock <= 4 && item.stock > 0 && (
                    <span className="absolute bottom-3 left-3 bg-[#e0533c] text-white rounded-md px-2 py-0.5 text-[9px] font-bold font-mono animate-pulse">
                      ⏳ ONLY {item.stock} LEFT!
                    </span>
                  )}
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <h4 className="font-display font-black text-lg text-[#1e3f32] leading-tight mb-1 group-hover:text-[#d94e34] transition-colors">
                      {item.name}
                    </h4>
                    <p className="text-xs text-[#1e3f32]/50 font-sans leading-relaxed font-bold line-clamp-2 mb-3">
                      {item.description}
                    </p>
                  </div>

                  <div>
                    <div className="flex items-center justify-between pt-3 border-t border-[#1e3f32]/10">
                      <div className="flex flex-col text-left">
                        {item.originalPrice && (
                          <span className="font-mono text-[10px] text-gray-400 line-through leading-none mb-1">
                            ${item.originalPrice.toFixed(2)}
                          </span>
                        )}
                        <span className={`font-display font-black text-xl leading-none ${item.isChefSpecial ? 'text-[#d94e34]' : 'text-[#1e3f32]'}`}>
                          ${item.price.toFixed(2)}
                        </span>
                      </div>

                      {item.stock > 0 ? (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (item.category === 'burger' || item.category === 'pizza') {
                              onSelectItem(item);
                            } else {
                              onAddToCartDirectly(item);
                            }
                          }}
                          className="bg-[#1e3f32] text-[#f5c249] p-2 rounded-xl hover:bg-[#d94e34] hover:text-white transition-all shadow-sm flex items-center justify-center border border-[#1e3f32]"
                          id={`quick-add-${item.id}`}
                        >
                          <ShoppingCart size={16} />
                        </button>
                      ) : (
                        <span className="text-[10px] font-display font-black text-[#e0533c] uppercase">
                          Sold Out
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
