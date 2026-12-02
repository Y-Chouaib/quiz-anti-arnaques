import {
  ChatCircleDots,
  DeviceMobile,
  EnvelopeSimple,
  Globe,
  MagnifyingGlass,
  Phone,
  UsersThree,
} from "@phosphor-icons/react/dist/ssr";
import type { Icon } from "@phosphor-icons/react";
import type { Fiche } from "@/lib/types";

const CANAUX: Record<Fiche["canal"], { label: string; Icone: Icon }> = {
  sms: { label: "SMS", Icone: DeviceMobile },
  email: { label: "E-mail", Icone: EnvelopeSimple },
  telephone: { label: "Téléphone", Icone: Phone },
  whatsapp: { label: "WhatsApp", Icone: ChatCircleDots },
  reseaux_sociaux: { label: "Réseaux sociaux", Icone: UsersThree },
  site_web: { label: "Site internet", Icone: Globe },
  autre: { label: "Divers", Icone: MagnifyingGlass },
};

/** Étiquette du canal de l'arnaque : icône décorative + texte (jamais l'icône seule). */
export function EtiquetteCanal({ canal }: { canal: Fiche["canal"] }) {
  const { label, Icone } = CANAUX[canal];
  return (
    <span className="etiquette">
      <Icone size={18} weight="bold" aria-hidden="true" />
      {label}
    </span>
  );
}

export function dateLongue(iso: string | null) {
  if (!iso) return "";
  const d = new Date(iso.replace(" ", "T"));
  return isNaN(+d) ? "" : d.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
}
