// Google Analytics 4 (G-ERYJ1W69BF) com modo de consentimento.
// A tag é carregada no index.html com os cookies de análise negados por padrão;
// o aviso abaixo grava a escolha do visitante e libera (ou não) os cookies.
// Eventos enviados: page_view (só na página de entrada), generate_lead (newsletter),
// whatsapp_click (botões de WhatsApp) e contact_click (botões "Contato").
import React, { useEffect, useState } from "react";

export const GA_ID = "G-ERYJ1W69BF";
const CONSENT_KEY = "gdr_cookie_consent";

type Gtag = (...args: unknown[]) => void;

function gtag(...args: unknown[]) {
  const w = window as unknown as { gtag?: Gtag };
  if (typeof w.gtag === "function") w.gtag(...args);
}

function readConsent(): string | null {
  try {
    return window.localStorage.getItem(CONSENT_KEY);
  } catch {
    return null;
  }
}

function saveConsent(value: "granted" | "denied") {
  try {
    window.localStorage.setItem(CONSENT_KEY, value);
  } catch {
    /* navegador sem armazenamento: vale só para esta visita */
  }
}

export function trackEvent(name: string, params: Record<string, unknown> = {}) {
  gtag("event", name, params);
}

// Conta só a página de entrada. As trocas de página seguintes já são contadas pela
// "métrica otimizada" do GA4 (mudanças no histórico do navegador); enviar de novo contava em dobro.
let entryPageSent = false;

export function trackEntryPageView(path: string) {
  if (entryPageSent) return;
  entryPageSent = true;
  gtag("event", "page_view", {
    page_location: window.location.origin + path,
    page_path: path,
    page_title: document.title,
  });
}

// Cliques em links de WhatsApp e nos botões "Contato", em qualquer parte do site.
const WHATSAPP_CONTACTS: Record<string, string> = {
  "554832229696": "secretaria",
  "5548999816669": "murilo",
};

export function initClickTracking() {
  const onClick = (e: MouseEvent) => {
    const target = e.target as HTMLElement | null;
    if (!target || !target.closest) return;
    const link = target.closest("a") as HTMLAnchorElement | null;
    if (link && /wa\.me|whatsapp\.com/i.test(link.href)) {
      const number = (link.href.match(/wa\.me\/(\d+)/) || [])[1] || "";
      trackEvent("whatsapp_click", {
        contact: WHATSAPP_CONTACTS[number] || number || "outro",
        page_path: window.location.pathname,
      });
      return;
    }
    const button = target.closest("button") as HTMLButtonElement | null;
    if (button && (button.id === "cta-agendar" || button.id === "mobile-cta-agendar")) {
      trackEvent("contact_click", { location: "menu", page_path: window.location.pathname });
    }
  };
  document.addEventListener("click", onClick, true);
  return () => document.removeEventListener("click", onClick, true);
}

// Aviso de cookies (LGPD): aparece até o visitante escolher.
export function CookieNotice() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const saved = readConsent();
    if (saved === "granted") {
      gtag("consent", "update", { analytics_storage: "granted" });
    } else if (saved !== "denied") {
      setVisible(true);
    }
  }, []);

  const choose = (value: "granted" | "denied") => {
    saveConsent(value);
    gtag("consent", "update", { analytics_storage: value });
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label="Aviso de cookies"
      className="fixed bottom-4 left-4 right-24 sm:right-auto sm:max-w-sm z-40 bg-white border border-gdr-dark/10 shadow-lg p-4 sm:p-5 font-sans"
    >
      <p className="text-[11px] sm:text-xs leading-relaxed text-gdr-dark/75">
        Usamos cookies de análise (Google Analytics) para entender como o site é utilizado e melhorá-lo, nos
        termos da LGPD. Você pode aceitar ou recusar.
      </p>
      <div className="mt-3 flex gap-2">
        <button
          type="button"
          onClick={() => choose("granted")}
          className="px-4 py-2 bg-gdr-dark text-white text-[10px] font-bold uppercase tracking-widest hover:bg-gdr-dark/85 transition-colors"
        >
          Aceitar
        </button>
        <button
          type="button"
          onClick={() => choose("denied")}
          className="px-4 py-2 border border-gdr-dark/20 text-gdr-dark text-[10px] font-bold uppercase tracking-widest hover:border-gdr-dark transition-colors"
        >
          Recusar
        </button>
      </div>
    </div>
  );
}
