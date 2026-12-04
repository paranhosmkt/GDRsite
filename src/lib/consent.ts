/**
 * Consentimento de cookies (LGPD).
 *
 * - Cookies essenciais: sempre ativos (guardam a escolha do visitante e o estado do alerta contra golpes).
 * - Estatística (Google Analytics 4): só é carregado depois que o visitante autoriza.
 *
 * Para ativar o Google Analytics, informe abaixo o ID de medição do GA4 (ex.: "G-ABC123XYZ").
 * Enquanto estiver vazio, o banner continua registrando a escolha, mas nada é carregado.
 */
export const GA_MEASUREMENT_ID = "G-ERYJ1W69BF";

export const CONSENT_VERSION = 1;
export const OPEN_PREFERENCES_EVENT = "gdr:open-cookie-preferences";
export const CONSENT_CHANGED_EVENT = "gdr:consent-changed";
const STORAGE_KEY = "gdr_cookie_consent";

export interface ConsentChoices {
  analytics: boolean;
}

export interface StoredConsent extends ConsentChoices {
  version: number;
  updatedAt: string;
}

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

let gaLoaded = false;
let contactTrackingInstalled = false;

export function readConsent(): StoredConsent | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.version !== CONSENT_VERSION) return null;
    return {
      analytics: parsed.analytics === true,
      version: CONSENT_VERSION,
      updatedAt: typeof parsed.updatedAt === "string" ? parsed.updatedAt : "",
    };
  } catch {
    return null;
  }
}

export function saveConsent(choices: ConsentChoices): StoredConsent {
  const value: StoredConsent = {
    analytics: choices.analytics === true,
    version: CONSENT_VERSION,
    updatedAt: new Date().toISOString(),
  };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  } catch {
    // Navegador sem armazenamento local: a escolha vale só para esta página.
  }
  applyConsent(value);
  window.dispatchEvent(new CustomEvent(CONSENT_CHANGED_EVENT, { detail: value }));
  return value;
}

export function openCookiePreferences(): void {
  window.dispatchEvent(new Event(OPEN_PREFERENCES_EVENT));
}

/** Aplica a escolha salva ao abrir o site. Retorna a escolha, ou null se o visitante ainda não escolheu. */
export function initConsent(): StoredConsent | null {
  const stored = readConsent();
  if (stored) {
    applyConsent(stored);
  } else {
    // Sem autorização válida salva: garante que não sobrem cookies de estatística.
    clearAnalyticsCookies();
  }
  installContactTracking();
  return stored;
}

function applyConsent(consent: ConsentChoices): void {
  if (consent.analytics) {
    loadGoogleAnalytics();
    return;
  }
  if (GA_MEASUREMENT_ID) {
    (window as unknown as Record<string, unknown>)[`ga-disable-${GA_MEASUREMENT_ID}`] = true;
  }
  clearAnalyticsCookies();
}

function loadGoogleAnalytics(): void {
  if (gaLoaded || !GA_MEASUREMENT_ID) return;
  gaLoaded = true;
  (window as unknown as Record<string, unknown>)[`ga-disable-${GA_MEASUREMENT_ID}`] = false;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  window.gtag("js", new Date());
  // Somente estatística: sem sinais do Google para publicidade ou personalização de anúncios.
  window.gtag("config", GA_MEASUREMENT_ID, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_MEASUREMENT_ID)}`;
  document.head.appendChild(script);
}

function clearAnalyticsCookies(): void {
  try {
    const host = window.location.hostname;
    const domains = Array.from(new Set([host, `.${host}`, `.${host.replace(/^www\./, "")}`]));
    document.cookie.split(";").forEach((part) => {
      const name = part.split("=")[0].trim();
      if (name === "_ga" || name.startsWith("_ga_") || name === "_gid" || name === "_gat") {
        document.cookie = `${name}=; Max-Age=0; path=/`;
        domains.forEach((domain) => {
          document.cookie = `${name}=; Max-Age=0; path=/; domain=${domain}`;
        });
      }
    });
  } catch {
    // Sem acesso a cookies: nada a limpar.
  }
}

/** Envia um evento ao Google Analytics, se o visitante autorizou e o GA4 estiver configurado. */
export function trackEvent(name: string, params: Record<string, unknown> = {}): void {
  if (!gaLoaded || typeof window.gtag !== "function") return;
  window.gtag("event", name, params);
}

/** Conta cliques em WhatsApp, telefone e e-mail (só chega ao GA4 com consentimento). */
function installContactTracking(): void {
  if (contactTrackingInstalled) return;
  contactTrackingInstalled = true;

  document.addEventListener(
    "click",
    (event) => {
      const target = event.target as Element | null;
      const anchor = target && typeof target.closest === "function" ? target.closest("a[href]") : null;
      if (!anchor) return;
      const href = anchor.getAttribute("href") || "";
      const params = { page_path: window.location.pathname };

      if (/^https?:\/\/(wa\.me|api\.whatsapp\.com|web\.whatsapp\.com)\//i.test(href)) {
        const isShare = /[?&]text=/i.test(href) && !/[?&]phone=/i.test(href) && !/wa\.me\/\d/i.test(href);
        trackEvent(isShare ? "compartilhar_whatsapp" : "clique_whatsapp", params);
      } else if (href.startsWith("tel:")) {
        trackEvent("clique_telefone", params);
      } else if (href.startsWith("mailto:")) {
        trackEvent("clique_email", params);
      }
    },
    { capture: true }
  );
}
