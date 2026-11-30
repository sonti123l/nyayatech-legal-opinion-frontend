/**
 * Page-wise layout for the EditorJS document.
 *
 * EditorJS edits one continuous flow of blocks. We draw separate paper sheets
 * behind that flow and push any block that would straddle a page edge down to the
 * top of the next page (by giving it a top margin). "Page break" blocks force the
 * following block onto a new page. Blocks taller than a whole page are left as-is.
 */

export const PAGE = {
  width: 816, // US Letter / A4-ish width at 96dpi
  height: 1056,
  padTop: 80,
  padBottom: 80,
  padX: 88,
  gap: 32,
};

export const PAGE_STRIDE = PAGE.height + PAGE.gap;
const CONTENT_HEIGHT = PAGE.height - PAGE.padTop - PAGE.padBottom;

/** Re-lays out the blocks inside `flow` and returns the resulting page count. */
export function paginate(flow: HTMLElement): number {
  const blocks = Array.from(flow.querySelectorAll<HTMLElement>(".ce-block"));
  if (blocks.length === 0) return 1;

  // Reset previous pushes so we measure the natural layout.
  for (const b of blocks) if (b.style.marginTop) b.style.marginTop = "";

  const flowTop = flow.getBoundingClientRect().top;
  let page = 0;
  let forceNewPage = false;
  let lastBottom = 0;

  for (const block of blocks) {
    const rect = block.getBoundingClientRect();
    const top = rect.top - flowTop;
    const height = rect.height;

    page = Math.max(page, Math.floor(top / PAGE_STRIDE));
    if (forceNewPage) page += 1;

    const regionStart = page * PAGE_STRIDE + PAGE.padTop;
    const regionEnd = page * PAGE_STRIDE + PAGE.height - PAGE.padBottom;

    let push = 0;
    if (top < regionStart) {
      push = regionStart - top; // landed in the gap or top margin
    } else if (top + height > regionEnd && height <= CONTENT_HEIGHT) {
      page += 1; // would cross the bottom edge: move to next page
      push = page * PAGE_STRIDE + PAGE.padTop - top;
    }

    if (push > 0.5) block.style.marginTop = `${Math.round(push)}px`;

    forceNewPage = !!block.querySelector(".nt-page-break");
    lastBottom = top + push + height;
  }

  return Math.max(1, Math.floor(Math.max(lastBottom - 1, 0) / PAGE_STRIDE) + 1);
}
