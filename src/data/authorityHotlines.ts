import { ReportingAuthority } from "../types";

export interface AuthorityContact {
  key: "UWA" | "NEMA" | "NFA";
  name: string;
  shortName: string;
  scope: string;
  tollFree: string;
  tollFreeHref: string;
  secondaryPhones: string[];
  whatsapp?: string;
  email: string;
}

export const UGANDA_AUTHORITY_HOTLINES: Record<
  "UWA" | "NEMA" | "NFA",
  AuthorityContact
> = {
  UWA: {
    key: "UWA",
    name: "Uganda Wildlife Authority (UWA)",
    shortName: "UWA",
    scope: "Sick, injured, or trapped wild animals & birds, wildlife emergencies",
    tollFree: "0800 100 960",
    tollFreeHref: "tel:0800100960",
    secondaryPhones: ["+256 312 355 000", "+256 414 355 000"],
    email: "info@wildlife.go.ug",
  },
  NEMA: {
    key: "NEMA",
    name: "National Environment Management Authority (NEMA)",
    shortName: "NEMA",
    scope: "Water pollution, wetland encroachment, waste dumping, invasive weeds",
    tollFree: "0800 144 444",
    tollFreeHref: "tel:0800144444",
    secondaryPhones: ["+256 414 251 064", "+256 414 251 065"],
    email: "info@nema.go.ug",
  },
  NFA: {
    key: "NFA",
    name: "National Forestry Authority (NFA)",
    shortName: "NFA",
    scope: "Illegal logging, forest reserve encroachment, charcoal kilns, forest fires",
    tollFree: "0800 264 036",
    tollFreeHref: "tel:0800264036",
    secondaryPhones: ["+256 312 264 035"],
    whatsapp: "+256 707 608 920",
    email: "info@nfa.go.ug",
  },
};

export function getRelevantHotlines(
  authority?: ReportingAuthority,
  textContext = ""
): AuthorityContact[] {
  const lower = textContext.toLowerCase();
  const mentionsForest =
    lower.includes("forest") ||
    lower.includes("tree") ||
    lower.includes("charcoal") ||
    lower.includes("nfa") ||
    lower.includes("mabira") ||
    lower.includes("logging");

  if (authority === "UWA") {
    return [UGANDA_AUTHORITY_HOTLINES.UWA];
  }
  if (authority === "NEMA") {
    return mentionsForest
      ? [UGANDA_AUTHORITY_HOTLINES.NEMA, UGANDA_AUTHORITY_HOTLINES.NFA]
      : [UGANDA_AUTHORITY_HOTLINES.NEMA];
  }
  if (authority === "BOTH") {
    return mentionsForest
      ? [
          UGANDA_AUTHORITY_HOTLINES.UWA,
          UGANDA_AUTHORITY_HOTLINES.NEMA,
          UGANDA_AUTHORITY_HOTLINES.NFA,
        ]
      : [UGANDA_AUTHORITY_HOTLINES.UWA, UGANDA_AUTHORITY_HOTLINES.NEMA];
  }
  // LOCAL_EXTENSION or unspecified: still show NEMA & UWA so farmer/community has emergency numbers
  return [UGANDA_AUTHORITY_HOTLINES.NEMA, UGANDA_AUTHORITY_HOTLINES.UWA];
}
