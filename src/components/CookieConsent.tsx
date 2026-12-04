import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Cookie, X } from "lucide-react";
import {
  initConsent,
  readConsent,
  saveConsent,
  OPEN_PREFERENCES_EVENT,
} from "../lib/consent";

/**
 * Aviso de cookies (LGPD): aceitar, recusar os opcionais ou personalizar.
 * A escolha fica salva no navegador e pode ser alterada em "Preferências de cookies", no rodapé.
 */
export default function CookieConsent() {
  const [visible, setVisible] = useState(false);
  const [showPreferences, setShowPreferences] = useState(false);
  const [analytics, setAnalytics] = useState(false);

  useEffect(() => {
    const stored = initConsent();
    if (!stored) {
      const timer = window.setTimeout(() => setVisible(true), 600);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, []);

  useEffect(() => {
    const open = () => {
      const current = readConsent();
      setAnalytics(current ? current.analytics : false);
      setShowPreferences(true);
      setVisible(true);
    };
    window.addEventListener(OPEN_PREFERENCES_EVENT, open);
    return () => window.removeEventListener(OPEN_PREFERENCES_EVENT, open);
  }, []);

  const finish = (choice: boolean) => {
    saveConsent({ analytics: choice });
    setVisible(false);
    setShowPreferences(false);
  };

  if (!visible) return null;

  const buttonBase =
    "min-h-[44px] px-5 text-xs sm:text-[13px] font-semibold uppercase tracking-wider transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-gdr-beige focus-visible:ring-offset-2 focus-visible:ring-offset-gdr-dark";

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="cookie-consent-title"
      aria-describedby="cookie-consent-text"
      className="fixed inset-x-0 bottom-0 z-[60] px-3 pb-3 sm:px-6 sm:pb-6 pointer-events-none"
    >
      <div className="pointer-events-auto mx-auto max-w-5xl bg-gdr-dark text-white border border-gdr-beige/30 shadow-2xl max-h-[85vh] overflow-y-auto">
        <div className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <Cookie className="w-5 h-5 text-gdr-beige flex-shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <h2 id="cookie-consent-title" className="text-sm sm:text-base font-semibold tracking-wide">
                  {showPreferences ? "Preferências de cookies" : "Sua privacidade"}
                </h2>
                <p id="cookie-consent-text" className="mt-2 text-[13px] sm:text-sm text-white/80 leading-relaxed">
                  Usamos cookies essenciais para o site funcionar e, só com a sua autorização, cookies de
                  estatística para entender como o site é usado. Você pode mudar sua escolha a qualquer
                  momento em “Preferências de cookies”, no rodapé. Saiba mais na{" "}
                  <Link
                    to="/privacidade"
                    className="text-gdr-beige underline underline-offset-2 hover:text-white"
                  >
                    Política de Privacidade
                  </Link>
                  .
                </p>
              </div>
            </div>
            {showPreferences && readConsent() && (
              <button
                type="button"
                onClick={() => {
                  setShowPreferences(false);
                  setVisible(false);
                }}
                aria-label="Fechar preferências de cookies"
                className="p-2 -mr-2 -mt-2 text-white/70 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>

          {showPreferences && (
            <div className="mt-5 space-y-3">
              <div className="border border-white/15 p-4">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-sm font-semibold">Essenciais</span>
                  <span className="text-[11px] uppercase tracking-wider text-gdr-beige">Sempre ativos</span>
                </div>
                <p className="mt-1.5 text-[13px] text-white/70 leading-relaxed">
                  Guardam a sua escolha sobre cookies e evitam que o alerta contra golpes reapareça na mesma
                  visita. Não identificam você.
                </p>
              </div>

              <label className="block border border-white/15 p-4 cursor-pointer hover:border-gdr-beige/50 transition-colors">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-sm font-semibold">Estatística (Google Analytics)</span>
                  <span className="relative inline-flex items-center">
                    <input
                      type="checkbox"
                      className="peer sr-only"
                      checked={analytics}
                      onChange={(e) => setAnalytics(e.target.checked)}
                    />
                    <span className="w-11 h-6 rounded-full bg-white/20 peer-checked:bg-gdr-beige transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-gdr-beige" />
                    <span className="absolute left-0.5 top-0.5 w-5 h-5 rounded-full bg-white transition-transform peer-checked:translate-x-5" />
                  </span>
                </div>
                <p className="mt-1.5 text-[13px] text-white/70 leading-relaxed">
                  Medem visitas, cliques nos botões de contato e resultados dos nossos anúncios de forma agregada,
                  para melhorarmos o site. Não personalizam anúncios. Opcionais: só são ativados com a sua autorização.
                </p>
              </label>
            </div>
          )}

          <div className="mt-5 flex flex-col-reverse sm:flex-row sm:flex-wrap sm:justify-end gap-2.5">
            {showPreferences ? (
              <>
                <button
                  type="button"
                  onClick={() => finish(analytics)}
                  className={`${buttonBase} border border-white/40 text-white hover:border-white hover:bg-white/10`}
                >
                  Salvar preferências
                </button>
                <button
                  type="button"
                  onClick={() => finish(true)}
                  className={`${buttonBase} bg-gdr-beige text-gdr-dark hover:bg-white`}
                >
                  Aceitar todos
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setAnalytics(false);
                    setShowPreferences(true);
                  }}
                  className={`${buttonBase} text-white/80 hover:text-white underline underline-offset-4 decoration-white/30`}
                >
                  Personalizar
                </button>
                <button
                  type="button"
                  onClick={() => finish(false)}
                  className={`${buttonBase} border border-white/40 text-white hover:border-white hover:bg-white/10`}
                >
                  Recusar opcionais
                </button>
                <button
                  type="button"
                  onClick={() => finish(true)}
                  className={`${buttonBase} bg-gdr-beige text-gdr-dark hover:bg-white`}
                >
                  Aceitar todos
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
