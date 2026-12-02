import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible, Poppins } from "next/font/google";
import Link from "next/link";
import { Flask, ShieldCheck } from "@phosphor-icons/react/dist/ssr";
import { estDemoEnLigne } from "@/lib/store";
import { TailleTexte } from "./components/TailleTexte";
import "./globals.css";

// next/font : polices auto-hébergées, pas de requête vers Google au chargement, pas de texte invisible.
const atkinson = Atkinson_Hyperlegible({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-atkinson", display: "swap" });
const poppins = Poppins({ subsets: ["latin"], weight: ["600", "700", "800"], variable: "--font-poppins", display: "swap" });

export const metadata: Metadata = {
  title: "Quiz anti-arnaques",
  description: "Chaque jour, une arnaque réelle expliquée simplement et un quiz de 3 questions.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#1d4f91" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${atkinson.variable} ${poppins.variable}`}>
      <body>
        <a href="#contenu" className="lien-evitement">Aller au contenu</a>
        {estDemoEnLigne() && (
          <div className="bandeau-demo" role="note">
            <div className="conteneur">
              <Flask size={20} weight="bold" aria-hidden="true" />
              <span>
                <strong>Version de test</strong>, hébergée uniquement pour une démonstration. Vos actions (publier, rejeter) ne
                sont visibles que par vous et ne modifient pas les données.
              </span>
            </div>
          </div>
        )}
        <header className="entete">
          <div className="conteneur">
            <Link href="/" className="marque" aria-label="Quiz anti-arnaques, accueil">
              <ShieldCheck size={36} weight="fill" aria-hidden="true" />
              <span>Quiz anti-arnaques</span>
              <span className="badge-proto">Prototype</span>
            </Link>
            <TailleTexte />
          </div>
        </header>
        <main id="contenu" tabIndex={-1}>{children}</main>
        <footer className="pied">
          <div className="conteneur">
            <p>
              Prototype personnel réalisé par Youssef Chouaib pour illustrer une idée de fonctionnalité. Ce n’est pas un
              service officiel et il n’a aucun lien avec CLIC&amp;MOI. Les fiches sont rédigées par une IA à partir des
              publications de cybermalveillance.gouv.fr (source citée sur chaque fiche), puis relues avant publication.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
