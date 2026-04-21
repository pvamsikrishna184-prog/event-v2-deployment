// src/i18n/index.js

import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import enTranslation from './locales/en/translation.json';
import teTranslation from './locales/te/translation.json';

i18n
  // Detect browser language or saved preference
  .use(LanguageDetector)
  // Bind i18next to react
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: enTranslation },
      te: { translation: teTranslation },
    },
    fallbackLng: 'en',                    // English if translation missing
    supportedLngs: ['en', 'te'],          // only these two for now
    nonExplicitSupportedLngs: true,

    // We use only one namespace for simplicity
    ns: ['translation'],
    defaultNS: 'translation',

    // Important for React
    interpolation: {
      escapeValue: false,                 // React already escapes XSS
    },

    react: {
      useSuspense: false,                 // avoids needing <Suspense> everywhere
    },

    // Show debug messages only in development
    debug: import.meta.env.DEV,
  });

// Optional: you can log current language for testing
// console.log("Current language:", i18n.language);

export default i18n;
