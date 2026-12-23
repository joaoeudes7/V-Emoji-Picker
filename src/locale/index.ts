import langDefault from './lang/enUK';

export interface LocaleMessages {
  search: string;
  categories: Record<string, string>;
  [key: string]: any;
}

const mergeLocale = (base: LocaleMessages, translations: Partial<LocaleMessages> = {}): LocaleMessages => ({
  ...base,
  ...translations,
  categories: {
    ...base.categories,
    ...(translations.categories || {})
  }
});

let lang: LocaleMessages = langDefault;

export const i18n = (translations: Partial<LocaleMessages> = {}) => {
  lang = mergeLocale(langDefault, translations);
};

export const resetLocale = () => {
  lang = langDefault;
};

export type Translator = (term: string) => string;

const lookup = (messages: LocaleMessages, term: string): string => {
  const properties = term.split('.');
  let text: any = messages;

  for (const property of properties) {
    if (
      text == null ||
      property === '__proto__' ||
      property === 'constructor' ||
      property === 'prototype' ||
      !Object.prototype.hasOwnProperty.call(text, property)
    ) {
      return term;
    }
    text = text[property];
  }

  return typeof text === 'string' ? text : term;
};

export const t = (term: string): string => lookup(lang, term);

// Instance-scoped translator: never mutates the global locale used by `t`.
export const createTranslator = (
  translations?: Partial<LocaleMessages> | null
): Translator => {
  if (!translations || !Object.keys(translations).length) return t;
  return (term: string): string => lookup(mergeLocale(lang, translations), term);
};

export default { i18n, resetLocale, t, createTranslator };
