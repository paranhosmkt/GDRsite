import React, { useEffect } from "react";
import Team from "../components/Team";

// Página com todos os profissionais; cada cartão leva à página individual.
export default function ProfessionalsPage() {
  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = "Profissionais | Gouvêa dos Reis Advogados";
  }, []);

  return (
    <main className="pt-28 lg:pt-36">
      <Team />
    </main>
  );
}
