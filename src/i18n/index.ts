import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import enTranslations from './locales/en';

i18n
  .use(initReactI18next)
  .init({
    lng: 'en',
    supportedLngs: ['en'],
    resources: {
      en: {
        translation: enTranslations
      }
    },
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;