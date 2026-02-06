import React, { useState, useEffect } from 'react';
import { Clock, CheckCircle2, RotateCcw, Compass, Flame, ShoppingBag, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Order } from '../types';

interface OrderTrackerProps {
  activeOrder: Order | null;
  onAdvanceStatus: () => void;
  onClearOrder: () => void;
}

export default function OrderTracker({
  activeOrder,
  onAdvanceStatus,
  onClearOrder,
}: OrderTrackerProps) {
  if (!activeOrder) return null;

  const [simulatedTime, setSimulatedTime] = useState(0);

  // Tick the clock for KDS simulation (F-KDS-01 waiting duration)
  useEffect(() => {
    const timer = setInterval(() => {
      setSimulatedTime(prev => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [activeOrder]);

  const getStatusStep = (status: Order['status']) => {
    switch (status) {
      case 'placed': return 1;
      case 'preparing': return 2;
      case 'ready': return 3;
      case 'completed': return 4;
      default: return 1;
    }
  };

  const step = getStatusStep(activeOrder.status);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -30 }}
      transition={{ type: 'spring', stiffness: 260, damping: 25 }}
      className="bg-[#fbf9f1] border-4 border-[#1e3f32] rounded-[32px] p-6 md:p-8 max-w-2xl mx-auto shadow-xl my-10 text-left"
    >
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#1e3f32]/10 pb-5">
        <div>
          <span className="bg-[#d94e34] text-white text-[9px] font-mono font-black uppercase px-2.5 py-1 rounded-full border border-[#d94e34] shadow-sm">
            📡 LIVE TELEMETRY STREAM
          </span>
          <h3 className="font-display font-black text-xl text-[#1e3f32] mt-2 uppercase tracking-tight">
            Order #{activeOrder.id}
          </h3>
          <p className="text-xs text-[#1e3f32]/60 font-mono mt-0.5">
            Placed at {new Date(activeOrder.createdAt).toLocaleTimeString()}
          </p>
        </div>

        {/* Dynamic Timer Display (F-KDS-01 metric) */}
        <div className="flex items-center gap-2 bg-[#1e3f32]/5 px-4 py-2 rounded-2xl border border-[#1e3f32]/10 font-mono text-sm font-bold text-[#1e3f32]">
          <Clock size={16} className="text-[#d94e34] animate-spin" />
          <span>Active Duration: {formatTime(simulatedTime)}</span>
        </div>
      </div>

      {/* Progress Bars (F-CUST-07) */}
      <div className="py-8 relative">
        <div className="absolute top-[52px] left-3 right-3 h-2 bg-gray-200 -translate-y-1/2 rounded-full pointer-events-none">
          <div 
            className="h-full bg-[#2b5a47] rounded-full transition-all duration-700" 
            style={{ width: `${((step - 1) / 3) * 100}%` }}
          />
        </div>

        <div className="relative flex justify-between z-10">
          {[
            { id: 'placed', label: 'Placed', icon: '📝' },
            { id: 'preparing', label: 'Preparing', icon: '🧑‍🍳' },
            { id: 'ready', label: 'Ready', icon: '🔔' },
            { id: 'completed', label: 'Completed', icon: '✅' },
          ].map((item, index) => {
            const currentIdx = index + 1;
            const isCompleted = step > currentIdx;
            const isActive = step === currentIdx;

            return (
              <div key={item.id} className="flex flex-col items-center">
                <motion.div 
                  animate={isActive ? { scale: [1, 1.12, 1] } : { scale: 1 }}
                  transition={isActive ? { repeat: Infinity, duration: 2, ease: "easeInOut" } : undefined}
                  className={`w-10 h-10 rounded-full border-2 flex items-center justify-center text-sm font-bold shadow-md transition-all ${
                    isCompleted 
                      ? 'bg-[#2b5a47] border-[#1e3f32] text-white' 
                      : isActive 
                      ? 'bg-[#f5c249] border-[#1e3f32] text-[#1e3f32] ring-4 ring-[#f5c249]/30' 
                      : 'bg-white border-[#1e3f32]/20 text-gray-300'
                  }`}
                >
                  {isCompleted ? <CheckCircle2 size={16} /> : <span>{item.icon}</span>}
                </motion.div>
                <span className={`text-[10px] font-mono font-bold uppercase mt-3 tracking-wider ${
                  isActive ? 'text-[#d94e34]' : 'text-[#1e3f32]/60'
                }`}>
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Real-time description messages with smooth exit/entry transition */}
      <div className="overflow-hidden mb-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeOrder.status}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ type: 'spring', stiffness: 350, damping: 28 }}
            className="bg-[#f2ebd1] p-4 rounded-2xl border border-[#1e3f32]/10 text-xs text-[#1e3f32]/80 space-y-1"
          >
            <strong className="uppercase font-display font-black text-[#1e3f32] block">
              {activeOrder.status === 'placed' && '🧾 Order Accepted by Kee\'ol Cashier'}
              {activeOrder.status === 'preparing' && '🍔 Chef is crafting your culinary stack'}
              {activeOrder.status === 'ready' && '🔔 Ready for Pick-Up! Collect at the counter'}
              {activeOrder.status === 'completed' && '🎉 Order Complete! Hope you loved your meal'}
            </strong>
            <p className="font-sans font-medium text-[11px] opacity-90">
              {activeOrder.status === 'placed' && 'Your order is queued in the kitchen. Table routing is confirmed. Chef will start preparing ingredients shortly.'}
              {activeOrder.status === 'preparing' && 'Ingredients are being deducted down to the gram. Sizzling patties and fresh toppings are being assembled.'}
              {activeOrder.status === 'ready' && `Your order is hot and ready. Channel is specified as ${activeOrder.channel.toUpperCase()}. ${activeOrder.channel === 'dine-in' ? `Head to Table #${activeOrder.tableNumber}!` : 'Collect it at the front desk!'}`}
              {activeOrder.status === 'completed' && 'Feedback is highly appreciated. Rate us on our feedback form below to share your Kee\'ol dining experience!'}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Summary lists of items tracked */}
      <div className="border-t border-[#1e3f32]/10 pt-4 space-y-2">
        <p className="font-mono text-[10px] font-bold text-[#1e3f32]/50 uppercase">Order Summary</p>
        <div className="divide-y divide-[#1e3f32]/5">
          {activeOrder.items.map((item, idx) => (
            <div key={idx} className="py-2 flex justify-between text-xs font-semibold text-[#1e3f32]">
              <span className="font-sans font-medium">
                {item.quantity}x {item.menuItem.name} 
                {item.customizationType !== 'none' && <span className="text-[#d94e34] ml-1.5 font-mono text-[9px] uppercase">Customized</span>}
              </span>
              <span className="font-mono">${(item.totalPrice * item.quantity).toFixed(2)}</span>
            </div>
          ))}
        </div>
        <div className="pt-2 border-t border-[#1e3f32]/10 flex justify-between font-display font-black text-sm text-[#1e3f32]">
          <span>Total Paid</span>
          <span>${activeOrder.total.toFixed(2)}</span>
        </div>
      </div>

      {/* Simulation Helper Panel directly inside Customer Tracker view */}
      <div className="bg-[#1e3f32] p-4 rounded-2xl border-2 border-[#1e3f32] mt-6 text-white flex items-center justify-between flex-wrap gap-3">
        <div className="text-left text-xs space-y-0.5">
          <p className="font-display font-black text-[#f5c249] uppercase tracking-wide">👨‍🔬 Simulation Sandbox</p>
          <p className="text-[10px] text-white/75">
            {activeOrder.status === 'ready' 
              ? "Your order is ready! Click below to confirm receipt and complete the order." 
              : activeOrder.status === 'completed'
              ? "Order completed! Place a new order anytime."
              : "Chef is preparing your order in the kitchen. Tracking updates automatically."}
          </p>
        </div>
        
        <div className="flex gap-2">
          {activeOrder.status === 'ready' ? (
            <button
              onClick={onAdvanceStatus}
              className="px-4 py-2 bg-[#f5c249] hover:bg-white text-[#1e3f32] rounded-xl font-display font-black text-[10px] uppercase transition-all shadow-sm flex items-center gap-1 border border-[#f5c249]"
              id="simulate-advance-btn"
            >
              Advance status <ArrowRight size={12} />
            </button>
          ) : activeOrder.status === 'completed' ? (
            <button
              onClick={onClearOrder}
              className="px-4 py-2 bg-[#e0533c] hover:bg-white hover:text-[#e0533c] text-white rounded-xl font-display font-black text-[10px] uppercase transition-all shadow-sm flex items-center gap-1 border border-[#e0533c]"
              id="clear-tracker-btn"
            >
              <RotateCcw size={12} /> Place New Order
            </button>
          ) : (
            <div className="px-3 py-1.5 bg-[#2b5a47] text-[#f5c249] rounded-xl font-display font-black text-[10px] uppercase tracking-wider border border-[#2b5a47] animate-pulse">
              ⏳ Chef's Step
            </div>
          )}
        </div>
      </div>

    </motion.div>
  );
}
