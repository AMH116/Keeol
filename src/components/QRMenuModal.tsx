import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, QrCode, Camera, CheckCircle, Sparkles, Smartphone, Loader2, Printer } from 'lucide-react';

interface QRMenuModalProps {
  isOpen: boolean;
  onClose: () => void;
  onScanSuccess: () => void;
}

export default function QRMenuModal({ isOpen, onClose, onScanSuccess }: QRMenuModalProps) {
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [scanStep, setScanStep] = useState<'idle' | 'scanning' | 'success'>('idle');

  useEffect(() => {
    if (!isOpen) {
      setIsScanning(false);
      setScanProgress(0);
      setScanStep('idle');
    }
  }, [isOpen]);

  const handleStartScan = () => {
    setScanStep('scanning');
    setIsScanning(true);
    setScanProgress(0);
  };

  const handlePrintFlyer = () => {
    const iframe = document.createElement('iframe');
    iframe.style.position = 'absolute';
    iframe.style.width = '0px';
    iframe.style.height = '0px';
    iframe.style.border = 'none';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document || iframe.contentDocument;
    if (!doc) return;

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Kee'ol Restaurant - QR Menu Flyer</title>
        <style>
          body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            color: #111;
            background-color: #fff;
            margin: 0;
            padding: 40px;
            text-align: center;
          }
          .page {
            max-width: 800px;
            margin: 0 auto;
            border: 2px dashed #1e3f32;
            padding: 24px;
            border-radius: 16px;
            background-color: #fff;
          }
          .instructions {
            margin-bottom: 24px;
            font-size: 13px;
            color: #555;
            text-transform: uppercase;
            letter-spacing: 1.5px;
            font-weight: 800;
          }
          .flyer-container {
            width: 100%;
            max-width: 640px;
            margin: 0 auto;
            box-shadow: 0 10px 35px rgba(0,0,0,0.12);
            border-radius: 16px;
            overflow: hidden;
            border: 1px solid #eee;
          }
          .flyer-image {
            width: 100%;
            display: block;
          }
          .footer-note {
            margin-top: 24px;
            font-size: 11px;
            color: #999;
            font-family: monospace;
            letter-spacing: 0.5px;
          }
          @media print {
            body {
              padding: 0;
              background: none;
            }
            .page {
              border: none;
              padding: 0;
            }
            .instructions {
              display: none;
            }
            .flyer-container {
              box-shadow: none;
              border: none;
              max-width: 100%;
            }
            .footer-note {
              display: none;
            }
          }
        </style>
      </head>
      <body>
        <div class="page">
          <div class="instructions">
            ✂️ Printable Front-Desk Display Flyer (Cut Along Dashed Border for Stand)
          </div>
          <div class="flyer-container">
            <img src="/src/assets/images/branded_qr_menu_flyer_1783133101338.jpg" class="flyer-image" />
          </div>
          <div class="footer-note">
            KEE'OL RESTAURANT BRANDED QR SYSTEM • CHOOSE "SAVE AS PDF" TO DOWNLOAD
          </div>
        </div>
        <script>
          window.onload = function() {
            window.focus();
            window.print();
            setTimeout(function() {
              window.parent.postMessage({ type: 'KEEOL_FLYER_PRINT_DONE' }, '*');
            }, 500);
          };
        </script>
      </body>
      </html>
    `;

    doc.open();
    doc.write(html);
    doc.close();

    const handleMessage = (event: MessageEvent) => {
      if (event.data && event.data.type === 'KEEOL_FLYER_PRINT_DONE') {
        window.removeEventListener('message', handleMessage);
        try {
          document.body.removeChild(iframe);
        } catch (e) {
          // Silently catch if already removed
        }
      }
    };
    window.addEventListener('message', handleMessage);
  };

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isScanning) {
      interval = setInterval(() => {
        setScanProgress((prev) => {
          if (prev >= 100) {
            clearInterval(interval);
            setIsScanning(false);
            setScanStep('success');
            // Trigger auto redirection after showing success for a brief moment
            setTimeout(() => {
              onScanSuccess();
            }, 1200);
            return 100;
          }
          return prev + 5;
        });
      }, 100);
    }
    return () => clearInterval(interval);
  }, [isScanning, onScanSuccess]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#1e3f32]/80 backdrop-blur-sm"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative bg-[#fbf9f1] border-4 border-[#1e3f32] rounded-[32px] shadow-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 md:p-8 z-10 text-left scrollbar-thin"
          >
            {/* Header */}
            <div className="flex justify-between items-center pb-4 border-b-2 border-[#1e3f32]/10 mb-6">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-[#f5c249] text-[#1e3f32] rounded-xl border border-[#1e3f32]">
                  <QrCode size={20} />
                </div>
                <div>
                  <h2 className="font-display font-black text-xl text-[#1e3f32] uppercase leading-none">
                    KEE'OL QR MENU
                  </h2>
                  <p className="text-[11px] font-mono text-gray-500 mt-1 uppercase">Front-Desk Digital Access</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-xl hover:bg-[#1e3f32]/5 text-[#1e3f32] transition-colors cursor-pointer"
                id="close-qr-menu-modal"
              >
                <X size={20} />
              </button>
            </div>

            {/* Content Switcher */}
            {scanStep === 'idle' && (
              <div className="space-y-6">
                {/* Visual Flyer Frame */}
                <div className="relative border-4 border-[#1e3f32] rounded-2xl overflow-hidden aspect-[4/3] bg-[#2b5a47] shadow-inner flex items-center justify-center">
                  <img
                    src="/src/assets/images/branded_qr_menu_flyer_1783133101338.jpg"
                    alt="Branded QR Menu Flyer"
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  {/* Subtle Scan Overlay Tag */}
                  <div className="absolute top-4 right-4 bg-[#f5c249] border-2 border-[#1e3f32] px-3 py-1.5 rounded-xl font-display font-black text-[10px] text-[#1e3f32] uppercase tracking-wider flex items-center gap-1 shadow-sm">
                    <Smartphone size={12} className="animate-bounce" /> Scan to Browse
                  </div>
                </div>

                <div className="text-center space-y-2">
                  <p className="font-display font-black text-[#1e3f32] text-lg uppercase">
                    Welcome to Kee'ol Kitchen!
                  </p>
                  <p className="text-sm text-[#1e3f32]/80 leading-relaxed">
                    You can scan our beautifully framed physical menu flyer displayed at the reception desk to browse the complete digital menu directly on your mobile device or simulated screen.
                  </p>
                </div>

                {/* Staff Flyer Export Prompt */}
                <div className="bg-[#1e3f32]/5 border border-[#1e3f32]/10 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <div className="text-center sm:text-left">
                    <p className="text-xs font-display font-black text-[#1e3f32] uppercase">Staff Utility</p>
                    <p className="text-xs text-[#1e3f32]/70 mt-0.5">Need a high-quality printout for your reception or tables?</p>
                  </div>
                  <button
                    onClick={handlePrintFlyer}
                    className="px-4 py-2 bg-[#1e3f32] hover:bg-[#d94e34] text-[#f5c249] hover:text-white rounded-xl font-display font-black uppercase text-[10px] tracking-wider transition-all flex items-center gap-1.5 cursor-pointer shadow-sm shrink-0"
                    id="print-qr-flyer-btn"
                  >
                    <Printer size={14} /> Print / Save PDF
                  </button>
                </div>

                {/* Simulated Trigger Buttons */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <button
                    onClick={handleStartScan}
                    className="w-full py-3.5 bg-[#d94e34] text-white hover:bg-[#1e3f32] hover:text-[#f5c249] rounded-2xl font-display font-black uppercase text-xs tracking-wider transition-all cursor-pointer border border-[#d94e34]/15 shadow-md flex items-center justify-center gap-2"
                  >
                    <Camera size={16} /> Simulate Quick-Scan
                  </button>
                  <button
                    onClick={onClose}
                    className="w-full py-3.5 bg-transparent text-[#1e3f32] hover:bg-[#1e3f32]/5 rounded-2xl font-display font-black uppercase text-xs tracking-wider transition-all cursor-pointer border-2 border-[#1e3f32] flex items-center justify-center gap-2"
                  >
                    Close & Keep Browsing
                  </button>
                </div>
              </div>
            )}

            {scanStep === 'scanning' && (
              <div className="space-y-6 flex flex-col items-center py-8">
                {/* Simulated Camera Viewfinder */}
                <div className="relative w-48 h-48 sm:w-64 sm:h-64 border-4 border-[#1e3f32] rounded-3xl bg-black overflow-hidden flex items-center justify-center shadow-lg">
                  {/* Backdrop blur effect of flyer */}
                  <img
                    src="/src/assets/images/branded_qr_menu_flyer_1783133101338.jpg"
                    alt="Scanning Mockup"
                    className="w-full h-full object-cover opacity-40 filter blur-sm"
                  />

                  {/* Corner brackets */}
                  <div className="absolute top-4 left-4 w-6 h-6 border-t-4 border-l-4 border-[#f5c249] rounded-tl-lg"></div>
                  <div className="absolute top-4 right-4 w-6 h-6 border-t-4 border-r-4 border-[#f5c249] rounded-tr-lg"></div>
                  <div className="absolute bottom-4 left-4 w-6 h-6 border-b-4 border-l-4 border-[#f5c249] rounded-bl-lg"></div>
                  <div className="absolute bottom-4 right-4 w-6 h-6 border-b-4 border-r-4 border-[#f5c249] rounded-br-lg"></div>

                  {/* QR target icon */}
                  <QrCode size={48} className="text-[#f5c249] animate-pulse relative z-10 sm:hidden" />
                  <QrCode size={64} className="text-[#f5c249] animate-pulse relative z-10 hidden sm:block" />

                  {/* Red/Green Laser scanning bar */}
                  <motion.div
                    animate={{ top: ["5%", "95%"] }}
                    transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
                    className="absolute left-4 right-4 h-1 bg-[#d94e34] shadow-[0_0_10px_#d94e34] rounded z-20"
                  />
                </div>

                <div className="text-center space-y-2">
                  <div className="flex items-center justify-center gap-2">
                    <Loader2 size={16} className="text-[#1e3f32] animate-spin" />
                    <p className="font-display font-black text-[#1e3f32] uppercase tracking-wider text-sm">
                      Aligning QR Code... {scanProgress}%
                    </p>
                  </div>
                  <p className="text-xs text-gray-500 font-mono">Simulating physical camera focus</p>
                </div>
              </div>
            )}

            {scanStep === 'success' && (
              <div className="space-y-6 flex flex-col items-center py-8 text-center">
                <motion.div
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 100 }}
                  className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center border-4 border-[#1e3f32] text-green-600 shadow-md"
                >
                  <CheckCircle size={40} />
                </motion.div>

                <div className="space-y-2">
                  <h3 className="font-display font-black text-xl text-[#1e3f32] uppercase">
                    Scan Authorized!
                  </h3>
                  <p className="text-sm text-gray-600 max-w-xs mx-auto">
                    Successfully loaded Kee'ol Digital Menu from the reception QR flyer code. Redirecting you...
                  </p>
                </div>

                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-green-50 border border-green-200 rounded-full text-xs text-green-700 font-mono">
                  <Sparkles size={12} className="animate-spin text-[#f5c249]" />
                  <span>KEEOL_QR_AUTH_SUCCESS</span>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
