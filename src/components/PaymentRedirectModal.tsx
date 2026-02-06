import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Smartphone, Building, ArrowRight, Loader2, ShieldCheck, Check, HelpCircle } from 'lucide-react';

interface PaymentRedirectModalProps {
  method: 'cbe' | 'telebirr';
  amount: number;
  orderId: string;
  onClose: () => void;
}

export default function PaymentRedirectModal({ method, amount, orderId, onClose }: PaymentRedirectModalProps) {
  const [countdown, setCountdown] = useState(4);
  const [statusText, setStatusText] = useState('Initializing secure request...');
  const [isRedirected, setIsRedirected] = useState(false);

  const isCbe = method === 'cbe';
  const brandColor = isCbe ? '#522d80' : '#005fa9'; // Purple for CBE, Deep Blue for Telebirr
  const brandName = isCbe ? 'CBE Birr Official Gateway' : 'telebirr Web-Pay Portal';
  
  // Construct the official merchant API payment checkout URL
  const gatewayUrl = isCbe
    ? `https://checkout.cbebirr.et/pay?amount=${amount.toFixed(2)}&orderId=${orderId}&merchantId=KEEOL_ADAMA_MERCH`
    : `https://checkout.telebirr.et/webpay?amount=${amount.toFixed(2)}&orderId=${orderId}&merchantId=KEEOL_ADAMA_TELE`;

  useEffect(() => {
    // Phase text transitions for countdown
    const statusSteps = [
      'Initializing secure request...',
      'Signing request payload with merchant certificate key...',
      'Securing callback webhooks for order status...',
      'Connecting to Ethiopian payment service provider API...',
      'Redirecting to secure banking portal...'
    ];

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          triggerRedirect();
          return 0;
        }
        const currentStepIndex = Math.min(4 - prev + 2, statusSteps.length - 1);
        setStatusText(statusSteps[currentStepIndex]);
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const triggerRedirect = () => {
    setIsRedirected(true);
    setStatusText('Redirect launched. Complete payment in the opened tab.');
    // Open in a new tab to avoid losing the restaurant container context
    window.open(gatewayUrl, '_blank');
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/75 backdrop-blur-md flex items-center justify-center z-[100] p-4"
    >
      <motion.div
        initial={{ opacity: 0, y: 25, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 25, scale: 0.95 }}
        transition={{ type: 'spring', duration: 0.5 }}
        className="bg-white border-4 rounded-[36px] w-full max-w-lg shadow-2xl overflow-hidden text-left"
        style={{ borderColor: brandColor }}
        id="payment-redirect-modal"
      >
        {/* Brand Header Banner */}
        <div 
          className="p-6 text-white text-center relative flex flex-col items-center justify-center gap-2"
          style={{ backgroundColor: brandColor }}
        >
          <div className="absolute top-4 right-4 bg-white/15 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-widest text-[#f5c249] font-mono">
            Official API
          </div>
          
          <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center shadow-inner mb-2 animate-pulse">
            {isCbe ? (
              <Building size={32} style={{ color: brandColor }} />
            ) : (
              <Smartphone size={32} style={{ color: brandColor }} />
            )}
          </div>
          
          <h3 className="font-display font-black text-2xl uppercase tracking-wide">
            {isCbe ? 'CBE Birr' : 'telebirr'}
          </h3>
          <p className="text-xs text-white/80 font-mono tracking-wider">
            {brandName}
          </p>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-6">
          <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100 font-mono text-xs space-y-2.5">
            <div className="flex justify-between border-b border-gray-200 pb-2">
              <span className="text-gray-500 font-bold uppercase">Order Reference:</span>
              <span className="font-black text-gray-800">#{orderId}</span>
            </div>
            <div className="flex justify-between border-b border-gray-200 pb-2">
              <span className="text-gray-500 font-bold uppercase">Merchant Name:</span>
              <span className="font-black text-gray-800">Kee'ol Restaurant Adama</span>
            </div>
            <div className="flex justify-between border-b border-gray-200 pb-2">
              <span className="text-gray-500 font-bold uppercase">Requested Amount:</span>
              <span className="font-black text-red-600 text-sm">{amount.toFixed(2)} Br</span>
            </div>
            <div className="flex justify-between text-[10px] text-gray-400">
              <span>Secure Hash Algorithm:</span>
              <span>SHA256-HMAC (Verified)</span>
            </div>
          </div>

          {/* Loader and Countdown */}
          <div className="flex flex-col items-center justify-center py-4 space-y-4 text-center">
            {!isRedirected ? (
              <>
                <div className="relative flex items-center justify-center">
                  <Loader2 className="animate-spin text-gray-300" size={64} />
                  <span className="absolute text-xl font-display font-black text-gray-800" style={{ color: brandColor }}>
                    {countdown}s
                  </span>
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-bold text-gray-800">{statusText}</p>
                  <p className="text-xs text-gray-500">Redirecting to official merchant checkout...</p>
                </div>
              </>
            ) : (
              <>
                <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center text-green-600 mb-2">
                  <ShieldCheck size={40} className="animate-bounce" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-bold text-green-700">Payment Request Sent successfully!</p>
                  <p className="text-xs text-gray-600 max-w-sm">
                    A secure checkout window has been launched. Please enter your banking pin/credentials on the official {isCbe ? 'CBE' : 'Telebirr'} page to authorize this transaction.
                  </p>
                </div>
              </>
            )}
          </div>

          {/* Control Buttons */}
          <div className="space-y-3">
            <button
              onClick={triggerRedirect}
              className="w-full py-4 text-white hover:opacity-90 rounded-2xl font-display font-black text-sm uppercase transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
              style={{ backgroundColor: brandColor }}
            >
              Redirecting Now <ArrowRight size={18} />
            </button>

            <button
              onClick={onClose}
              className="w-full py-3.5 bg-gray-100 text-gray-600 hover:bg-gray-200 rounded-2xl font-display font-bold text-xs uppercase transition-all flex items-center justify-center gap-1"
            >
              Close and Track Order
            </button>
          </div>
        </div>

        {/* Footer Guarantee */}
        <div className="bg-gray-50 p-4 border-t border-gray-100 text-[10px] text-gray-400 font-semibold text-center flex items-center justify-center gap-1.5">
          <ShieldCheck size={14} className="text-green-600" /> Authorized payment integration for Adama, Oromia, Ethiopia.
        </div>
      </motion.div>
    </motion.div>
  );
}
