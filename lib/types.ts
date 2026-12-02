import { z } from "zod";

/** Une question de quiz : 3 choix, une seule bonne réponse. */
export const QuestionSchema = z.object({
  question: z.string().min(5),
  choix: z.array(z.string().min(1)).length(3),
  bonne_reponse: z.number().int().min(0).max(2),
  explication: z.string().min(5),
});
export type Question = z.infer<typeof QuestionSchema>;

export const CANAUX = ["sms", "email", "telephone", "whatsapp", "reseaux_sociaux", "site_web", "autre"] as const;

/** Ce que le LLM doit produire pour un article source. */
export const GenerationSchema = z.object({
  pertinent: z.boolean(),
  raison: z.string(),
  titre: z.string(),
  accroche: z.string(),
  canal: z.enum(CANAUX),
  scenario: z.string(),
  signes: z.array(z.string()),
  reflexes: z.array(z.string()),
  si_victime: z.array(z.string()),
  quiz: z.array(QuestionSchema),
});
export type Generation = z.infer<typeof GenerationSchema>;

/** Une fiche publiée = sous-ensemble validé et non vide de Generation. */
export const ContenuFicheSchema = GenerationSchema.omit({ pertinent: true, raison: true }).extend({
  titre: z.string().min(5),
  scenario: z.string().min(20),
  signes: z.array(z.string()).min(2).max(5),
  reflexes: z.array(z.string()).min(2).max(5),
  si_victime: z.array(z.string()).max(5),
  quiz: z.array(QuestionSchema).length(3),
});

export type Statut = "brouillon" | "publiee" | "rejetee";

export interface Fiche extends z.infer<typeof ContenuFicheSchema> {
  id: string;
  slug: string;
  statut: Statut;
  source_url: string;
  source_titre: string;
  source_date: string | null;
  modele: string;
  created_at: string;
}

/** Article lu dans un flux, avant génération. */
export interface ArticleSource {
  url: string;
  titre: string;
  date: string | null;
  resume: string;
}

/** Article écarté (hors sujet pour le grand public), gardé pour ne pas le repayer. */
export interface SourceIgnoree {
  source_url: string;
  source_titre: string;
  raison: string;
  created_at: string;
}
