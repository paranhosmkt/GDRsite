// Conteúdo da página "O Escritório", usado pela página e pelo pré-render (SEO).
// Textos sóbrios e informativos, conforme o Provimento 205/2021 da OAB.

export const OFFICE_PATH = "/o-escritorio";

// Endereços antigos ou digitados à mão que abrem a mesma página.
export const OFFICE_ALIASES = ["/sobre", "/sobre-nos", "/quem-somos", "/quemsomos", "/historia", "/escritorio"];

export const OFFICE_PATHS = new Set([OFFICE_PATH, ...OFFICE_ALIASES]);

export const OFFICE_TITLE = "O Escritório | Gouvêa dos Reis Advogados";

export const OFFICE_DESCRIPTION =
  "História, filosofia, missão, visão e valores do Gouvêa dos Reis Advogados, escritório de advocacia em Florianópolis (SC) desde 1967.";

export const OFFICE_IMAGE =
  "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1920&q=70";

// Mesmo vídeo do topo da home (sem áudio). Se houver outro no CMS (heroVideo), ele é usado.
export const OFFICE_VIDEO = "/videos/hero-ate-10MB.mp4";

// Documentário "Nossa história" no YouTube, com áudio: toca no lugar do vídeo
// sem som quando o visitante clica em "Ativar áudio".
export const OFFICE_DOCUMENTARY_ID = "wq9HqfMVVCU";

export const OFFICE_INTRO =
  "Advocacia em Florianópolis desde 1967, com atendimento consultivo e contencioso para empresas, famílias e clientes individuais.";

export const OFFICE_HISTORY: string[] = [
  "O Gouvêa dos Reis Advogados foi fundado em 1967, em Florianópolis, pelo Dr. Wilson Corrêa dos Reis. Advogado com atuação nas áreas trabalhista e cível e professor universitário, ele estabeleceu as bases que orientam o escritório até hoje: ética, rigor técnico e dedicação a cada cliente.",
  "Ao longo das décadas, o escritório ampliou suas áreas de atuação e passou a oferecer advocacia full service, com trabalho consultivo e contencioso para empresas, grupos familiares e clientes individuais.",
  "Hoje, sob a direção de Murilo Gouvêa dos Reis, sócio-diretor, o escritório reúne profissionais de diferentes áreas do Direito, que trabalham de forma integrada para unir a experiência acumulada às questões atuais de cada cliente.",
];

export const OFFICE_PHILOSOPHY = {
  heading: "Advocacia próxima, técnica e clara",
  text: "Acreditamos que o trabalho jurídico deve ajudar o cliente a decidir com segurança. Por isso, estudamos cada caso com profundidade, explicamos os caminhos possíveis em linguagem clara e acompanhamos o cliente de perto em cada etapa.",
};

export const OFFICE_MISSION =
  "Orientar empresas, famílias e pessoas com segurança técnica, clareza e compromisso, para que tomem decisões jurídicas bem fundamentadas.";

export const OFFICE_VISION =
  "Ser reconhecido pela qualidade técnica, pela conduta ética e pela relação de confiança construída com cada cliente ao longo do tempo.";

export const OFFICE_VALUES: { title: string; text: string }[] = [
  { title: "Ética e integridade", text: "Conduta correta em cada orientação e em cada processo." },
  { title: "Rigor técnico", text: "Estudo aprofundado e fundamentação cuidadosa de cada caso." },
  { title: "Clareza", text: "Comunicação direta, em linguagem que o cliente entende." },
  { title: "Sigilo e discrição", text: "Respeito absoluto às informações confiadas ao escritório." },
  { title: "Proximidade", text: "Acompanhamento próximo e atenção às necessidades de cada cliente." },
  { title: "Atualização constante", text: "Estudo permanente da legislação e da jurisprudência." },
];
