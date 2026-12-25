type PopoverMenu = HTMLElement & {
  showPopover?: () => void;
  hidePopover?: () => void;
};

const closeTimers = new WeakMap<HTMLElement, number>();

function getParts(wrapper: HTMLElement): {
  trigger: HTMLButtonElement | null;
  menu: PopoverMenu | null;
} {
  return {
    trigger: wrapper.querySelector<HTMLButtonElement>('.custom-select__trigger'),
    menu: wrapper.querySelector<PopoverMenu>('.custom-select__menu'),
  };
}

function prefersReducedMotion(): boolean {
  return typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function positionMenu(trigger: HTMLButtonElement, menu: HTMLElement): void {
  const rect = trigger.getBoundingClientRect();
  const viewportWidth = window.innerWidth || document.documentElement.clientWidth;
  const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
  const margin = 12;
  const idealHeight = Math.min(340, viewportHeight * 0.44);
  const below = Math.max(0, viewportHeight - rect.bottom - margin);
  const above = Math.max(0, rect.top - margin);
  const openAbove = below < Math.min(180, idealHeight) && above > below;
  const available = openAbove ? above : below;
  const width = Math.min(rect.width, Math.max(0, viewportWidth - margin * 2));
  const left = Math.max(margin, Math.min(rect.left, viewportWidth - width - margin));
  const maxHeight = Math.max(90, Math.min(idealHeight, available || idealHeight));

  menu.style.left = left + 'px';
  menu.style.width = width + 'px';
  menu.style.maxHeight = maxHeight + 'px';
  menu.style.top = openAbove ? 'auto' : (rect.bottom + 6) + 'px';
  menu.style.bottom = openAbove ? (viewportHeight - rect.top + 6) + 'px' : 'auto';
}

export function openCustomSelect(wrapper: HTMLElement): void {
  const { trigger, menu } = getParts(wrapper);
  if (!trigger || !menu) return;

  const pending = closeTimers.get(wrapper);
  if (pending !== undefined) window.clearTimeout(pending);
  closeTimers.delete(wrapper);

  positionMenu(trigger, menu);
  menu.removeAttribute('hidden');

  if (typeof menu.showPopover === 'function') {
    try {
      menu.showPopover();
      menu.dataset.popoverMode = 'native';
    } catch {
      menu.hidden = false;
      menu.dataset.popoverMode = 'fallback';
    }
  } else {
    menu.hidden = false;
    menu.dataset.popoverMode = 'fallback';
  }

  wrapper.classList.remove('is-closing');
  wrapper.classList.add('is-open');
  menu.classList.remove('is-closing');
  menu.classList.add('is-open');
  trigger.setAttribute('aria-expanded', 'true');
}

export function closeCustomSelect(wrapper: HTMLElement, restoreFocus = false): void {
  const { trigger, menu } = getParts(wrapper);
  if (!trigger || !menu || (!wrapper.classList.contains('is-open') && menu.hidden)) return;

  wrapper.classList.remove('is-open');
  wrapper.classList.add('is-closing');
  menu.classList.remove('is-open');
  menu.classList.add('is-closing');
  trigger.setAttribute('aria-expanded', 'false');

  if (restoreFocus) trigger.focus();

  const duration = prefersReducedMotion() ? 0 : 160;
  const timer = window.setTimeout(() => {
    if (wrapper.classList.contains('is-open')) return;

    if (menu.dataset.popoverMode === 'native' && typeof menu.hidePopover === 'function') {
      try {
        menu.hidePopover();
      } catch {
        menu.hidden = true;
      }
    } else {
      menu.hidden = true;
    }

    menu.classList.remove('is-closing');
    wrapper.classList.remove('is-closing');
    delete menu.dataset.popoverMode;
    closeTimers.delete(wrapper);
  }, duration);

  closeTimers.set(wrapper, timer);

  if (menu.dataset.popoverMode === 'native' && typeof menu.hidePopover === 'function') {
    try {
      menu.hidePopover();
    } catch {
      // The fallback timer below will hide the menu if the Popover API is unavailable.
    }
  }
}

export function closeOpenCustomSelects(root: HTMLElement, except?: Node): void {
  root.querySelectorAll<HTMLElement>('.custom-select.is-open').forEach((wrapper) => {
    if (except && wrapper.contains(except)) return;
    closeCustomSelect(wrapper);
  });
}
