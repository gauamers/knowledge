export {};

declare global {
  interface Window {
    __LEXORA_BOOT_COMPLETED?: boolean;
    __LEXORA_BOOT_FAILED?: boolean;
    __LEXORA_BOOT_MANAGED?: boolean;
    __LEXORA_BOOT_TIMED_OUT?: boolean;
    __LEXORA_BOOT_STARTED_AT?: number;
    __LEXORA_BOOT_SCREEN_SHOWN_AT?: number;
    __LEXORA_BOOT_ABORT?: () => void;
    SouthstarLanguage?: {
      ready: Promise<unknown>;
      getLanguage: () => 'pt-BR' | 'es-AR' | 'en-CA';
      setProduct: (product: 'hub' | 'moneta' | 'lexora') => void;
    };
  }
}
