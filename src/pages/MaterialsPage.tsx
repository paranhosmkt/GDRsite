import React, { useEffect } from "react";
import Blog from "../components/Blog";
import PageHero from "../components/PageHero";
import { MATERIALS_IMAGE, MATERIALS_TITLE } from "../lib/materials";

interface MaterialsPageProps {
  targetMaterialId?: string;
}

export default function MaterialsPage({ targetMaterialId }: MaterialsPageProps = {}) {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [targetMaterialId]);

  return (
    <main className="bg-white">
      <PageHero title={MATERIALS_TITLE} crumb="Materiais" image={MATERIALS_IMAGE} />
      <Blog targetMaterialId={targetMaterialId} />
    </main>
  );
}
