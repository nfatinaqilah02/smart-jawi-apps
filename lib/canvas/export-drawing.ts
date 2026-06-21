import type { CanvasLayout } from '@/lib/canvas/export-drawing.web';

export type { CanvasLayout };

export function isCanvasReady(layout: CanvasLayout): boolean {
  return layout.width > 0 && layout.height > 0;
}

export async function exportSvgToPngDataUrl(
  _svgElement: unknown,
  _layout: CanvasLayout
): Promise<string> {
  throw new Error('SVG export is only supported on web.');
}

export function findSvgElement(_root: unknown): null {
  return null;
}
