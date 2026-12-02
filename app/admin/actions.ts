"use server";

import { revalidatePath } from "next/cache";
import { executerPipeline, type RapportRun } from "@/lib/pipeline";
import { estDemoEnLigne, getStore } from "@/lib/store";
import type { Statut } from "@/lib/types";

export async function changerStatut(id: string, statut: Statut) {
  await getStore().changerStatut(id, statut);
  revalidatePath("/admin");
  revalidatePath("/");
}

export async function lancerGeneration(): Promise<RapportRun | { erreur: string }> {
  if (!process.env.ANTHROPIC_API_KEY) {
    return {
      erreur: estDemoEnLigne()
        ? "La génération par l’IA est désactivée sur cette version de test en ligne (aucune clé API n’y est stockée). Pour la voir fonctionner, lancez le projet en local : voir le README."
        : "ANTHROPIC_API_KEY manquante dans .env.local",
    };
  }
  try {
    const rapport = await executerPipeline();
    revalidatePath("/admin");
    return rapport;
  } catch (e) {
    return { erreur: e instanceof Error ? e.message : String(e) };
  }
}
