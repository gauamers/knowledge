type PopoverMenu = HTMLElement & {
  showPopover?: () => void;
  hidePopover?: () => void;
};

const closeTimers = new WeakMap<HTMLElement, number>();
const positionCleanups = new WeakMap<HTMLElement, () => void>();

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
  const width = Math.min(rect.width, 420, Math.max(0, viewportWidth - margin * 2));
  const left = Math.max(margin, Math.min(rect.left, viewportWidth - width - margin));
  const maxHeight = Math.max(64, Math.min(idealHeight, available || viewportHeight - margin * 2));

  menu.style.left = left + 'px';
  menu.style.width = width + 'px';
  menu.style.maxHeight = maxHeight + 'px';
  menu.style.top = openAbove ? 'auto' : (rect.bottom + 6) + 'px';
  menu.style.bottom = openAbove ? (viewportHeight - rect.top + 6) + 'px' : 'auto';
}

function watchPosition(wrapper: HTMLElement): void {
  if (positionCleanups.has(wrapper)) return;
  const update = () => {
    if (!wrapper.classList.contains('is-open')) return;
    const { trigger, menu } = getParts(wrapper);
    if (trigger && menu) positionMenu(trigger, menu);
  };
  window.addEventListener('resize', update, { passive: true });
  window.addEventListener('scroll', update, true);
  positionCleanups.set(wrapper, () => {
    window.removeEventListener('resize', update);
    window.removeEventListener('scroll', update, true);
    positionCleanups.delete(wrapper);
  });
}

export function openCustomSelect(wrapper: HTMLElement): void {
  const { trigger, menu } = getParts(wrapper);
  if (!trigger || !menu) return;

  const pending = closeTimers.get(wrapper);
  if (pending !== undefined) window.clearTimeout(pending);
  closeTimers.delete(wrapper);

  positionMenu(trigger, menu);
  menu.hidden = false;

  if (typeof menu.showPopover === 'function') {
    try {
      if (!menu.matches(':popover-open')) menu.showPopover();
    } catch {
      menu.hidden = false;
    }
  }

  wrapper.classList.remove('is-closing');
  wrapper.classList.add('is-open');
  menu.classList.remove('is-closing');
  menu.classList.add('is-open');
  trigger.setAttribute('aria-expanded', 'true');
  watchPosition(wrapper);
}

export function closeCustomSelect(wrapper: HTMLElement, restoreFocus = false): void {
  const { trigger, menu } = getParts(wrapper);
  if (!trigger || !menu || !wrapper.classList.contains('is-open')) return;

  wrapper.classList.remove('is-open');
  wrapper.classList.add('is-closing');
  menu.classList.remove('is-open');
  menu.classList.add('is-closing');
  trigger.setAttribute('aria-expanded', 'false');

  if (restoreFocus) trigger.focus();

  const duration = prefersReducedMotion() ? 0 : 160;
  const timer = window.setTimeout(() => {
    if (wrapper.classList.contains('is-open')) return;

    if (typeof menu.hidePopover === 'function') {
      try {
        if (menu.matches(':popover-open')) menu.hidePopover();
      } catch {
        // The hidden attribute below also closes the fallback menu.
      }
    }
    menu.hidden = true;

    menu.classList.remove('is-closing');
    wrapper.classList.remove('is-closing');
    closeTimers.delete(wrapper);
    positionCleanups.get(wrapper)?.();
  }, duration);

  closeTimers.set(wrapper, timer);
}

export function closeOpenCustomSelects(root: HTMLElement, except?: Node): void {
  root.querySelectorAll<HTMLElement>('.custom-select.is-open').forEach((wrapper) => {
    if (except && wrapper.contains(except)) return;
    closeCustomSelect(wrapper);
  });
}

export function handleCustomSelectKeydown(event: KeyboardEvent, root: HTMLElement): boolean {
  const target = event.target as HTMLElement;
  if (!root.contains(target)) return false;
  const trigger = target.closest<HTMLButtonElement>('.custom-select__trigger');
  if (trigger) {
    const wrapper = trigger.closest<HTMLElement>('.custom-select');
    if (!wrapper) return false;
    if (event.key === 'Escape' && wrapper.classList.contains('is-open')) {
      event.preventDefault();
      closeCustomSelect(wrapper, true);
      return true;
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return false;
    event.preventDefault();
    openCustomSelect(wrapper);
    window.requestAnimationFrame(() => {
      const selected = wrapper.querySelector<HTMLButtonElement>('.custom-select__option[aria-selected="true"]');
      const options = wrapper.querySelectorAll<HTMLButtonElement>('.custom-select__option');
      (selected ?? (event.key === 'ArrowUp' ? options[options.length - 1] : options[0]))?.focus();
    });
    return true;
  }

  const option = target.closest<HTMLButtonElement>('.custom-select__option');
  if (!option) return false;
  const wrapper = option.closest<HTMLElement>('.custom-select');
  if (!wrapper) return false;
  const options = Array.from(wrapper.querySelectorAll<HTMLButtonElement>('.custom-select__option'));
  const index = options.indexOf(option);
  let nextIndex: number | undefined;

  if (event.key === 'ArrowDown') nextIndex = Math.min(options.length - 1, index + 1);
  else if (event.key === 'ArrowUp') nextIndex = Math.max(0, index - 1);
  else if (event.key === 'Home') nextIndex = 0;
  else if (event.key === 'End') nextIndex = options.length - 1;
  else if (event.key === 'Escape') {
    event.preventDefault();
    closeCustomSelect(wrapper, true);
    return true;
  } else {
    return false;
  }

  event.preventDefault();
  if (nextIndex !== undefined) options[nextIndex]?.focus();
  return true;
}
