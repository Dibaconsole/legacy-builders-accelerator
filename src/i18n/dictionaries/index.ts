import type { Locale } from "../config";
import { en, type Dictionary } from "./en";
import { fr } from "./fr";

const dictionaries: Record<Locale, Dictionary> = { en, fr };

/** Works in Server and Client Components (dictionaries are bundled, not fetched). */
export const getDictionary = (locale: Locale): Dictionary => dictionaries[locale];

export { en, fr };
export type { Dictionary };
