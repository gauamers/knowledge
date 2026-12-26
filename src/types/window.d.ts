export {};

declare global {
  interface Window {
    __DICTIONARY_BOOT_COMPLETED?: boolean;
    __DICTIONARY_BOOT_FAILED?: boolean;
    __DICTIONARY_BOOT_MANAGED?: boolean;
    __DICTIONARY_BOOT_TIMED_OUT?: boolean;
    __DICTIONARY_BOOT_STARTED_AT?: number;
    __DICTIONARY_BOOT_SCREEN_SHOWN_AT?: number;
    __DICTIONARY_BOOT_ABORT?: () => void;
    SouthstarLanguage?: {
      ready: Promise<unknown>;
      getLanguage: () => 'pt-BR' | 'es-AR' | 'en-CA';
      setProduct: (product: 'hub' | 'moneta' | 'dictionary') => void;
    };
  }
}
