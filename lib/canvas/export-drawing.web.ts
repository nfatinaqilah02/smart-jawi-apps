import { Platform, type LayoutChangeEvent } from 'react-native';

export interface CanvasLayout {
  width: number;
  height: number;
}

export function isCanvasReady(layout: CanvasLayout): boolean {
  return layout.width > 0 && layout.height > 0;
}

export async function exportSvgToPngDataUrl(
  svgElement: SVGSVGElement,
  layout: CanvasLayout
): Promise<string> {
  const clone = svgElement.cloneNode(true) as SVGSVGElement;

  if (!clone.getAttribute('xmlns')) {
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  }

  clone.setAttribute('width', String(layout.width));
  clone.setAttribute('height', String(layout.height));

  const svgString = new XMLSerializer().serializeToString(clone);
  const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const objectUrl = URL.createObjectURL(svgBlob);

  try {
    const image = await loadImage(objectUrl);
    const canvas = document.createElement('canvas');
    canvas.width = layout.width;
    canvas.height = layout.height;

    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Canvas tidak disokong.');
    }

    context.clearRect(0, 0, layout.width, layout.height);
    context.drawImage(image, 0, 0, layout.width, layout.height);

    return canvas.toDataURL('image/png');
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function loadImage(uri: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Gagal eksport lukisan.'));
    image.src = uri;
  });
}

export function findSvgElement(root: unknown): SVGSVGElement | null {
  if (Platform.OS !== 'web' || !root) {
    return null;
  }

  const node = root as { querySelector?: (selector: string) => SVGSVGElement | null };
  return node.querySelector?.('svg') ?? null;
}
