// Newsletter por área de interesse.
// O envio para o Brevo ainda não está conectado: enquanto NEWSLETTER_ENABLED for false,
// o formulário valida os dados e avisa que as inscrições abrem em breve, sem enviar nada.
// Para conectar: criar a função /api/newsletter (com a chave do Brevo nas variáveis do Vercel)
// e trocar NEWSLETTER_ENABLED para true.
import { AREA_AUDIENCES, AREA_META } from "./areas";

export const NEWSLETTER_ENABLED = false;
export const NEWSLETTER_ENDPOINT = "/api/newsletter";

export interface NewsletterTopic {
  id: string;
  label: string;
}

export interface NewsletterTopicGroup {
  id: string;
  label: string;
  topics: NewsletterTopic[];
}

// Temas = áreas de atuação, agrupados como na home (empresas / famílias e patrimônio).
export const NEWSLETTER_TOPIC_GROUPS: NewsletterTopicGroup[] = AREA_AUDIENCES.map((group) => ({
  id: group.id,
  label: group.label,
  topics: group.areaIds
    .filter((id) => AREA_META[id])
    .map((id) => ({ id, label: AREA_META[id].heading })),
}));

export interface NewsletterSubscription {
  name: string;
  email: string;
  phone: string;
  topics: string[];
}

export type NewsletterResult = "ok" | "soon" | "error";

export async function subscribeNewsletter(data: NewsletterSubscription): Promise<NewsletterResult> {
  if (!NEWSLETTER_ENABLED) return "soon";
  try {
    const res = await fetch(NEWSLETTER_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return res.ok ? "ok" : "error";
  } catch {
    return "error";
  }
}

// Máscara simples de telefone brasileiro: (48) 99999-9999 ou (48) 3222-9696.
export function formatPhone(value: string): string {
  const d = value.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : "";
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}
