import { getTeamMembers } from "./sanity";

// Dados e utilidades compartilhados pela galeria da home, pela página de
// profissionais e pela página individual de cada profissional.

export type TeamCategory = "juridico" | "conselho" | "founder" | "administrativo";

export interface TeamMember {
  name: string;
  role: string;
  email: string;
  phone?: string;
  imageRef: string;
  area: string;
  isHonorary?: boolean;
  bio: string;
  credentials?: string[];
  category?: TeamCategory;
}

export interface Professional extends TeamMember {
  slug: string;
  category: TeamCategory;
  imageUrl: string;
}

const PLACEHOLDER_PHOTO =
  "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&q=80&w=800";

// Converte referências de imagem do Sanity, caminhos locais ou URLs em um endereço utilizável.
export function getTeamImageUrl(ref: string): string {
  if (!ref) return PLACEHOLDER_PHOTO;
  if (ref.startsWith("http") || ref.startsWith("/") || ref.includes(".")) {
    return ref.startsWith("/") ? ref : !ref.startsWith("http") && !ref.startsWith("image-") ? `/${ref}` : ref;
  }
  const cleanRef = ref.replace(/^image-/, "");
  const lastDashIndex = cleanRef.lastIndexOf("-");
  if (lastDashIndex === -1) return ref;
  const idAndSize = cleanRef.substring(0, lastDashIndex);
  const ext = cleanRef.substring(lastDashIndex + 1);
  return `https://cdn.sanity.io/images/xkc900rm/production/${idAndSize}.${ext}`;
}

