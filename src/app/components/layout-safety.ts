export interface LayoutRect { left:number; right:number; top:number; bottom:number; }

/** True only when two visible rectangles overlap by more than a rounding pixel. */
export function rectanglesOverlap(first: LayoutRect, second: LayoutRect, tolerance = 1): boolean {
  const horizontalOverlap = Math.min(first.right, second.right) - Math.max(first.left, second.left);
  const verticalOverlap = Math.min(first.bottom, second.bottom) - Math.max(first.top, second.top);
  return horizontalOverlap > tolerance && verticalOverlap > tolerance;
}

export function hasOverlappingRectangles(rectangles: readonly LayoutRect[]): boolean {
  for (let index = 0; index < rectangles.length; index += 1) {
    for (let other = index + 1; other < rectangles.length; other += 1) {
      const first = rectangles[index];
      const second = rectangles[other];
      if (first && second && rectanglesOverlap(first, second)) return true;
    }
  }
  return false;
}

export function gridNeedsStacking(containerWidth: number, childWidths: readonly number[], minimumCardWidth = 156): boolean {
  if (!Number.isFinite(containerWidth) || containerWidth < minimumCardWidth) return true;
  return childWidths.some((width) => Number.isFinite(width) && width > 0 && width < minimumCardWidth);
}

function hasTextOverflow(container: HTMLElement): boolean {
  return Array.from(container.querySelectorAll<HTMLElement>('[data-layout-text]'))
    .some((item) => item.clientWidth > 0 && item.scrollWidth > item.clientWidth + 1);
}

/**
 * Re-checks marked control groups after rendering, resizing, or changing interface
 * typography. Crowded toolbars switch to a single-column layout; navigation labels
 * remain inside their own button hit areas instead of spilling into adjacent items.
 */
export function refreshLayoutSafety(root: ParentNode): void {
  root.querySelectorAll<HTMLElement>('[data-layout-safety="toolbar"]').forEach((toolbar) => {
    // Measure the unstacked layout every time so the safety class cannot oscillate.
    toolbar.classList.remove('layout-safety--stacked');
    const items = Array.from(toolbar.querySelectorAll<HTMLElement>(':scope > [data-layout-item]'));
    const rectangles = items
      .map((item) => item.getBoundingClientRect())
      .filter((rect) => rect.width > 0 && rect.height > 0)
      .map((rect) => ({ left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom }));
    const overlaps = hasOverlappingRectangles(rectangles);
    const horizontalOverflow = toolbar.clientWidth > 0 && toolbar.scrollWidth > toolbar.clientWidth + 1;
    const textOverflow = hasTextOverflow(toolbar);
    if (overlaps || horizontalOverflow || textOverflow) toolbar.classList.add('layout-safety--stacked');
  });

  const adaptiveGrids = [
    '.library-grid', '.stats-grid', '.settings-category-list', '.settings-layout',
    '.form-columns', '.form-columns--identity', '.relations-grid', '.extras-grid',
  ].join(',');
  root.querySelectorAll<HTMLElement>(adaptiveGrids).forEach((grid) => {
    const visibleChildren = Array.from(grid.children).filter((child): child is HTMLElement =>
      child instanceof HTMLElement && child.getBoundingClientRect().width > 0 &&
      getComputedStyle(child).display !== 'none'
    );
    const widths = visibleChildren.map((child) => child.getBoundingClientRect().width);
    const shouldStack = visibleChildren.length > 1 &&
      gridNeedsStacking(grid.getBoundingClientRect().width, widths);
    grid.classList.toggle('layout-safety--stacked', shouldStack);
  });

  root.querySelectorAll<HTMLElement>('[data-layout-safety="navigation"]').forEach((nav) => {
    nav.classList.remove('layout-safety--wrap-labels');
    if (hasTextOverflow(nav)) nav.classList.add('layout-safety--wrap-labels');
  });
}
