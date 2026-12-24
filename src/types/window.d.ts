export {};

declare global {
  interface Window {
    __LEXORA_BOOT_COMPLETED?: boolean;
    __LEXORA_BOOT_FAILED?: boolean;
    __LEXORA_BOOT_MANAGED?: boolean;
    __LEXORA_BOOT_TIMED_OUT?: boolean;
    __LEXORA_BOOT_ABORT?: () => void;
  }
}
