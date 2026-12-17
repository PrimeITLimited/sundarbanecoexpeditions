import { isSupportedLocale } from "./config";

export async function getDictionary(lang) {
  if (!isSupportedLocale(lang)) {
    return null;
  }

  const dictionaries = {
    en: () => import("@/dictionaries/en.json").then((module) => module.default),
    bn: () => import("@/dictionaries/bn.json").then((module) => module.default),
  };

  return dictionaries[lang]();
}
