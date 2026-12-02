import { promises as fs } from "fs";
import path from "path";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Fiche, SourceIgnoree, Statut } from "./types";

/**
 * Stockage des fiches. Supabase si les variables d'environnement sont présentes,
 * sinon un fichier JSON local (pratique pour tester sans compte).
 */
export interface Store {
  lister(opts?: { statut?: Statut }): Promise<Fiche[]>;
  parSlug(slug: string): Promise<Fiche | null>;
  sourcesConnues(): Promise<Set<string>>;
  ajouter(fiche: Fiche): Promise<void>;
  ignorer(source: SourceIgnoree): Promise<void>;
  changerStatut(id: string, statut: Statut): Promise<void>;
}

const parDate = (a: Fiche, b: Fiche) => (b.source_date ?? b.created_at).localeCompare(a.source_date ?? a.created_at);

class SupabaseStore implements Store {
  constructor(private db: SupabaseClient) {}

  async lister(opts?: { statut?: Statut }) {
    let q = this.db.from("fiches").select("*").order("source_date", { ascending: false, nullsFirst: false });
    if (opts?.statut) q = q.eq("statut", opts.statut);
    const { data, error } = await q;
    if (error) throw error;
    return data as Fiche[];
  }
  async parSlug(slug: string) {
    const { data, error } = await this.db.from("fiches").select("*").eq("slug", slug).maybeSingle();
    if (error) throw error;
    return data as Fiche | null;
  }
  async sourcesConnues() {
    const [f, i] = await Promise.all([
      this.db.from("fiches").select("source_url"),
      this.db.from("sources_ignorees").select("source_url"),
    ]);
    if (f.error) throw f.error;
    if (i.error) throw i.error;
    return new Set([...f.data, ...i.data].map((r) => r.source_url as string));
  }
  async ajouter(fiche: Fiche) {
    const { error } = await this.db.from("fiches").insert(fiche);
    if (error) throw error;
  }
  async ignorer(source: SourceIgnoree) {
    const { error } = await this.db.from("sources_ignorees").upsert(source, { onConflict: "source_url" });
    if (error) throw error;
  }
  async changerStatut(id: string, statut: Statut) {
    const { error } = await this.db.from("fiches").update({ statut }).eq("id", id);
    if (error) throw error;
  }
}

interface FichierDonnees {
  fiches: Fiche[];
  sources_ignorees: SourceIgnoree[];
}

const FICHIER_SOURCE = path.join(process.cwd(), "data", "fiches.json");

/**
 * Sur Vercel, le disque est en lecture seule : la démo en ligne travaille sur une copie
 * dans /tmp, réinitialisée à chaque redémarrage de l'instance. Parfait pour un test,
 * pas pour la production (utiliser Supabase).
 */
export const estDemoEnLigne = () => Boolean(process.env.VERCEL);

class FileStore implements Store {
  private fichier = estDemoEnLigne() ? "/tmp/quiz-anti-arnaques/fiches.json" : FICHIER_SOURCE;

  private async lire(): Promise<FichierDonnees> {
    for (const f of [this.fichier, FICHIER_SOURCE]) {
      try {
        return JSON.parse(await fs.readFile(f, "utf8"));
      } catch {
        /* fichier absent : on essaie le suivant */
      }
    }
    return { fiches: [], sources_ignorees: [] };
  }
  private async ecrire(d: FichierDonnees) {
    await fs.mkdir(path.dirname(this.fichier), { recursive: true });
    await fs.writeFile(this.fichier, JSON.stringify(d, null, 2) + "\n");
  }

  async lister(opts?: { statut?: Statut }) {
    const { fiches } = await this.lire();
    return fiches.filter((f) => !opts?.statut || f.statut === opts.statut).sort(parDate);
  }
  async parSlug(slug: string) {
    return (await this.lire()).fiches.find((f) => f.slug === slug) ?? null;
  }
  async sourcesConnues() {
    const d = await this.lire();
    return new Set([...d.fiches.map((f) => f.source_url), ...d.sources_ignorees.map((s) => s.source_url)]);
  }
  async ajouter(fiche: Fiche) {
    const d = await this.lire();
    d.fiches.push(fiche);
    await this.ecrire(d);
  }
  async ignorer(source: SourceIgnoree) {
    const d = await this.lire();
    d.sources_ignorees = d.sources_ignorees.filter((s) => s.source_url !== source.source_url).concat(source);
    await this.ecrire(d);
  }
  async changerStatut(id: string, statut: Statut) {
    const d = await this.lire();
    const f = d.fiches.find((x) => x.id === id);
    if (!f) throw new Error(`Fiche ${id} introuvable`);
    f.statut = statut;
    await this.ecrire(d);
  }
}

let instance: Store | null = null;

export function getStore(): Store {
  if (instance) return instance;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  instance = url && key ? new SupabaseStore(createClient(url, key, { auth: { persistSession: false } })) : new FileStore();
  return instance;
}

export const modeStockage = () => (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY ? "Supabase" : "fichier local");
