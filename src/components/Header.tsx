import React, { useState, useEffect } from "react";
import { Menu, X, ChevronRight } from "lucide-react";
import { getPageAssets, getSanityImageUrl } from "../lib/sanity";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { OFFICE_PATH, OFFICE_PATHS } from "../lib/office";
import { isMaterialsPagePath } from "../lib/materials";

interface HeaderProps {
  activeSection: string;
}

const HEADER_LOGO = "/images/logo/gdr-logo-cinza-escuro.svg";
const HEADER_LOGO_LIGHT = "/images/logo/gdr-logo-branco.svg";

// Rotas que abrem a home, cujo topo é o hero escuro com vídeo.
const HOME_PATHS = new Set([
  "/", "/atuacao", "/areas", "/areas-de-atuacao",
  "/portfolio", "/contato", "/fale-conosco",
]);

export default function Header({ activeSection }: HeaderProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [logoUrl, setLogoUrl] = useState<string | null>(HEADER_LOGO);
  const [hasLogoError, setHasLogoError] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    getPageAssets().then((assets) => {
      if (assets?.headerLogo) {
        const url = getSanityImageUrl(assets.headerLogo);
        if (url) {
          setLogoUrl(url);
          return;
        }
      }
      setLogoUrl(HEADER_LOGO);
    });
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 40) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // "Contato" é o sexto item do menu e aparece como botão de destaque.
  const navItems = [
    { label: "Início", id: "hero" },
    { label: "Áreas de Atuação", id: "atuacao" },
    { label: "Profissionais", id: "equipe" },
    { label: "Conhecimento", id: "materiais" },
    { label: "O Escritório", id: "sobre" },
  ];

  // No topo da home o cabeçalho fica sobre o hero escuro: logo e textos em branco.
  // Páginas que começam com imagem escura: home, O Escritório, Materiais, Profissionais e páginas de cada área e de cada solução do portfólio.
  const onDarkHero =
    !isScrolled &&
    !isMobileMenuOpen &&
    (HOME_PATHS.has(location.pathname) ||
      OFFICE_PATHS.has(location.pathname) ||
      isMaterialsPagePath(location.pathname) ||
      /^\/(profissionais|equipe|advogados)\/?$/.test(location.pathname) ||
      /^\/(areas-de-atuacao|solucoes)\/[^/]+\/?$/.test(location.pathname));
  const currentLogo = logoUrl === HEADER_LOGO && onDarkHero ? HEADER_LOGO_LIGHT : logoUrl;

  const handleLinkClick = (id: string) => {
    setIsMobileMenuOpen(false);
    if (id === "materiais") {
      navigate("/materiais");
    } else if (id === "equipe") {
      navigate("/profissionais");
    } else if (id === "sobre") {
      navigate(OFFICE_PATH);
    } else {
      if (location.pathname !== "/") {
        navigate(id === "hero" ? "/" : "/#" + id);
      } else {
        const targetElement = document.getElementById(id);
        if (targetElement) {
          const elementPosition = targetElement.getBoundingClientRect().top + window.scrollY;
          const offsetPosition = elementPosition - 85;
          window.scrollTo({
            top: offsetPosition,
            behavior: "smooth",
          });
        } else if (id === "hero") {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      }
    }
  };

  return (
    <>
      <header
        id="navbar-gdr"
        className={`fixed top-0 left-0 w-full z-50 transition-all duration-500 ${
          isScrolled
            ? "bg-white/95 backdrop-blur-md py-4 border-b border-gdr-border shadow-sm"
            : "bg-transparent py-6 md:py-8"
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 flex items-center justify-between font-sans">
          {/* Logo representation */}
          <div
            className="flex items-center space-x-3 cursor-pointer group"
            onClick={() => handleLinkClick("hero")}
          >
            {logoUrl && !hasLogoError ? (
              <img
                src={currentLogo || HEADER_LOGO}
                alt="Gouvêa dos Reis Advogados"
                width={344}
                height={82}
                fetchPriority="high"
                className="h-7 sm:h-8 lg:h-9 w-auto object-contain transition-all duration-300"
                onError={() => {
                  setHasLogoError(true);
                }}
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="flex flex-col items-start justify-center py-1 select-none pr-4">
                <span className="text-xl font-serif tracking-[0.08em] font-medium text-gdr-dark leading-none">
                  Gouvêa dos Reis
                </span>
                <span className="text-[10px] font-sans tracking-[0.4em] font-bold text-gdr-beige uppercase mt-1 leading-none pl-[2px]">
                  Advogados
                </span>
              </div>
            )}
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-7">
            {navItems.map((item) => {
              const isItemActive = (activeSection === item.id && HOME_PATHS.has(location.pathname)) || (item.id === "equipe" && location.pathname.startsWith("/profissionais")) || (item.id === "sobre" && OFFICE_PATHS.has(location.pathname)) || (item.id === "atuacao" && location.pathname.startsWith("/areas-de-atuacao/")) || (item.id === "materiais" && (location.pathname.startsWith("/materiais") || location.pathname.startsWith("/blog") || location.pathname.startsWith("/artigo")));
              return (
                <button
                  key={item.id}
                  id={`nav-link-${item.id}`}
                  onClick={() => handleLinkClick(item.id)}
                  className={`text-xs uppercase tracking-widest font-medium transition-all duration-300 relative py-2 ${
                    onDarkHero
                      ? isItemActive
                        ? "text-white"
                        : "text-white/75 hover:text-white"
                      : isItemActive
                        ? "text-gdr-dark"
                        : "text-gdr-dark/60 hover:text-gdr-dark"
                  }`}
                >
                  {item.label}
                  <span
                    className={`absolute bottom-0 left-0 h-[1.5px] bg-gdr-beige transition-all duration-350 ${
                      isItemActive ? "w-full" : "w-0 hover:w-full"
                    }`}
                  />
                </button>
              );
            })}
          </nav>

          {/* CTA & Mobile Toggle */}
          <div className="flex items-center space-x-4">
            <button
              id="cta-agendar"
              onClick={() => handleLinkClick("contato-whatsapp")}
              className={`hidden sm:inline-flex items-center space-x-2 font-sans text-xs uppercase tracking-widest px-5 py-3 transition-all duration-300 border group ${
                onDarkHero
                  ? "bg-transparent border-white/60 text-white hover:bg-white hover:text-gdr-dark hover:border-white"
                  : "bg-gdr-dark border-gdr-dark text-white hover:bg-gdr-beige hover:text-gdr-dark"
              }`}
            >
              <span>Contato</span>
              <ChevronRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" />
            </button>

            {/* Mobile Menu Button */}
            <button
              id="mobile-menu-toggle"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className={`lg:hidden p-2 hover:text-gdr-beige transition-colors focus:outline-none ${onDarkHero ? "text-white" : "text-gdr-dark"}`}
              aria-label="Alternar Menu"
            >
              {isMobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Menu */}
      <div
        id="mobile-drawer"
        className={`fixed inset-0 bg-white z-40 lg:hidden transition-transform duration-500 ease-in-out transform ${
          isMobileMenuOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex flex-col h-full pt-28 pb-10 px-8 justify-between">
          <nav className="flex flex-col space-y-6">
            {navItems.map((item, index) => (
              <button
                key={item.id}
                id={`mobile-nav-link-${item.id}`}
                onClick={() => handleLinkClick(item.id)}
                className="text-left py-2 border-b border-gdr-border text-base uppercase tracking-widest font-medium text-gdr-dark block"
                style={{
                  animationDelay: `${index * 50}ms`,
                  animationFillMode: "both",
                }}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex flex-col space-y-4">
            <button
              id="mobile-cta-agendar"
              onClick={() => handleLinkClick("contato-whatsapp")}
              className="w-full text-center bg-gdr-dark hover:bg-gdr-beige text-white hover:text-gdr-dark font-sans text-xs uppercase tracking-widest py-4 transition-all duration-300 block"
            >
              Contato
            </button>
            <div className="text-center text-[10px] text-gdr-dark/45 font-sans tracking-widest">
              GOUVÊA DOS REIS ADVOGADOS — HÁ MAIS DE 57 ANOS
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
