import React, { useEffect, useState } from "react";
import { AlertTriangle, X, ShieldAlert } from "lucide-react";

const STORAGE_KEY = "gdr_fraud_alert_dismissed";

function WhatsAppIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 448 512"
      className={className}
      aria-hidden="true"
    >
      <path
        fill="currentColor"
        d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z"
      />
    </svg>
  );
}

export default function FraudAlertModal() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    try {
      const dismissed = sessionStorage.getItem(STORAGE_KEY);
      if (!dismissed) {
        const timer = setTimeout(() => {
          setIsOpen(true);
        }, 350);
        return () => clearTimeout(timer);
      }
    } catch {
      setIsOpen(true);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        handleClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  const handleClose = () => {
    setIsOpen(false);
    try {
      sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // Ignore storage restrictions
    }
  };

  return (
    <>
      {/* Discreet floating trigger button in bottom-left when modal is closed */}
      {!isOpen && (
        <button
          id="fraud-alert-reopen-btn"
          type="button"
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 left-6 z-40 inline-flex items-center gap-2.5 bg-gdr-dark/85 hover:bg-neutral-900/95 backdrop-blur-md text-white border border-amber-500/60 px-3.5 py-2.5 shadow-lg transition-all duration-300 group cursor-pointer"
          aria-label="Abrir alerta contra golpes"
        >
          <span className="relative flex items-center justify-center">
            <AlertTriangle className="w-4 h-4 text-amber-400 animate-alert-blink" />
          </span>
          <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.16em] font-medium text-white group-hover:text-gdr-beige transition-colors">
            Cuidado com golpes
          </span>
        </button>
      )}

      {/* Fraud Alert Popup Modal */}
      {isOpen && (
        <div
          id="fraud-alert-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="fraud-alert-title"
          onClick={handleClose}
          className="fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-6 bg-black/45 backdrop-blur-[2px] overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-xl bg-[#0e0e0e]/85 backdrop-blur-xl text-white border border-white/25 ring-1 ring-gdr-beige/30 shadow-[0_28px_80px_rgba(0,0,0,0.55)] overflow-hidden animate-in fade-in zoom-in-95 duration-200"
          >
            {/* Subtle top champagne accent hairline */}
            <div className="h-[1.5px] w-full bg-gradient-to-r from-transparent via-gdr-beige/90 to-transparent" />

            {/* Top dark header bar with blinking alert icon */}
            <div className="bg-[#080808] text-white px-6 sm:px-8 py-5 border-b border-gdr-beige/25 flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="relative flex items-center justify-center w-11 h-11 bg-amber-500/15 border border-amber-400/50 shrink-0">
                  <span className="absolute inset-0 bg-amber-400/20 animate-ping" />
                  <AlertTriangle className="w-6 h-6 text-amber-400 animate-alert-blink relative z-10" />
                </div>
                <h2
                  id="fraud-alert-title"
                  className="text-lg sm:text-xl font-display font-light text-white tracking-wider"
                >
                  Cuidado com golpes
                </h2>
              </div>

              <button
                id="fraud-alert-close-x"
                type="button"
                onClick={handleClose}
                className="p-2 text-white/75 hover:text-gdr-beige hover:bg-white/10 border border-white/20 hover:border-gdr-beige/50 transition-colors cursor-pointer shrink-0"
                aria-label="Fechar alerta"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body Content */}
            <div className="p-6 sm:p-8 space-y-5 text-left">
              <div className="bg-amber-400/[0.12] border border-amber-400/30 border-l-2 border-l-amber-400 p-5 sm:p-6 flex items-start gap-3.5">
                <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5 animate-alert-blink" />
                <div className="space-y-3.5 text-xs sm:text-sm leading-relaxed">
                  <p className="text-white font-normal">
                    Golpistas se passam por advogados, por assistentes, e por secretárias. Por conta disso, é preciso desconfiar de quem oferece a possibilidade de liberar êxito ou valor devido em ação judicial, mediante a cobrança de depósito de honorários.
                  </p>
                  <p className="text-white/90 font-light">
                    Como os dados do processo e do cliente, que são públicos, fraudadores ligam ou mandam mensagem pelo WhatsApp com foto do advogado ou a logomarca do escritório em seu perfil.
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <p className="text-xs sm:text-sm font-normal text-gdr-beige leading-snug">
                  No caso de suspeita entre em contato conosco pelo telefone:
                </p>

                {/* Official Contact Numbers with WhatsApp icons */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <a
                    href="https://wa.me/554832229696"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center sm:justify-start gap-3 bg-white/[0.08] hover:bg-white/[0.16] border border-white/20 hover:border-[#25D366]/80 px-4 py-3 text-xs sm:text-sm font-mono font-medium text-white hover:text-[#4ade80] transition-all duration-300 group"
                  >
                    <span className="w-7 h-7 rounded-full bg-[#25D366] text-white flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform shadow-sm">
                      <WhatsAppIcon className="w-4 h-4" />
                    </span>
                    <span>(+55.48) 3222-9696</span>
                  </a>

                  <a
                    href="https://wa.me/5548999816669"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center sm:justify-start gap-3 bg-white/[0.08] hover:bg-white/[0.16] border border-white/20 hover:border-[#25D366]/80 px-4 py-3 text-xs sm:text-sm font-mono font-medium text-white hover:text-[#4ade80] transition-all duration-300 group"
                  >
                    <span className="w-7 h-7 rounded-full bg-[#25D366] text-white flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform shadow-sm">
                      <WhatsAppIcon className="w-4 h-4" />
                    </span>
                    <span>(+55.48) 9 9981-6669</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
