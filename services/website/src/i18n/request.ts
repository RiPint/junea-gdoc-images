import { getRequestConfig } from 'next-intl/server';
import { routing } from './routing';

export default getRequestConfig(async ({ requestLocale }) => {
  // This typically corresponds to the `[locale]` segment
  let locale = await requestLocale;

  // Validate that the incoming locale parameter is valid
  if (!locale || !routing.locales.includes(locale as any)) {
    locale = routing.defaultLocale;
  }

  // Load messages for the current locale
  const messages = (await import(`../../messages/${locale}.json`)).default;

  // Load default locale messages as fallback
  const defaultMessages = locale !== routing.defaultLocale
    ? (await import(`../../messages/${routing.defaultLocale}.json`)).default
    : undefined;

  return {
    locale,
    messages,
    // Fallback to default locale messages when a key is missing
    onError(error) {
      // Only log in development
      if (process.env.NODE_ENV === 'development') {
        console.warn('Translation error:', error.message);
      }
    },
    getMessageFallback({ namespace, key }) {
      // Try to get from default locale messages
      if (defaultMessages) {
        const fallbackKey = namespace ? `${namespace}.${key}` : key;
        const keys = fallbackKey.split('.');
        let value: any = defaultMessages;
        for (const k of keys) {
          value = value?.[k];
        }
        if (typeof value === 'string') {
          return value;
        }
      }
      // Last resort: return the key itself
      return `[${namespace ? `${namespace}.` : ''}${key}]`;
    },
  };
});

