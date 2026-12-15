import React, { useEffect, useState } from "react";
import { AlertTriangle, X } from "lucide-react";

const STORAGE_KEY = "gdr_fraud_alert_dismissed";

const OFFICIAL_CONTACTS = [
  { label: "(48) 3222-9696", href: "https://wa.me/554832229696" },
  { label: "(48) 99981-6669", href: "https://wa.me/5548999816669" },
];

function WhatsAppIcon({ className = "w-4 h-4" }: { className?: string }) {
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

// Aviso contra golpes: aparece uma vez por sessão, em vidro claro com desfoque.
// Fecha no X, clicando fora ou com Esc. Não deixa botão fixo na tela depois de fechado.
export default function FraudAlertModal() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    try {
      if (!sessionStorage.getItem(STORAGE_KEY)) {
        const timer = setTimeout(() => setIsOpen(true), 350);
        return () => clearTimeout(timer);
      }
    } catch {
      setIsOpen(true);
    }
  }, []);

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const handleClose = () => {
    setIsOpen(false);
    try {
      sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // Ignora navegadores que bloqueiam o armazenamento
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      id="fraud-alert-modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="fraud-alert-title"
      onClick={handleClose}
      className="fixed inset-0 z-[70] flex items-center justify-center p-5 bg-black/25 backdrop-blur-[3px]"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-sm bg-white/70 backdrop-blur-2xl backdrop-saturate-150 text-gdr-dark border border-white/70 shadow-[0_24px_60px_rgba(0,0,0,0.25)] animate-in fade-in zoom-in-95 duration-200"
      >
        <button
          id="fraud-alert-close-x"
          type="button"
          onClick={handleClose}
          className="absolute top-3 right-3 p-1.5 text-gdr-dark/50 hover:text-gdr-dark transition-colors cursor-pointer"
          aria-label="Fechar aviso"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="px-6 pt-6 pb-6 space-y-4">
          <div className="flex items-center gap-2.5 pr-6">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
            <h2
              id="fraud-alert-title"
              className="text-base font-sans font-semibold tracking-wide"
            >
              Cuidado com golpes
            </h2>
          </div>

          <p className="text-[13px] leading-relaxed text-gdr-dark/80">
            Golpistas usam o nome e a foto de advogados do escritório para pedir
            depósitos em troca da liberação de valores de processos. Desconfie e
            confirme sempre pelos nossos contatos oficiais:
          </p>

          <div className="grid grid-cols-1 gap-2">
            {OFFICIAL_CONTACTS.map((contact) => (
              <a
                key={contact.href}
                href={contact.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 bg-white/60 hover:bg-white border border-gdr-dark/10 hover:border-[#25D366]/60 px-4 py-2.5 text-sm font-medium text-gdr-dark transition-colors"
              >
                <span className="w-6 h-6 rounded-full bg-[#25D366] text-white flex items-center justify-center shrink-0">
                  <WhatsAppIcon className="w-3.5 h-3.5" />
                </span>
                <span>{contact.label}</span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
