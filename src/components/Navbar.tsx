import React from 'react';
import { ShoppingBag, Utensils, Calendar, MapPin, MessageSquare, ShieldAlert, User, LogOut, Sun, Moon, Clock, QrCode, History } from 'lucide-react';

interface NavbarProps {
  cartCount: number;
  onOpenCart: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  userRole: 'customer' | 'chef' | 'cashier' | 'manager';
  setUserRole: (role: 'customer' | 'chef' | 'cashier' | 'manager') => void;
  scrollToSection: (id: string) => void;
  currentUser: { uid: string; name: string; email: string; phone: string; photo?: string; role: 'customer' | 'chef' | 'cashier' | 'manager' } | null;
  onOpenAuth: () => void;
  onLogout: () => void;
  onOpenProfile: () => void;
  themeMode: 'day' | 'night' | 'auto';
  setThemeMode: (mode: 'day' | 'night' | 'auto') => void;
  isNightActive: boolean;
  cartChannel: 'dine-in' | 'takeaway' | 'delivery';
  setCartChannel: (ch: 'dine-in' | 'takeaway' | 'delivery') => void;
  addToast: (message: string, type: 'success' | 'warn' | 'info') => void;
  onOpenQRMenu: () => void;
}

export default function Navbar({
  cartCount,
  onOpenCart,
  userRole,
  setUserRole,
  scrollToSection,
  currentUser,
  onOpenAuth,
  onLogout,
  onOpenProfile,
  themeMode,
  setThemeMode,
  isNightActive,
  cartChannel,
  setCartChannel,
  addToast,
  onOpenQRMenu,
}: NavbarProps) {
  return (
    <nav className="sticky top-0 z-50 bg-[#fbf9f1] border-b-2 border-[#1e3f32]/20 px-4 py-3 md:px-8">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Brand Logo */}
        <div 
          onClick={() => scrollToSection('hero')} 
          className="flex items-center gap-2 cursor-pointer group"
          id="nav-logo"
        >
          <div className="bg-[#1e3f32] text-[#f5c249] p-2 rounded-xl border border-[#1e3f32]">
            <Utensils size={20} className="group-hover:rotate-12 transition-transform duration-300" />
          </div>
          <span className="font-display font-black text-2xl tracking-tight text-[#1e3f32]">
            KEE'OL
          </span>
        </div>

        {/* Customer Nav Links */}
        <div className="hidden md:flex items-center gap-6 text-[#1e3f32]/90 font-medium">
          <button 
            onClick={() => scrollToSection('menu-section')} 
            className="flex items-center gap-1.5 hover:text-[#d94e34] transition-colors font-display text-[14px] tracking-wide uppercase"
          >
            Menu
          </button>
          <button 
            onClick={() => scrollToSection('reservations-section')} 
            className="flex items-center gap-1.5 hover:text-[#d94e34] transition-colors font-display text-[14px] tracking-wide uppercase"
          >
            Reservations
          </button>
          <button 
            onClick={() => scrollToSection('locations-section')} 
            className="flex items-center gap-1.5 hover:text-[#d94e34] transition-colors font-display text-[14px] tracking-wide uppercase"
          >
            Locations
          </button>
          <button 
            onClick={() => scrollToSection('feedback-section')} 
            className="flex items-center gap-1.5 hover:text-[#d94e34] transition-colors font-display text-[14px] tracking-wide uppercase"
          >
            Feedback
          </button>
          <button 
            onClick={() => {
              if (currentUser) {
                onOpenProfile();
              } else {
                onOpenAuth();
                addToast('Please login to view your orders.', 'info');
              }
            }}
            className="flex items-center gap-1.5 hover:text-[#d94e34] transition-colors font-display text-[14px] tracking-wide uppercase"
          >
            Orders
          </button>
          <button 
            onClick={onOpenQRMenu} 
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#f5c249]/20 hover:bg-[#d94e34] border border-[#f5c249]/30 text-[#1e3f32] hover:text-white hover:border-[#d94e34] rounded-xl transition-all font-display text-[12px] tracking-wide uppercase font-black cursor-pointer"
            id="nav-qr-menu-link"
          >
            <QrCode size={13} className="animate-pulse" /> QR Menu
          </button>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-1.5 md:gap-3 flex-wrap sm:flex-nowrap justify-end">
          {/* Time-Based Theme Ambiance Switcher */}
          <div className="flex items-center gap-1 bg-[#1e3f32]/5 border border-[#1e3f32]/20 rounded-xl p-0.5 sm:p-1 text-xs shrink-0">
            <button
              onClick={() => {
                const modes: ('day' | 'night' | 'auto')[] = ['auto', 'day', 'night'];
                const nextIndex = (modes.indexOf(themeMode) + 1) % modes.length;
                setThemeMode(modes[nextIndex]);
              }}
              className="flex items-center justify-center p-1.5 rounded-lg transition-all cursor-pointer bg-[#fbf9f1] hover:bg-[#1e3f32]/10 text-[#1e3f32] border border-[#1e3f32]/10 shadow-sm shrink-0"
              title={`Kee'ol Ambiance: ${themeMode.toUpperCase()} Mode (Click to toggle)`}
              id="theme-mode-btn"
            >
              {themeMode === 'auto' ? (
                <div className="relative flex items-center justify-center">
                  <Clock size={14} className="text-[#d94e34] animate-pulse shrink-0" />
                  <span className="absolute -bottom-0.5 -right-0.5 flex h-1.5 w-1.5">
                    <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#d94e34]"></span>
                  </span>
                </div>
              ) : themeMode === 'day' ? (
                <Sun size={14} className="text-[#d94e34] fill-[#d94e34]/20 shrink-0" />
              ) : (
                <Moon size={14} className="text-[#f5c249] fill-[#f5c249] shrink-0" />
              )}
            </button>
          </div>

          {/* Staff Portal Switcher (Replaces role-select dropdown, F-ADM-01 restricted) */}
          {currentUser && ['chef', 'cashier', 'manager'].includes(currentUser.role || '') && (
            <button
              onClick={() => {
                if (userRole === 'customer') {
                  setUserRole(currentUser.role);
                } else {
                  setUserRole('customer');
                }
              }}
              className="px-2.5 py-1.5 rounded-xl bg-[#d94e34] hover:bg-[#1e3f32] text-white font-display font-black text-[10px] sm:text-[11px] uppercase tracking-wide transition-all shadow-sm shrink-0 flex items-center gap-1 cursor-pointer border border-[#d94e34]/15"
              id="staff-portal-toggle"
              title={userRole === 'customer' ? 'Enter Staff Dashboard' : 'View Customer Site'}
            >
              {userRole === 'customer' ? '💻 Staff Portal' : '🍔 Shop View'}
            </button>
          )}

          {/* Customer Auth Button (Public access, customer-only, NO other roles accessible here) */}
          {userRole === 'customer' && (
            currentUser ? (
              <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
                <button
                  onClick={onOpenProfile}
                  className="hidden lg:flex flex-col text-right hover:text-[#d94e34] cursor-pointer group/navprof"
                  id="nav-profile-name-btn"
                  title="View Profile & Order History"
                >
                  <span className="font-display font-black text-xs text-[#1e3f32] leading-none group-hover/navprof:text-[#d94e34] transition-colors">Hi, {currentUser.name}</span>
                  <span className="font-mono text-[10px] text-gray-500 mt-0.5 group-hover/navprof:underline">Profile & History 📜</span>
                </button>
                
                <button
                  onClick={onOpenProfile}
                  className="p-1.5 sm:p-2 rounded-xl bg-[#f5c249]/20 hover:bg-[#d94e34] border border-[#f5c249]/30 text-[#1e3f32] hover:text-white transition-all shrink-0 flex items-center gap-1.5 font-display font-black text-[11px] uppercase"
                  id="nav-profile-button"
                  title="View Profile & Order History"
                >
                  {currentUser.photo ? (
                    <img src={currentUser.photo} className="w-4 h-4 rounded-full object-cover border border-[#1e3f32]/25" alt="Avatar" />
                  ) : (
                    <User size={12} />
                  )}
                  <span className="hidden xs:inline">Profile</span>
                </button>

                <button
                  onClick={onLogout}
                  title="Logout"
                  className="p-1.5 sm:p-2 rounded-xl bg-white border border-[#1e3f32]/15 hover:border-[#d94e34] text-gray-600 hover:text-[#d94e34] transition-all shrink-0"
                  id="nav-logout-btn"
                >
                  <LogOut size={12} />
                </button>
              </div>
            ) : (
              <button
                onClick={onOpenAuth}
                className="px-2 sm:px-3 py-1.5 sm:py-2 bg-[#d94e34] hover:bg-[#1e3f32] text-white hover:text-[#f5c249] rounded-xl font-display font-black text-[11px] uppercase tracking-wide transition-all shadow-sm border border-[#d94e34] flex items-center gap-1 shrink-0"
                id="nav-login-btn"
              >
                <User size={12} /> <span className="hidden xs:inline">Login</span>
                <span className="inline xs:hidden">In</span>
              </button>
            )
          )}

          {/* QR Menu Trigger for mobile actions (customer only) */}
          {userRole === 'customer' && (
            <button
              onClick={onOpenQRMenu}
              className="md:hidden flex items-center justify-center p-1.5 sm:p-2 rounded-xl bg-[#f5c249]/20 hover:bg-[#d94e34] border border-[#f5c249]/30 text-[#1e3f32] hover:text-white transition-all shrink-0 cursor-pointer"
              id="mobile-nav-qr-menu-btn"
              title="Scan QR Menu"
            >
              <QrCode size={14} className="animate-pulse" />
            </button>
          )}

          {/* Orders/History Trigger for mobile actions (customer only) */}
          {userRole === 'customer' && (
            <button
              onClick={() => {
                if (currentUser) {
                  onOpenProfile();
                } else {
                  onOpenAuth();
                  addToast('Please login to view your orders.', 'info');
                }
              }}
              className="md:hidden flex items-center justify-center p-1.5 sm:p-2 rounded-xl bg-white border border-[#1e3f32]/15 hover:border-[#d94e34] text-gray-600 hover:text-[#d94e34] transition-all shrink-0 cursor-pointer"
              id="mobile-nav-orders-btn"
              title="My Orders"
            >
              <History size={14} />
            </button>
          )}

          {/* Cart Icon (Only available if Customer) */}
          {userRole === 'customer' && (
            <button
              onClick={onOpenCart}
              className="relative flex items-center justify-center p-1.5 sm:p-2 rounded-xl bg-[#1e3f32] text-[#f5c249] hover:bg-[#d94e34] hover:text-white transition-all duration-300 shadow-sm group border border-[#1e3f32] shrink-0"
              id="cart-button"
            >
              <ShoppingBag size={14} className="group-hover:scale-110 transition-transform" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-[#d94e34] border-2 border-[#fbf9f1] text-white font-mono text-[8px] font-bold h-3.5 w-3.5 rounded-full flex items-center justify-center shadow-sm animate-bounce">
                  {cartCount}
                </span>
              )}
            </button>
          )}

          {userRole !== 'customer' && (
            <div className="flex items-center gap-1 text-[11px] font-mono px-1.5 py-1 bg-[#d94e34]/10 text-[#d94e34] rounded-lg border border-[#d94e34]/20 shrink-0">
              <ShieldAlert size={12} />
              <span className="hidden sm:inline font-bold uppercase">Staff</span>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
