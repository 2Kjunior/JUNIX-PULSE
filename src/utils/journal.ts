/** Le journal de l'appli : écrit dans la console en développement seulement, jamais dans l'APK. */
export const journal = {
  info(...args: unknown[]): void {
    if (__DEV__) {
      console.log(...args);
    }
  },
  avertir(...args: unknown[]): void {
    if (__DEV__) {
      console.warn(...args);
    }
  },
  erreur(...args: unknown[]): void {
    if (__DEV__) {
      console.error(...args);
    }
    // Plus tard, peut-être : envoyer à un service de suivi des erreurs (Sentry…)
  },
};
