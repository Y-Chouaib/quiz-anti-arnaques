"use server";

import { revalidatePath } from "next/cache";
import { executerPipeline, type RapportRun } from "@/lib/pipeline";
import { getStore } from "@/lib/store";
import type { Statut } from "@/lib/types";

export async function changerStatut(id: string, statut: Statut) {
  await getStore().changerStatut(id, statut);
  revalidatePath("/admin");
  revalidatePath("/");
}

export async function lancerGeneration(): Promise<RapportRun | { erreur: string }> {
  if (!process.env.ANTHROPIC_API_KEY) return { erreur: "ANTHROPIC_API_KEY manquante dans .env.local" };
  try {
    const rapport = await executerPipeline();
    revalidatePath("/admin");
    return rapport;
  } catch (e) {
    return { erreur: e instanceof Error ? e.message : String(e) };
  }
}
