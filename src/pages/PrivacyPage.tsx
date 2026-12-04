import React, { useEffect } from "react";
import { openCookiePreferences } from "../lib/consent";

/*
 * Política de Privacidade e Proteção de Dados — Gouvêa dos Reis Advogados.
 * Ao mudar o que o site coleta ou os serviços usados, atualize este texto e a data abaixo.
 */
const LAST_UPDATED = "4 de dezembro de 2026";

const CONTROLLER = {
  name: "Gouvêa dos Reis Advogados",
  address: "Avenida Rio Branco, 691, 3º andar, Centro Executivo Atlantis, Centro, Florianópolis/SC, CEP 88015-203",
  phone: "(48) 3222-9696",
  phoneHref: "tel:+554832229696",
  email: "secretaria@gdr.adv.br",
};

const DPO = {
  name: "Dra. Jill Becker",
  email: "jill@gdr.adv.br",
};

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-32 space-y-4">
      <h2 className="text-xl sm:text-2xl font-serif font-bold text-gdr-dark border-b border-gdr-dark/10 pb-2">{title}</h2>
      {children}
    </section>
  );
}

const p = "text-[15px] sm:text-base text-gdr-dark/80 leading-relaxed";
const li = "text-[15px] sm:text-base text-gdr-dark/80 leading-relaxed";
const th = "text-left align-top font-semibold text-gdr-dark p-3 border-b border-gdr-dark/15 bg-gdr-gray";
const td = "align-top p-3 border-b border-gdr-dark/10 text-gdr-dark/80";

const SECTIONS = [
  ["controlador", "1. Quem é o responsável pelos seus dados"],
  ["encarregado", "2. Encarregado pelo tratamento de dados (DPO)"],
  ["dados", "3. Quais dados tratamos"],
  ["finalidades", "4. Para que usamos os dados e com qual base legal"],
  ["cookies", "5. Cookies e tecnologias semelhantes"],
  ["compartilhamento", "6. Com quem os dados podem ser compartilhados"],
  ["transferencia", "7. Transferência internacional"],
  ["retencao", "8. Por quanto tempo guardamos os dados"],
  ["seguranca", "9. Segurança e sigilo profissional"],
  ["direitos", "10. Seus direitos e como exercê-los"],
  ["golpes", "11. Proteção contra golpes"],
  ["menores", "12. Crianças e adolescentes"],
  ["alteracoes", "13. Alterações desta política"],
];