export function normalizeText(value: string): string {
  return (value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

const TITLE_WORDS = new Set(["dr", "dra", "dr.", "dra."]);

// Palavras do nome sem o tratamento (Dr., Dra.).
function nameWords(name: string): string[] {
  return normalizeText(name)
    .split(/\s+/)
    .filter((w) => w && !TITLE_WORDS.has(w));
}

// "Dra. Marja Severo" -> "marja-severo"
export function professionalSlug(name: string): string {
  return nameWords(name)
    .join(" ")
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

// Elite Liderança / Sócio-Diretor & Corpo Jurídico
const FALLBACK_JURIDICO: TeamMember[] = [
  {
    name: "Dr. Murilo Gouvêa dos Reis",
    role: "Advogado Trabalhista e Empresarial",
    email: "murilo@gdr.adv.br",
    phone: "+55 (48) 3222-9696",
    imageRef: "/images/equipe/Murilo-800.webp",
    area: "Trabalhista Empresarial, Relações Governamentais (RELGOV) e Planejamento Sucessório",
    bio: "Mestre em Relações Internacionais e Pós-Graduado Especialista em Direito do Trabalho. Formado pela International Academy for Leadership (Gummersbach, Alemanha). Professor de Direito em instituições como Unisul, Univali e na Escola Superior de Advocacia de SC. Atua no EDP (Executive Development Program) da Escola de Negócios da FIESC. É Advogado do SECOVI de Florianópolis, da ABMI (Associação Brasileira do Mercado Imobiliário) e de imobiliárias e construtoras em todo o Brasil. Idealizador da Lei do Corretor Associado (autoria do Dep. Federal Edinho Bez) e palestrante sobre o tema há 10 anos.",
    credentials: [
      "Graduado em Direito pela UNISUL",
      "Especialista em Relações Trabalhistas Corporativas",
      "Conselheiro de Governança Certificado",
      "Sócio-Diretor Geral Gouvêa dos Reis Advogados"
    ]
  },
  {
    name: "Dr. Renato Gouvêa dos Reis",
    role: "Advogado Empresarial",
    email: "renato@gdr.adv.br",
    imageRef: "/images/equipe/Renato-800.webp",
    area: "Direito de Empresa, Governança e Societário",
    bio: "Advogado trabalhista estratégico e conselheiro consultivo com 27 anos de experiência na transformação de desafios jurídicos complexos em oportunidades de negócios. Especialista em relações do trabalho, compliance e gestão de riscos, ele possui uma trajetória marcada pela consultoria jurídica para grandes corporações globais e nacionais, como o Grupo WEG, Samsung, Magazine Luiza e Unimed, atuando em operações de M&A, reestruturações empresariais e negociações com o MPT."
  },
  {
    name: "Dra. Paula Sade",
    role: "Advogada Criminal",
    email: "paula@gdr.adv.br",
    imageRef: "/images/equipe/Paula-800.webp",
    area: "Direito Penal Empresarial e Compliance Criminal",
    bio: "Advogada especializada na área criminal, pós-graduada em Direito Penal e Criminologia. Experiência consolidada em demandas complexas, com forte capacidade analítica, domínio técnico e atuação estratégica. Destaca-se pelo compromisso com os direitos humanos, pesquisa acadêmica, atendimento humanizado, organização, proatividade, pensamento crítico e comunicação clara."
  },
  {
    name: "Dra. Marja Severo",
    role: "Advogada de Família",
    email: "marja@gdr.adv.br",
    imageRef: "/images/equipe/Marja-800.webp",
    area: "Sucessão Familiar, Planejamento e Acordos de Família",
    bio: "Atuação no Direito Cível, Família e Sucessões. Pós-graduada em Direito de Família, Sucessão e Mediação Familiar pela Fadergs e em Direito Processual Civil pelo CESUSC. Possui atuação profissional há mais de 10 anos na busca de resolução de conflitos de forma estratégica, humana e eficaz, priorizando acordos quando possível e garantindo a defesa dos direitos dos clientes de forma consolidada."
  },
  {
    name: "Dr. Luciano da Veiga",
    role: "Advogado Tributário",
    email: "luciano@gdr.adv.br",
    imageRef: "/images/equipe/Luciano-2-800.webp",
    area: "Direito Tributário, Processual Fiscal e Planejamento de Impostos",
    bio: "Bacharel em Direito pela UNIDAVI e Pós-Graduado em Direito Tributário pela Damásio Educacional S/A. Assessor Jurídico Tributário, Membro do Comitê Jurídico e Câmara Tributária da FACISC e Conselheiro Suplente do Tribunal Administrativo Tributário de Santa Catarina - TAT/SC e Membro da Comissão de Direito Tributário da OAB/SC. Com vasta experiência na área tributária, atuou como Procurador Municipal, acumulando conhecimentos na administração pública e tributária. Possui expertise em recuperação tributária, planejamento tributário e contencioso tributário. Tem conhecimentos avançados em contabilidade, gestão tributária e fiscal, com mais de 20 anos de trajetória profissional dedicada ao Direito Tributário, Público e Empresarial."
  },
  {
    name: "Dr. Mauro de Moraes",
    role: "Advogado Trabalhista",
    email: "mauro@gdr.adv.br",
    imageRef: "/images/equipe/Mauro-800.webp",
    area: "Defesa Patronal, Contencioso e Consultoria Trabalhista",
    bio: "Advogado, graduado na Pontifícia Universidade Católica do Rio Grande do Sul (PUCRS) no ano de 2019, onde alcançou o grau de Bacharel em Direito, Pós-graduado em Direito do Trabalho, Processo do Trabalho e Seguridade Social pela FMP - Função do Ministério Público; Exerce atualmente a função de advogado no escritório Gouvêa dos Reis Advogados – Florianópolis/ SC. Atua na seara trabalhista, abrangendo o consultivo e o contencioso."
  },
  {
    name: "Dr. Gleidson Rodrigues",
    role: "Advogado Administrativo",
    email: "gleidson@gdr.adv.br",
    imageRef: "/images/equipe/Gleidson-800.webp",
    area: "Licitações, Agências Reguladoras e Processos no Poder Público",
    bio: "Com mais de 10 anos de experiência em Direito Público, especialista em Gestão e Compliance Público, especialista em Auditoria em Licitações e Contratos, especialista em Desenvolvimento e Gestão de Projetos de Interesse Público. Atuou no Assessoramento Jurídico da Auditoria Geral do Estado do Pará (AGE/PA), em relação aos Processos Administrativos, Auditorias e Controle Interno. Foi Coordenador do Setor de Contencioso Judicial na Procuradoria Jurídica do Instituto de Gestão Previdenciária e Proteção Social do Estado do Pará (IGEPPS) e também coordenou o Núcleo de Controle Interno do IGEPPS, contribuindo para a obtenção do selo Pró-Gestão RPPS do Ministério da Previdência Social."
  },
  {
    name: "Dra. Luciana Castro",
    role: "Advogada Trabalhista",
    email: "luciana@gdr.adv.br",
    imageRef: "/images/equipe/Luciana-800.webp",
    area: "Contratos de Trabalho, Direito Societário e Cível Geral",
    bio: "Advogada dinâmica, com atuação estratégica em assessoria jurídica empresarial, voltada ao atendimento de múltiplas demandas, com foco nas áreas Cível e Trabalhista. Possui experiência em mapeamento de riscos operacionais, prevenção de passivos, blindagem jurídica e desenvolvimento de estratégias contratuais voltadas à segurança e eficiência do negócio."
  },
  {
    name: "Dra. Jill Becker",
    role: "Advogada Previdenciário e DPO",
    email: "jill@gdr.adv.br",
    imageRef: "/images/equipe/Jill-800.webp",
    area: "Segurança de Dados, Adequação à LGPD e Previdência Complementar",
    bio: "Graduada em Direito pela Universidade do Sul de Santa Catarina, é especialista em Direito e Processo do Trabalho pelo Complexo de Ensino Superior de Santa Catarina (CESUSC). Possui sólida experiência na área jurídica desde 2014, com atuação em Direito Civil e Empresarial, especialmente em contratos e consultoria estratégica a empresas e entidades institucionais, além de atuação nas áreas Trabalhista Empresarial e Previdenciária, com foco em segurança jurídica, mitigação de riscos e eficiência operacional. Atua como Encarregada pelo Tratamento de Dados Pessoais (DPO), com certificação pela empresa holandesa EXIN, e possui a certificação internacional Professional ECPC-B DPO Certification, obtida junto ao European Centre on Privacy & Cybersecurity, da Universidade de Maastricht, com formação presencial realizada no Campus de Bruxelas, Bélgica."
  },
  {
    name: "Dr. Everson Feuser",
    role: "Advogado OAB/SC 38.523",
    email: "feuser@gdr.adv.br",
    imageRef: "/images/equipe/Feuser-800.webp",
    area: "Advogado | Relações Institucionais e Estratégia Jurídica",
    bio: "Graduado em Direito, Administração e Marketing, com MBA em Marketing e mestrado em Engenharia de Produção. Sua trajetória em empresas e no setor de tecnologia reúne experiência em estratégia, gestão e desenvolvimento de projetos.\n\nNo Gouvêa dos Reis Advogados, atua nas relações institucionais e na compreensão das demandas de empresas e organizações. Sua formação multidisciplinar contribui para aproximar a atuação jurídica do escritório dos desafios enfrentados por diferentes setores."
  },
  {
    name: "Dra. Paula Richter",
    role: "Advogada Imobiliária • OAB/SC 31.120",
    email: "",
    imageRef: "/images/equipe/Paula-2-800.webp",
    area: "Direito Civil, Imobiliário e Condominial — Soluções Extrajudiciais e Preventivas",
    bio: "É advogada e atua nas áreas de Direito Civil, Imobiliário e Condominial, com foco em soluções extrajudiciais e preventivas. Ela assessora clientes de modo a antecipar riscos, estruturar operações com segurança jurídica e resolver conflitos de forma eficiente, evitando quando possível o desgaste e o custo de uma ação judicial.\n\nÉ pós-graduada em Direito Civil e Direito Processual Civil pela FMP/RS, em Direito Negocial e Imobiliário pela EBRADI e em Direito Condominial pela ESA.\n\nÉ mediadora e conciliadora judicial e extrajudicial certificada pelo Tribunal de Justiça do Rio Grande do Sul (TJRS) e pelo Tribunal de Justiça de Santa Catarina (TJSC). Também é especializada em negociação estratégica e Comunicação Não Violenta (CNV) e tem formação em Justiça Restaurativa pelo TJSC. Essa formação faz dela uma profissional preparada para conduzir negociações complexas e construir acordos sólidos e duradouros.\n\nNo Gouvêa dos Reis Advogados, é responsável pela área imobiliária e une técnica jurídica a uma atuação humanizada e inovadora, sempre comprometida com a excelência, a responsabilidade e a otimização dos serviços prestados aos clientes."
  }
];

// Conselho Consultivo
const FALLBACK_CONSELHO: TeamMember[] = [
  {
    name: "Dr. Aldo Enrique Benites Cabrera",
    role: "Consultor Jurídico",
    email: "aldo@gdr.adv.br",
    imageRef: "/images/equipe/Aldo-800.webp",
    area: "Consultoria Global, Mercado de Capitais e Negócios Estratégicos",
    bio: "Com mais de duas décadas de trajetória como catedrático em diversas instituições, como a UCA e a UNINORTE, ele é atualmente professor titular de Direito Privado e Falências na Universidade Nacional do Leste (Faculdade de Ciências Econômicas) e advogado formado pela Universidade Católica há mais de 28 anos.\n\nSua formação é complementada por diversas especializações e pós-graduações. No âmbito privado, é proprietário da MB Maquila, uma consultoria jurídica que assessora importantes indústrias maquiladoras do Alto Paraná, além de integrar dois escritórios de advocacia, um em Ciudad del Este e outro em São Paulo. Seu compromisso com o setor reflete-se em seu papel como síndico titular da Câmara de Empresas Brasileiras (CEBRAS) e membro titular da Câmara de Empresas Maquiladoras do Paraguai (CEMAP).\n\nAlém disso, é fundador do conselho de desenvolvimento local CODELESTE e membro da Câmara Técnica de Desenvolvimento Econômico. Ao longo de sua carreira, atuou como advogado de empresas de prestígio internacional",
    credentials: [
      "Consultor Sênior em Economia e Direito Internacional",
      "Especialista em Mercado de Capitais Latino-americano",
      "Conselheiro Corporativo Ad-hoc para Transações Globais"
    ]
  }
];

// Special Highlight Tribute: Sócio Fundador In memorian
const FALLBACK_FOUNDER: TeamMember = {
  name: "Dr. Wilson Corrêa dos Reis",
  role: "Sócio Fundador • In Memoriam",
  email: "contato@gdr.adv.br",
  imageRef: "/images/equipe/Dr-Wilson-800.webp",
  area: "Sócio Idealizador e Patrono de Honra do Gouvêa dos Reis Advogados",
  isHonorary: true,
  bio: "Fundador e patrono originário do Gouvêa dos Reis Advogados. Sua visão vanguardista, pautada sob estritos ideais de integridade ética absoluta, excelência insuperável e dedicação irrestrita ao Direito, estabeleceu os alicerces fundamentais sobre os quais o escritório opera de forma sólida e perene. Professor universitário de imenso destaque e consultor admirado na área trabalhista e cível de Santa Catarina, Dr. Wilson deixou um legado jurídico imperecível para gerações de advogados no Sul do país, cujo espírito de honestidade e perfeccionismo profissional continua a orientar cada ação institucional de nossa equipe hoje.",
  credentials: [
    "Sócio Fundador e Patrono Originário de GDR Advogados",
    "Conselheiro Sênior | Trabalhista | Cível",
    "Professor Universitário Emérito de Direito",
    "Mentor Originário da Cultura de Excelência de Gouvêa dos Reis"
  ]
};

// Administrativo
const FALLBACK_ADMINISTRATIVO: TeamMember[] = [
  {
    name: "Thamires Assis",
    role: "Diretora Estratégica e Comercial",
    email: "gerencia@gdr.adv.br",
    imageRef: "/images/equipe/Thamires-800.webp",
    area: "Gestão Operacional, Comercial e Estratégia de Atendimento",
    bio: "Profissional sênior em gestão estratégica e comercial de prestação de serviços premium. Thamires coordena o gerenciamento operacional do escritório, integrando os núcleos jurídicos de forma a otimizar a sinergia entre as demandas corporativas e a presteza de nosso atendimento exclusivo. Lidera a interface de relacionamento inicial com clientes e o desenvolvimento estratégico do portfólio de contas nacionais."
  },
  {
    name: "Alcioneide Rodrigues",
    role: "Secretária Executiva",
    email: "secretaria@gdr.adv.br",
    imageRef: "/images/equipe/Alcioneide-800.webp",
    area: "Apoio Institucional, Recepção e Fluxos de Atendimento",
    bio: "Com mais de 15 anos dedicados à assessoria executiva corporativa em escritórios de alto padrão. Alcioneide é responsável pelo suporte direto da diretoria geral do Gouvêa dos Reis e pelo gerenciamento cotidiano das comunicações e do acolhimento presencial na matriz de Florianópolis. Sua atuação pauta-se pelo extremo zelo com a privacidade de informações corporativas enviadas pelos nossos parceiros."
  },
  {
    name: "Guilherme Paranhos",
    role: "Marketing, design e tecnologia",
    email: "edicao@gdr.adv.br",
    imageRef: "/images/equipe/Guilherme-800.webp",
    area: "Produção de Conteúdo, Relacionamento Digital e Mídia",
    bio: "Formado em Marketing, pós-graduado em Design de produtos digitais (UX/UI), mais de 13 anos de atuação em marketing e tecnologia e 7 anos em Design gráfico e branding digital. Já atuou em empresas de médio e grande porte implementando tecnologias como IA e Realidade virtual. Também é participante ativo em associações como a Associação Catarinense de Tecnologia (ACATE) e Associação Comercial de Florianópolis (ACIF)."
  },
  {
    name: "Ana Beatriz",
    role: "Relacionamento Estratégico",
    email: "ana@gdr.adv.br",
    imageRef: "/images/equipe/Ana-Beatriz-800.webp",
    area: "Relacionamento Estratégico",
    bio: "Com atuação focada no relacionamento com clientes no Gouvêa dos Reis, destaca-se pela comunicação consultiva, escuta ativa e excelência no acompanhamento contínuo de clientes. Possui ampla experiência prática na gestão de ferramentas de CRM, atendimento multicanal (e-mail, telefone e WhatsApp) em fluxos de alta demanda e organização de rotinas operacionais, complementada por uma visão analítica desenvolvida através de cursos na área digital e pela graduação em Psicologia."
  }
];

function withCategory(list: TeamMember[], category: TeamCategory): TeamMember[] {
  return list.map((m) => ({ ...m, category }));
}

export const FALLBACK_TEAM: TeamMember[] = [
  ...withCategory(FALLBACK_JURIDICO, "juridico"),
  ...withCategory(FALLBACK_CONSELHO, "conselho"),
  { ...FALLBACK_FOUNDER, category: "founder" },
  ...withCategory(FALLBACK_ADMINISTRATIVO, "administrativo"),
];

function toProfessional(m: any): Professional {
  const imageRef =
    typeof m.imageRef === "string" ? m.imageRef : m.imageRef?.asset?._ref || m.imageRef?._ref || "";
  const category: TeamCategory =
    m.category === "founder" || m.isHonorary
      ? "founder"
      : m.category === "conselho" || m.category === "administrativo"
        ? m.category
        : "juridico";
  return {
    name: m.name,
    role: m.role || "",
    email: m.email || "",
    phone: m.phone,
    imageRef,
    area: m.area || "",
    isHonorary: m.isHonorary,
    bio: m.bio || "",
    credentials: m.credentials,
    category,
    slug: professionalSlug(m.name),
    imageUrl: getTeamImageUrl(imageRef),
  };
}

export const FALLBACK_PROFESSIONALS: Professional[] = FALLBACK_TEAM.map(toProfessional);

let cache: Promise<Professional[]> | null = null;

// Lista completa da equipe, vinda do CMS quando disponível.
export function getProfessionals(): Promise<Professional[]> {
  if (!cache) {
    cache = getTeamMembers()
      .then((data) => (data && data.length > 0 ? data.map(toProfessional) : FALLBACK_PROFESSIONALS))
      .catch(() => FALLBACK_PROFESSIONALS);
  }
  return cache;
}

// Advogados e consultores, na ordem do cadastro: são os que aparecem na galeria da home.
export function isLegalProfessional(p: Professional): boolean {
  return p.category === "juridico" || p.category === "conselho";
}

export function findProfessional(list: Professional[], slug: string): Professional | undefined {
  const clean = normalizeText(slug).replace(/\/+$/, "");
  return list.find((p) => p.slug === clean);
}

function containsWord(text: string, word: string): boolean {
  return new RegExp(`(^|[^a-z0-9])${word}([^a-z0-9]|$)`).test(text);
}

/**
 * Indica se um conteúdo (campo "author") é deste profissional.
 * Basta o primeiro nome quando ninguém mais da equipe o usa; senão exige também o sobrenome.
 */
export function isAuthoredBy(author: string, member: Professional, all: Professional[]): boolean {
  const text = normalizeText(author);
  const words = nameWords(member.name);
  if (!text || words.length === 0) return false;
  const first = words[0];
  const last = words[words.length - 1];
  if (!containsWord(text, first)) return false;
  const sharesFirstName = all.some((o) => o.slug !== member.slug && nameWords(o.name)[0] === first);
  return !sharesFirstName || containsWord(text, last);
}

export function firstName(member: Professional): string {
  const w = member.name.replace(/^(Dra?\.?\s+)/i, "").split(/\s+/);
  return w[0] || member.name;
}
