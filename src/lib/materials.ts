// Página de Materiais e conhecimento jurídico: imagem da capa e caminhos que a exibem.
import { getArticleBySlug } from "../data/articlesData";

export const MATERIALS_TITLE = "Materiais e conhecimento jurídico";

export const MATERIALS_IMAGE =
  "https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=1920&q=70";

// Endereços que abrem a lista de materiais (com capa escura).
const LIST_PATHS = /^\/(blog|materiais|artigos|artigo|conteudo|noticias|ebooks)\/?$/;
// /materiais/<id> abre a mesma página quando não é um artigo completo.
const ITEM_PATHS = /^\/(blog|materiais|artigos)\/([^/]+)\/?$/;

export function isMaterialsPagePath(pathname: string): boolean {
  if (LIST_PATHS.test(pathname)) return true;
  const m = pathname.match(ITEM_PATHS);
  return !!m && !getArticleBySlug(m[2]);
}