export default function PrivacyPage() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <main className="pt-32 sm:pt-40 pb-24 bg-white text-gdr-dark font-sans">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="text-xs uppercase tracking-[0.2em] font-semibold text-gdr-dark/60">LGPD — Lei nº 13.709/2018</p>
        <h1 className="mt-3 text-3xl sm:text-4xl font-serif font-bold leading-tight">
          Política de Privacidade e Proteção de Dados
        </h1>
        <p className="mt-3 text-sm text-gdr-dark/60">Última atualização: {LAST_UPDATED}</p>

        <div className="mt-8 space-y-4">
          <p className={p}>
            Esta política explica como o {CONTROLLER.name} trata os dados pessoais de quem visita o site{" "}
            <strong>www.gdr.adv.br</strong> e de quem entra em contato com o escritório pelos canais indicados nele,
            conforme a Lei Geral de Proteção de Dados Pessoais (Lei nº 13.709/2018 — LGPD) e o Marco Civil da
            Internet (Lei nº 12.965/2014).
          </p>
          <p className={p}>
            A relação com clientes, depois da contratação, também é regida pelo contrato de prestação de serviços e
            pelas regras de sigilo profissional da advocacia.
          </p>
        </div>

        <nav aria-label="Sumário" className="mt-10 border border-gdr-dark/10 bg-gdr-gray p-5">
          <p className="text-xs uppercase tracking-widest font-semibold text-gdr-dark/60 mb-3">Nesta página</p>
          <ol className="space-y-1.5">
            {SECTIONS.map(([id, title]) => (
              <li key={id}>
                <a href={`#${id}`} className="text-sm text-gdr-dark/80 hover:text-gdr-dark underline-offset-4 hover:underline">
                  {title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="mt-12 space-y-12">
          <Section id="controlador" title="1. Quem é o responsável pelos seus dados">
            <p className={p}>
              O controlador dos dados pessoais tratados por meio deste site é o <strong>{CONTROLLER.name}</strong>,
              com sede na {CONTROLLER.address}.
            </p>
            <p className={p}>
              Telefone: <a className="underline underline-offset-2" href={CONTROLLER.phoneHref}>{CONTROLLER.phone}</a>
              {" "}— E-mail:{" "}
              <a className="underline underline-offset-2" href={`mailto:${CONTROLLER.email}`}>{CONTROLLER.email}</a>
            </p>
          </Section>

          <Section id="encarregado" title="2. Encarregado pelo tratamento de dados (DPO)">
            <p className={p}>
              O encarregado é o canal de comunicação entre o escritório, os titulares de dados e a Autoridade Nacional
              de Proteção de Dados (ANPD). Para dúvidas, solicitações ou reclamações sobre seus dados pessoais, fale com:
            </p>
            <p className={p}>
              <strong>{DPO.name}</strong> —{" "}
              <a className="underline underline-offset-2" href={`mailto:${DPO.email}`}>{DPO.email}</a>
            </p>
          </Section>

          <Section id="dados" title="3. Quais dados tratamos">
            <h3 className="text-base font-semibold">3.1. Dados que você nos envia</h3>
            <p className={p}>
              O site não tem formulários de cadastro e não pede dados pessoais para ser navegado. Quando você nos procura
              por WhatsApp, telefone ou e-mail, tratamos os dados que decidir informar — normalmente nome, telefone,
              e-mail, empresa e a descrição do assunto.
            </p>
            <p className={p}>
              Recomendamos não enviar documentos ou informações sensíveis antes de conversar com um advogado do
              escritório. Quando necessário, podemos firmar um acordo de confidencialidade (NDA) antes do envio de
              documentos estratégicos.
            </p>

            <h3 className="text-base font-semibold pt-2">3.2. Dados técnicos de navegação</h3>
            <p className={p}>
              Ao acessar o site, a infraestrutura de hospedagem registra automaticamente informações técnicas da
              conexão, como endereço IP, data e hora do acesso, página visitada, navegador e sistema operacional. Esses
              registros servem para entregar as páginas, manter o site seguro e prevenir abusos.
            </p>

            <h3 className="text-base font-semibold pt-2">3.3. Estatísticas de audiência sem cookies</h3>
            <p className={p}>
              Usamos o Vercel Web Analytics e o Vercel Speed Insights para medir, de forma agregada, quantas pessoas
              visitam o site, quais páginas são vistas, de onde vêm os acessos e a velocidade de carregamento. Essas
              ferramentas não usam cookies e não guardam informações que permitam identificar você.
            </p>

            <h3 className="text-base font-semibold pt-2">3.4. Estatísticas com cookies (somente com sua autorização)</h3>
            <p className={p}>
              Se você autorizar no aviso de cookies, poderemos usar o Google Analytics para entender melhor como o site é
              usado — por exemplo, páginas visitadas, tempo de navegação e cliques nos botões de contato. Sem a sua
              autorização, essa ferramenta não é carregada.
            </p>
            <p className={p}>
              Com essa mesma autorização, os dados do Google Analytics também podem ser usados para medir os resultados
              dos anúncios do escritório no Google Ads — por exemplo, quantos contatos vieram de uma campanha. Não usamos
              esses dados para personalizar anúncios.
            </p>
          </Section>

          <Section id="finalidades" title="4. Para que usamos os dados e com qual base legal">
            <div className="overflow-x-auto border border-gdr-dark/10">
              <table className="w-full text-sm sm:text-[15px] border-collapse">
                <thead>
                  <tr>
                    <th className={th}>Finalidade</th>
                    <th className={th}>Base legal (LGPD)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className={td}>Responder ao seu contato, entender a sua demanda e agendar reuniões</td>
                    <td className={td}>Procedimentos preliminares a um contrato, a seu pedido (art. 7º, V) e legítimo interesse (art. 7º, IX)</td>
                  </tr>
                  <tr>
                    <td className={td}>Prestar os serviços jurídicos contratados e defender direitos em processos</td>
                    <td className={td}>Execução de contrato (art. 7º, V), cumprimento de obrigação legal (art. 7º, II) e exercício regular de direitos (art. 7º, VI)</td>
                  </tr>
                  <tr>
                    <td className={td}>Manter o site funcionando e seguro (registros técnicos)</td>
                    <td className={td}>Legítimo interesse (art. 7º, IX) e cumprimento de obrigação legal (art. 7º, II)</td>
                  </tr>
                  <tr>
                    <td className={td}>Medir a audiência do site de forma agregada, sem cookies</td>
                    <td className={td}>Legítimo interesse (art. 7º, IX)</td>
                  </tr>
                  <tr>
                    <td className={td}>Estatísticas com cookies e medição de resultados de anúncios (Google Analytics e Google Ads)</td>
                    <td className={td}>Consentimento (art. 7º, I), que pode ser revogado a qualquer momento</td>
                  </tr>
                  <tr>
                    <td className={td}>Atender a determinações de autoridades e obrigações legais</td>
                    <td className={td}>Cumprimento de obrigação legal ou regulatória (art. 7º, II)</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </Section>

          <Section id="cookies" title="5. Cookies e tecnologias semelhantes">
            <p className={p}>
              Cookies e o armazenamento local do navegador são pequenos registros guardados no seu dispositivo. Usamos:
            </p>
            <div className="overflow-x-auto border border-gdr-dark/10">
              <table className="w-full text-sm sm:text-[15px] border-collapse">
                <thead>
                  <tr>
                    <th className={th}>Tipo</th>
                    <th className={th}>Para que serve</th>
                    <th className={th}>Duração</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className={td}><strong>Essencial</strong><br /><span className="font-mono text-xs">gdr_cookie_consent</span></td>
                    <td className={td}>Guarda a sua escolha sobre cookies</td>
                    <td className={td}>Até você alterar a escolha ou limpar os dados do navegador</td>
                  </tr>
                  <tr>
                    <td className={td}><strong>Essencial</strong><br /><span className="font-mono text-xs">gdr_fraud_alert_dismissed</span></td>
                    <td className={td}>Evita que o alerta contra golpes reapareça durante a mesma visita</td>
                    <td className={td}>Até fechar o navegador</td>
                  </tr>
                  <tr>
                    <td className={td}><strong>Estatística (opcional)</strong><br /><span className="font-mono text-xs">_ga, _ga_*</span></td>
                    <td className={td}>Google Analytics: diferencia visitantes e sessões de forma pseudonimizada</td>
                    <td className={td}>Até 2 anos, somente com a sua autorização</td>
                  </tr>
                  <tr>
                    <td className={td}><strong>Conteúdo incorporado</strong><br />Vídeos do YouTube</td>
                    <td className={td}>
                      Os vídeos usam o modo de privacidade reforçada do YouTube. Ao reproduzir um vídeo, o Google pode
                      guardar dados no seu navegador conforme a política de privacidade dele.
                    </td>
                    <td className={td}>Definida pelo Google</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className={p}>
              Você pode aceitar, recusar ou mudar sua escolha sobre os cookies opcionais quando quiser. Também é possível
              apagar ou bloquear cookies nas configurações do seu navegador.
            </p>
            <button
              type="button"
              onClick={openCookiePreferences}
              className="min-h-[44px] px-5 bg-gdr-dark text-white text-xs font-semibold uppercase tracking-wider hover:bg-gdr-beige hover:text-gdr-dark transition-colors cursor-pointer"
            >
              Preferências de cookies
            </button>
          </Section>

          <Section id="compartilhamento" title="6. Com quem os dados podem ser compartilhados">
            <p className={p}>Não vendemos dados pessoais. Os dados podem ser tratados por:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li className={li}>
                <strong>Vercel</strong>, que hospeda o site e fornece os registros técnicos e as estatísticas sem cookies;
              </li>
              <li className={li}>
                <strong>Google</strong>, que fornece as fontes tipográficas do site (recebendo dados técnicos da conexão,
                como o endereço IP), os vídeos do YouTube e, somente com a sua autorização, o Google Analytics e a medição
                de resultados de anúncios no Google Ads;
              </li>
              <li className={li}>
                <strong>serviços de hospedagem de imagens</strong> (Cloudinary, Sanity, ImgBB e Unsplash), que recebem
                dados técnicos da conexão ao exibir imagens do site;
              </li>
              <li className={li}>
                <strong>Meta (WhatsApp)</strong>, quando você clica em um botão de WhatsApp: a conversa acontece no
                aplicativo, sob a política de privacidade do WhatsApp;
              </li>
              <li className={li}>
                <strong>Microsoft</strong>, quando você baixa materiais hospedados no SharePoint/OneDrive do escritório;
              </li>
              <li className={li}>
                <strong>autoridades públicas</strong>, quando houver obrigação legal, regulatória ou ordem judicial.
              </li>
            </ul>
          </Section>

          <Section id="transferencia" title="7. Transferência internacional">
            <p className={p}>
              Alguns dos fornecedores acima mantêm servidores fora do Brasil, principalmente nos Estados Unidos. Nesses
              casos, a transferência internacional de dados observa o disposto nos artigos 33 a 36 da LGPD.
            </p>
          </Section>

          <Section id="retencao" title="8. Por quanto tempo guardamos os dados">
            <ul className="list-disc pl-6 space-y-2">
              <li className={li}>
                <strong>Contatos que não resultam em contratação:</strong> pelo tempo necessário para responder e
                acompanhar a sua demanda. Depois, os dados são eliminados ou anonimizados, salvo quando precisarmos
                mantê-los para cumprir obrigação legal ou exercer direitos.
              </li>
              <li className={li}>
                <strong>Dados de clientes:</strong> durante a prestação dos serviços e pelos prazos legais e
                prescricionais aplicáveis.
              </li>
              <li className={li}>
                <strong>Registros técnicos:</strong> pelo período necessário ao funcionamento e à segurança do site e ao
                cumprimento das obrigações legais.
              </li>
              <li className={li}>
                <strong>Cookies:</strong> pelos prazos indicados na seção 5.
              </li>
            </ul>
          </Section>

          <Section id="seguranca" title="9. Segurança e sigilo profissional">
            <p className={p}>
              Adotamos medidas técnicas e administrativas para proteger os dados pessoais contra acessos não
              autorizados, perda, alteração ou divulgação indevida, como conexão criptografada (HTTPS) e acesso restrito
              às informações por pessoas autorizadas.
            </p>
            <p className={p}>
              Além da LGPD, as informações confiadas ao escritório são protegidas pelo sigilo profissional do advogado,
              previsto na Lei nº 8.906/1994 (Estatuto da Advocacia e da OAB) e no Código de Ética e Disciplina da OAB.
            </p>
            <p className={p}>
              Nenhum sistema é totalmente imune a incidentes. Se ocorrer um incidente de segurança que possa causar risco
              ou dano relevante aos titulares, faremos as comunicações previstas no artigo 48 da LGPD.
            </p>
          </Section>

          <Section id="direitos" title="10. Seus direitos e como exercê-los">
            <p className={p}>Nos termos do artigo 18 da LGPD, você pode pedir, a qualquer momento:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li className={li}>a confirmação de que tratamos seus dados e o acesso a eles;</li>
              <li className={li}>a correção de dados incompletos, inexatos ou desatualizados;</li>
              <li className={li}>a anonimização, o bloqueio ou a eliminação de dados desnecessários, excessivos ou tratados em desconformidade com a lei;</li>
              <li className={li}>a portabilidade dos dados a outro fornecedor de serviço, nos termos da regulamentação da ANPD;</li>
              <li className={li}>a eliminação dos dados tratados com o seu consentimento, ressalvadas as hipóteses de guarda previstas em lei;</li>
              <li className={li}>informações sobre as entidades com as quais compartilhamos dados;</li>
              <li className={li}>informações sobre a possibilidade de não consentir e as consequências da recusa;</li>
              <li className={li}>a revogação do consentimento;</li>
              <li className={li}>a oposição a tratamento realizado com base em outra hipótese legal, em caso de descumprimento da LGPD.</li>
            </ul>
            <p className={p}>
              Para exercer seus direitos, escreva para{" "}
              <a className="underline underline-offset-2" href={`mailto:${DPO.email}`}>{DPO.email}</a>. Poderemos pedir
              informações para confirmar a sua identidade antes de atender ao pedido. Responderemos nos prazos previstos
              na LGPD.
            </p>
            <p className={p}>
              Você também pode apresentar reclamação à Autoridade Nacional de Proteção de Dados (ANPD), pelo site{" "}
              <a className="underline underline-offset-2" href="https://www.gov.br/anpd" target="_blank" rel="noopener noreferrer">
                www.gov.br/anpd
              </a>
              .
            </p>
          </Section>

          <Section id="golpes" title="11. Proteção contra golpes">
            <p className={p}>
              Golpistas têm se passado por advogados, assistentes e secretárias, inclusive usando fotos e a logomarca de
              escritórios no WhatsApp. Desconfie de mensagens que ofereçam a liberação de valores de processos mediante o
              depósito de honorários. Em caso de dúvida, confirme pelos telefones oficiais (48) 3222-9696 ou
              (48) 9 9981-6669 antes de fazer qualquer pagamento ou enviar dados.
            </p>
          </Section>

          <Section id="menores" title="12. Crianças e adolescentes">
            <p className={p}>
              Este site não é direcionado a menores de 18 anos. Dados de crianças e adolescentes só são tratados quando
              necessários à prestação de serviços jurídicos, no seu melhor interesse e com as salvaguardas previstas no
              artigo 14 da LGPD.
            </p>
          </Section>

          <Section id="alteracoes" title="13. Alterações desta política">
            <p className={p}>
              Esta política pode ser atualizada para refletir mudanças no site, nos serviços utilizados ou na legislação.
              A data da última atualização aparece no início da página.
            </p>
          </Section>
        </div>
      </div>
    </main>
  );
}
