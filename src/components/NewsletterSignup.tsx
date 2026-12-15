import React, { useState } from "react";
import { Check } from "lucide-react";
import {
  NEWSLETTER_TOPIC_GROUPS,
  NewsletterResult,
  formatPhone,
  subscribeNewsletter,
} from "../lib/newsletter";
import { trackEvent } from "../lib/analytics";

const inputClass =
  "w-full border border-gdr-dark/15 bg-white px-4 py-3 text-sm text-gdr-dark placeholder:text-gdr-dark/35 focus:outline-none focus:border-gdr-beige transition-colors";
const labelClass = "block text-[10px] tracking-[0.2em] uppercase text-gdr-dark/60 font-medium mb-2";

export default function NewsletterSignup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [topics, setTopics] = useState<string[]>([]);
  const [topicsError, setTopicsError] = useState(false);
  const [consent, setConsent] = useState(true);
  const [consentError, setConsentError] = useState(false);
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<NewsletterResult | null>(null);

  const toggleTopic = (id: string) => {
    setTopicsError(false);
    setTopics((cur) => (cur.includes(id) ? cur.filter((t) => t !== id) : [...cur, id]));
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (topics.length === 0) {
      setTopicsError(true);
      return;
    }
    if (!consent) {
      setConsentError(true);
      return;
    }
    setSending(true);
    setResult(null);
    const r = await subscribeNewsletter({ name: name.trim(), email: email.trim(), phone, topics });
    setSending(false);
    setResult(r);
    if (r === "ok") {
      trackEvent("generate_lead", { form: "newsletter", topics_count: topics.length });
      setName("");
      setEmail("");
      setPhone("");
      setTopics([]);
      setConsent(true);
    }
  };

  return (
    <div className="h-full border border-gdr-beige bg-white p-6 sm:p-10 shadow-sm">
      <h3 className="text-2xl font-sans font-light text-gdr-dark">
        Assine nossa Newsletter
      </h3>
      <p className="mt-3 text-xs sm:text-sm text-gdr-dark/65 leading-relaxed max-w-xl">
        Escolha a área de interesse e receba toda segunda-feira informações importantes sobre os assuntos que você
        precisa saber.
      </p>

      <form onSubmit={onSubmit} className="mt-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label htmlFor="nl-nome" className={labelClass}>
              Nome
            </label>
            <input
              id="nl-nome"
              type="text"
              required
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={inputClass}
              placeholder="Seu nome"
            />
          </div>
          <div>
            <label htmlFor="nl-email" className={labelClass}>
              E-mail
            </label>
            <input
              id="nl-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
              placeholder="voce@empresa.com.br"
            />
          </div>
          <div>
            <label htmlFor="nl-telefone" className={labelClass}>
              Telefone
            </label>
            <input
              id="nl-telefone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(formatPhone(e.target.value))}
              className={inputClass}
              placeholder="(48) 99999-9999"
            />
          </div>
        </div>

        <fieldset aria-describedby="nl-temas-ajuda">
          <legend className={labelClass}>Áreas de interesse</legend>
          <p id="nl-temas-ajuda" className="text-[11px] text-gdr-dark/50 -mt-1 mb-4">
            Selecione uma ou mais áreas.
          </p>
          <div className="space-y-4">
            {NEWSLETTER_TOPIC_GROUPS.map((group) => (
              <div key={group.id}>
                <p className="text-[11px] font-medium text-gdr-dark/70 mb-2">{group.label}</p>
                <div className="flex flex-wrap gap-2">
                  {group.topics.map((topic) => {
                    const checked = topics.includes(topic.id);
                    return (
                      <label
                        key={topic.id}
                        className={`inline-flex items-center gap-1.5 cursor-pointer select-none border px-3 py-1.5 text-[11px] transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-gdr-beige/60 ${
                          checked
                            ? "border-gdr-dark bg-gdr-dark text-white"
                            : "border-gdr-dark/15 text-gdr-dark/75 hover:border-gdr-beige"
                        }`}
                      >
                        <input
                          type="checkbox"
                          className="sr-only"
                          checked={checked}
                          onChange={() => toggleTopic(topic.id)}
                        />
                        {checked && <Check className="w-3 h-3" aria-hidden="true" />}
                        {topic.label}
                      </label>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
          {topicsError && (
            <p role="alert" className="mt-3 text-[11px] text-red-700">
              Selecione pelo menos uma área de interesse.
            </p>
          )}
        </fieldset>

        <div>
          <label className="flex items-start gap-3 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => {
                setConsent(e.target.checked);
                setConsentError(false);
              }}
              className="mt-0.5 h-4 w-4 shrink-0 accent-gdr-dark cursor-pointer"
            />
            <span className="text-[11px] sm:text-xs text-gdr-dark/70 leading-relaxed max-w-xl">
              Concordo em receber a newsletter do Gouvêa dos Reis Advogados por e-mail e autorizo o uso dos meus dados
              para essa finalidade, nos termos da LGPD.
            </span>
          </label>
          {consentError && (
            <p role="alert" className="mt-2 text-[11px] text-red-700">
              Para assinar, marque a autorização de envio da newsletter.
            </p>
          )}
        </div>

        <div className="space-y-3">
          <button
            type="submit"
            disabled={sending}
            className="inline-flex items-center justify-center px-8 py-4 bg-gdr-dark hover:bg-gdr-dark/85 text-white font-sans text-[11px] font-bold uppercase tracking-widest transition-colors disabled:opacity-60"
          >
            {sending ? "Enviando..." : "Assinar newsletter"}
          </button>
          <p className="text-[10px] text-gdr-dark/45 leading-relaxed max-w-xl">
            Seus dados serão usados somente para o envio da newsletter dos temas escolhidos. Você pode cancelar a
            inscrição a qualquer momento.
          </p>
          <div aria-live="polite">
            {result === "ok" && (
              <p className="text-xs text-gdr-dark">Inscrição realizada. Obrigado!</p>
            )}
            {result === "soon" && (
              <p className="text-xs text-gdr-dark/70">
                As inscrições na newsletter serão abertas em breve. Obrigado pelo interesse!
              </p>
            )}
            {result === "error" && (
              <p className="text-xs text-red-700">Não foi possível concluir a inscrição agora. Tente novamente.</p>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
