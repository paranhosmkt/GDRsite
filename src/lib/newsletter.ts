// Newsletter por área de interesse, conectada ao Brevo.
// O formulário envia para o formulário de inscrição "Newsletter do site (gdr.adv.br)" do Brevo,
// que grava o contato na lista "Newsletter do site (inscritos)" (#212) com os atributos
// NOME, TELEFONE e AREAS_INTERESSE (múltipla escolha, com os mesmos nomes das áreas do site).
// Não usa chave de API: o endereço abaixo é o endereço público do formulário.
import { AREA_AUDIENCES, AREA_META } from "./areas";

export const NEWSLETTER_ENABLED = true;
export const NEWSLETTER_ENDPOINT =
  "https://fdf77eef.sibforms.com/serve/MUIFACo1Dcod54bHCa2DMEc-0jszQ7jgjWTf3HJVFACsXu7bE2IIlbZAGGBARqFN552kQnaGMgvTa-l_G0Hce_ggvPHFizBp4a3v41-ti1Ro0iPAWt-t4ohi2NEGfaQprRSEFrhDB4tqcRaQAGj5PimgYBpsxSkPAeTkAnEA9VMGyfvgfacKQtJyN7SylLO_0ZWML1xV39zhOB5a";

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

const TOPIC_LABELS: Record<string, string> = Object.fromEntries(
  NEWSLETTER_TOPIC_GROUPS.flatMap((g) => g.topics.map((t) => [t.id, t.label])),
);

export async function subscribeNewsletter(data: NewsletterSubscription): Promise<NewsletterResult> {
  if (!NEWSLETTER_ENABLED) return "soon";
  const body = new URLSearchParams();
  body.append("NOME", data.name);
  body.append("EMAIL", data.email);
  if (data.phone) body.append("TELEFONE", data.phone);
  for (const id of data.topics) body.append("AREAS_INTERESSE[]", TOPIC_LABELS[id] || id);
  body.append("email_address_check", "");
  body.append("locale", "pt");
  try {
    const res = await fetch(`${NEWSLETTER_ENDPOINT}?isAjax=1`, { method: "POST", body });
    if (!res.ok) return "error";
    const json = await res.json().catch(() => null);
    return json && json.success === false ? "error" : "ok";
  } catch {
    // Se o navegador não puder ler a resposta (CORS), envia de novo sem ler a resposta.
    try {
      await fetch(NEWSLETTER_ENDPOINT, { method: "POST", mode: "no-cors", body });
      return "ok";
    } catch {
      return "error";
    }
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
