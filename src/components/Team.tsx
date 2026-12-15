import React, { useState, useEffect } from "react";
import { Award, Search, ArrowRight } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { FALLBACK_PROFESSIONALS, Professional, getProfessionals } from "../lib/team";

type TeamMember = Professional;

export default function Team() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [team, setTeam] = useState<TeamMember[]>(FALLBACK_PROFESSIONALS);

  useEffect(() => {
    getProfessionals().then(setTeam);
  }, []);

  const juridicoMembers = team.filter((m) => m.category === "juridico");
  const conselhoMembers = team.filter((m) => m.category === "conselho");
  const administrativoMembers = team.filter((m) => m.category === "administrativo");
  const founderMember = team.find((m) => m.category === "founder") || null;

  // Cada cartão abre a página individual do profissional.
  const openProfile = (member: TeamMember) => navigate(`/profissionais/${member.slug}`);
  const cardProps = (member: TeamMember) => ({
    role: "link" as const,
    tabIndex: 0,
    onClick: () => openProfile(member),
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === "Enter") openProfile(member);
    },
  });

  // Search logic that respects separate sections:
  // We check if input matches name, role, area, or bio.
  const filterList = (list: TeamMember[]) => {
    if (!searchQuery.trim()) return list;
    const query = searchQuery.toLowerCase();
    return list.filter(
      (m) =>
        m.name.toLowerCase().includes(query) ||
        m.role.toLowerCase().includes(query) ||
        m.area.toLowerCase().includes(query) ||
        m.bio.toLowerCase().includes(query)
    );
  };

  const activeFounder = founderMember;

  const filteredJuridico = filterList(juridicoMembers);
  const filteredConselho = filterList(conselhoMembers);
  const filteredFounder = activeFounder ? filterList([activeFounder]) : [];
  const filteredAdministrativo = filterList(administrativoMembers);

  const hasAnyResults =
    filteredJuridico.length > 0 ||
    filteredConselho.length > 0 ||
    filteredFounder.length > 0 ||
    filteredAdministrativo.length > 0;

  return (
    <section id="profissionais" className="pb-24 pt-4 bg-white border-b border-gdr-border relative scroll-mt-20">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        
        {/* Section Header */}
        <div className="text-center md:text-left mb-16 border-b border-gdr-border pb-8 flex flex-col md:flex-row items-start md:items-end justify-between gap-6">
          <div className="text-left">
            <span className="text-[10px] tracking-[0.3em] uppercase text-gdr-dark/60 font-medium">
              CORPO PROFISSIONAL
            </span>
            <h1 className="text-3xl sm:text-4xl font-sans text-gdr-dark font-light mt-2 max-w-2xl leading-tight">
              Nosso Corpo de <br />
              <span className="font-baskerville-italic text-gdr-beige text-4xl sm:text-5xl">
                Advogados & Especialistas
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-gdr-dark/60 font-light mt-3 max-w-xl">
              Equipes de alta especialidade organizadas de forma independente, atuando com disciplina ética, discrição patrimonial e foco sob medida em suas demandas e conquistas.
            </p>
          </div>

          {/* Elegant Unified Search Bar */}
          <div className="relative w-full md:w-80">
            <input
              type="text"
              id="team-search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar especialista ou área..."
              className="w-full bg-gdr-gray border border-gdr-border pl-10 pr-4 py-2.5 text-xs focus:outline-hidden focus:border-gdr-beige transition-colors duration-300 text-gdr-dark placeholder:text-gdr-dark/30"
            />
            <Search className="w-4 h-4 text-gdr-dark/40 absolute left-3 top-3" />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-3 text-xs text-gdr-dark/40 hover:text-gdr-dark"
              >
                Limpar
              </button>
            )}
          </div>
        </div>

        {/* Dynamic Display of Non-mixed Sections */}
        {!hasAnyResults ? (
          <div className="text-center py-20 bg-gdr-gray border border-gdr-border">
            <p className="text-xs font-light text-gdr-dark/60">
              Nenhum profissional ou área correspondente encontrada na busca.
            </p>
            <button
              id="reset-search-btn"
              onClick={() => setSearchQuery("")}
              className="mt-4 text-[10px] tracking-wider border-b border-gdr-dark text-gdr-dark uppercase pb-0.5"
            >
              Exibir equipe completa
            </button>
          </div>
        ) : (
          <div className="space-y-24">
            
            {/* SECTION 1: SÓCIO FUNDADOR • IN MEMORIAM (GRAND RESPECTFUL SPOTLIGHT) */}
            {activeFounder && filteredFounder.length > 0 && (
              <div id="secao-fundador-in-memoriam" className="scroll-mt-24 text-left">
                <div className="border-l-2 border-gdr-beige pl-4 mb-8">
                  <h3 className="text-[13px] tracking-[0.2em] font-display text-gdr-dark uppercase">
                    Legado Histórico & Fundador
                  </h3>
                  <p className="text-[11px] text-gdr-dark/50 font-light mt-1">
                    Nossa homenagem solene e perpétua ao Dr. Wilson Corrêa dos Reis, cujos valores éticos e técnicos moldam o nosso escritório desde a fundação.
                  </p>
                </div>

                {/* Grand Spotlight Card for Founder Only */}
                <div 
                  {...cardProps(activeFounder)}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch bg-gdr-gray border border-gdr-beige/60 p-6 md:p-10 hover:shadow-xs transition-all duration-300 cursor-pointer relative group"
                >
                  {/* Decorative Border line */}
                  <div className="absolute top-0 left-0 w-full h-[3px] bg-gdr-beige opacity-80" />

                  {/* Bio descriptions */}
                  <div className="lg:col-span-7 flex flex-col justify-between space-y-6 text-left">
                    <div>
                      <div className="inline-flex items-center space-x-1.5 bg-white border border-gdr-beige/40 px-2.5 py-1 mb-3">
                        <Award className="w-3.5 h-3.5 text-gdr-beige shrink-0" />
                        <span className="text-[9px] tracking-[0.2em] uppercase font-semibold text-gdr-dark/80">
                          {activeFounder.role}
                        </span>
                      </div>
                      <h3 className="text-2xl sm:text-3xl font-display text-gdr-dark font-light group-hover:text-gdr-beige transition-colors duration-300">
                        {activeFounder.name}
                      </h3>
                      <p className="text-[10px] text-gdr-beige font-mono uppercase tracking-widest mt-1">
                        Sócio-Fundador e Patrono Originário de GDR Advogados
                      </p>
                    </div>

                    <p className="text-xs sm:text-sm text-gdr-dark/70 font-light leading-relaxed italic pr-4">
                      "{activeFounder.bio.substring(0, 310)}..."
                    </p>

                    <div className="border-t border-gdr-beige/40 pt-6 space-y-3">
                      <h4 className="text-[10px] uppercase tracking-widest font-semibold text-gdr-dark">
                        Titularidades do Legado
                      </h4>
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {activeFounder.credentials?.map((cred, i) => (
                           <li key={i} className="flex items-start space-x-2">
                            <span className="text-gdr-beige text-xs mt-0.5">•</span>
                            <span className="text-[11px] text-gdr-dark/80 font-light leading-tight">
                              {cred}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="pt-2 flex items-center space-x-3 text-[10px] tracking-widest uppercase font-mono text-gdr-beige font-semibold group-hover:translate-x-1.5 transition-transform duration-300">
                      <Link to={`/profissionais/${activeFounder.slug}`} onClick={(e) => e.stopPropagation()}>Ver memorial</Link>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </div>
                  </div>

                  {/* Photo frame */}
                  <div className="lg:col-span-5 relative self-center flex items-center justify-center">
                    <div className="absolute inset-0 border border-gdr-beige translate-x-3 translate-y-3 pointer-events-none group-hover:translate-x-1.5 group-hover:translate-y-1.5 transition-transform duration-300" />
                    <div className="relative w-full aspect-[4/5] bg-white border border-gdr-dark/10 overflow-hidden shadow-xs">
                      <img
                        src={activeFounder.imageUrl}
                        alt={activeFounder.name}
                        className="w-full h-full object-cover grayscale opacity-90 transition-all duration-700"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-gdr-dark/90 to-transparent p-4 text-left">
                        <span className="text-[9px] tracking-widest text-white/50 font-mono uppercase">
                          SÓCIO FUNDADOR • EM MEMÓRIA
                        </span>
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            )}

            {/* SECTION 2: CORPO JURÍDICO */}
            {filteredJuridico.length > 0 && (
              <div id="secao-juridica" className="scroll-mt-24 text-left">
                <div className="border-l-2 border-gdr-beige pl-4 mb-8">
                  <h3 className="text-[13px] tracking-[0.2em] font-display text-gdr-dark uppercase">
                    Corpo Jurídico
                  </h3>
                  <p className="text-[11px] text-gdr-dark/50 font-light mt-1">
                    Equipe jurídica especializada focada em auditorias, defesas corporativas e planejamento estratégico multinacional.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                  {filteredJuridico.map((member, i) => {
                    const isDirector = member.name.includes("Murilo");
                    return (
                      <div 
                        key={i} 
                        id={`team-card-${member.name.toLowerCase().replace(/\s+/g, '-')}`}
                        {...cardProps(member)}
                        className={`bg-white border flex flex-col justify-between hover:border-gdr-beige hover:shadow-xs group transition-all duration-300 cursor-pointer ${
                          isDirector ? "border-gdr-beige/70 ring-1 ring-gdr-beige/10" : "border-gdr-border"
                        }`}
                      >
                        <div className="flex flex-col">
                          
                          {/* Visual Photo Card */}
                          <div className="relative aspect-[3/4] overflow-hidden bg-gdr-gray border-b border-gdr-border">
                            <img
                              src={member.imageUrl}
                              alt={member.name}
                              loading="lazy"
                              decoding="async"
                              className="w-full h-full object-cover grayscale transition-all duration-700 group-hover:scale-103 group-hover:grayscale-0"
                              referrerPolicy="no-referrer"
                            />
                            
                            {/* Specialized Badges */}
                            <div className="absolute top-3 left-3 bg-gdr-dark text-white border border-gdr-beige/20 text-[7px] uppercase tracking-[0.15em] px-2 py-0.5">
                              {isDirector ? "Sócio-Diretor" : "Jurídico"}
                            </div>

                            {/* View Full Bio Hover Overlay */}
                            <div className="absolute inset-0 bg-gdr-dark/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center p-3">
                              <Link to={`/profissionais/${member.slug}`} onClick={(e) => e.stopPropagation()} className="text-[10px] tracking-widest text-white border border-white/30 px-3 py-1.5 hover:bg-white hover:text-gdr-dark transition-colors duration-300 uppercase font-sans font-medium">
                                Ver perfil
                              </Link>
                            </div>
                          </div>

                          {/* Meta Descriptions */}
                          <div className="p-5 space-y-3">
                            <div>
                              <span className="text-[9px] tracking-wider text-gdr-beige font-semibold uppercase block truncate">
                                {member.role}
                              </span>
                              <h5 className="font-sans font-medium text-gdr-dark text-sm sm:text-base mt-1 group-hover:text-gdr-beige transition-colors duration-300">
                                {member.name}
                              </h5>
                              {member.email && (
                                <p className="text-[9.5px] font-mono text-gdr-dark/40 mt-1">
                                  {member.email}
                                </p>
                              )}
                            </div>

                            {/* Expertise Domain */}
                            <div className="bg-gdr-gray p-2.5 border-l border-gdr-beige space-y-0.5">
                              <span className="text-[7.5px] uppercase tracking-wider font-semibold text-gdr-dark/40 block">
                                Atuação / Foco:
                              </span>
                              <p className="text-[9.5px] text-gdr-dark/95 leading-normal font-medium line-clamp-2">
                                {member.area}
                              </p>
                            </div>
                          </div>

                        </div>

                        {/* Card bottom footer */}
                        <div className="px-5 pb-4 pt-2 border-t border-gdr-border/40 flex items-center justify-between text-[8px] text-gdr-dark/40 font-mono">
                          <span>GOUVÊA DOS REIS</span>
                          <span className="text-gdr-beige font-semibold uppercase tracking-widest">Clique para ver</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* SECTION 3: CONSELHO CONSULTIVO */}
            {filteredConselho.length > 0 && (
              <div id="secao-conselho" className="scroll-mt-24 text-left">
                <div className="border-l-2 border-gdr-beige pl-4 mb-8">
                  <h3 className="text-[13px] tracking-[0.2em] font-display text-gdr-dark uppercase">
                    Conselhos & Consultores
                  </h3>
                  <p className="text-[11px] text-gdr-dark/50 font-light mt-1">
                    Suporte acadêmico-estratégico de nível internacional focado no mercado de capitais e conexões transfronteiriças.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                  {filteredConselho.map((member, i) => (
                    <div 
                      key={i} 
                      id={`team-card-${member.name.toLowerCase().replace(/\s+/g, '-')}`}
                      {...cardProps(member)}
                      className="bg-white border border-gdr-border flex flex-col justify-between hover:border-gdr-beige hover:shadow-xs group transition-all duration-300 cursor-pointer"
                    >
                      <div className="flex flex-col">
                        
                        {/* Visual Photo Card */}
                        <div className="relative aspect-[3/4] overflow-hidden bg-gdr-gray border-b border-gdr-border">
                          <img
                            src={member.imageUrl}
                            alt={member.name}
                            loading="lazy"
                              decoding="async"
                              className="w-full h-full object-cover grayscale transition-all duration-700 group-hover:scale-103 group-hover:grayscale-0"
                            referrerPolicy="no-referrer"
                          />
                          
                          <div className="absolute top-3 left-3 bg-gdr-dark text-white border border-gdr-beige/20 text-[7px] uppercase tracking-[0.15em] px-2 py-0.5">
                            conselho consultor
                          </div>

                          {/* Hover Overlay */}
                          <div className="absolute inset-0 bg-gdr-dark/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center p-3">
                            <Link to={`/profissionais/${member.slug}`} onClick={(e) => e.stopPropagation()} className="text-[10px] tracking-widest text-white border border-white/30 px-3 py-1.5 hover:bg-white hover:text-gdr-dark transition-colors duration-300 uppercase font-sans font-medium">
                                Ver perfil
                              </Link>
                          </div>
                        </div>

                        {/* Meta Descriptions */}
                        <div className="p-5 space-y-3">
                          <div>
                            <span className="text-[9px] tracking-wider text-gdr-beige font-semibold uppercase block">
                              {member.role}
                            </span>
                            <h5 className="font-sans font-medium text-gdr-dark text-base mt-1 group-hover:text-gdr-beige transition-colors duration-300">
                              {member.name}
                            </h5>
                            <p className="text-[9.5px] font-mono text-gdr-dark/40 mt-1">
                              {member.email}
                            </p>
                          </div>

                          {/* Expertise domain */}
                          <div className="bg-gdr-gray p-2.5 border-l border-gdr-beige space-y-0.5">
                            <span className="text-[7.5px] uppercase tracking-wider font-semibold text-gdr-dark/40 block">
                              Foco e Contribuição:
                            </span>
                            <p className="text-[9.5px] text-gdr-dark/95 leading-normal font-medium line-clamp-2">
                              {member.area}
                            </p>
                          </div>
                        </div>

                      </div>

                      {/* Card bottom footer */}
                      <div className="px-5 pb-4 pt-2 border-t border-gdr-border/40 flex items-center justify-between text-[8px] text-gdr-dark/40 font-mono">
                        <span>GOUVÊA DOS REIS</span>
                        <span className="text-gdr-beige font-semibold uppercase tracking-widest">Clique para ver</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* SECTION 4: EQUIPE ADMINISTRATIVA */}
            {filteredAdministrativo.length > 0 && (
              <div id="secao-administrativa" className="scroll-mt-24 text-left">
                <div className="border-l-2 border-gdr-beige pl-4 mb-8">
                  <h3 className="text-[13px] tracking-[0.2em] font-display text-gdr-dark uppercase">
                    Equipe Administrativa
                  </h3>
                  <p className="text-[11px] text-gdr-dark/50 font-light mt-1">
                    Profissionais responsáveis pela gestão operacional, atendimento executivo sênior e marketing de conformidade técnica do escritório.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                  {filteredAdministrativo.map((member, i) => (
                    <div 
                      key={i} 
                      id={`team-card-${member.name.toLowerCase().replace(/\s+/g, '-')}`}
                      {...cardProps(member)}
                      className="bg-white border border-gdr-border flex flex-col justify-between hover:border-gdr-beige hover:shadow-xs group transition-all duration-300 cursor-pointer"
                    >
                      <div className="flex flex-col">
                        
                        {/* Visual Photo Card */}
                        <div className="relative aspect-[3/4] overflow-hidden bg-gdr-gray border-b border-gdr-border">
                          <img
                            src={member.imageUrl}
                            alt={member.name}
                            loading="lazy"
                              decoding="async"
                              className="w-full h-full object-cover grayscale transition-all duration-700 group-hover:scale-103 group-hover:grayscale-0"
                            referrerPolicy="no-referrer"
                          />
                          
                          <div className="absolute top-3 left-3 bg-gdr-dark text-white border border-gdr-beige/20 text-[7px] uppercase tracking-[0.15em] px-2 py-0.5">
                            Administrativo
                          </div>

                          {/* Hover Overlay */}
                          <div className="absolute inset-0 bg-gdr-dark/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center p-3">
                            <Link to={`/profissionais/${member.slug}`} onClick={(e) => e.stopPropagation()} className="text-[10px] tracking-widest text-white border border-white/30 px-3 py-1.5 hover:bg-white hover:text-gdr-dark transition-colors duration-300 uppercase font-sans font-medium">
                                Ver perfil
                              </Link>
                          </div>
                        </div>

                        {/* Meta Descriptions */}
                        <div className="p-5 space-y-3">
                          <div>
                            <span className="text-[9px] tracking-wider text-gdr-beige font-semibold uppercase block truncate">
                              {member.role}
                            </span>
                            <h5 className="font-sans font-medium text-gdr-dark text-base mt-1 group-hover:text-gdr-beige transition-colors duration-300">
                              {member.name}
                            </h5>
                            <p className="text-[9.5px] font-mono text-gdr-dark/40 mt-1">
                              {member.email}
                            </p>
                          </div>

                          {/* Expertise domain */}
                          <div className="bg-gdr-gray p-2.5 border-l border-gdr-beige space-y-0.5">
                            <span className="text-[7.5px] uppercase tracking-wider font-semibold text-gdr-dark/40 block">
                              Área de Apoio:
                            </span>
                            <p className="text-[9.5px] text-gdr-dark/95 leading-normal font-medium line-clamp-2">
                              {member.area}
                            </p>
                          </div>
                        </div>

                      </div>

                      {/* Card bottom footer */}
                      <div className="px-5 pb-4 pt-2 border-t border-gdr-border/40 flex items-center justify-between text-[8px] text-gdr-dark/40 font-mono">
                        <span>GOUVÊA DOS REIS</span>
                        <span className="text-gdr-beige font-semibold uppercase tracking-widest">Clique para ver</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        )}

      </div>

    </section>
  );
}
