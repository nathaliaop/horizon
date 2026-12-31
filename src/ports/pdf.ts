import * as pdfjs from 'pdfjs-dist';
import * as worker from 'pdfjs-dist/build/pdf.worker.min.mjs';

// Runs on the page itself: a separate worker file may not be loaded inside a Claude artifact.
(globalThis as { pdfjsWorker?: unknown }).pdfjsWorker = worker;

export interface PdfPage { text: string; picture: Blob | null }
/** The words of each page of a PDF, and the page as a picture. Loaded only when someone picks a PDF. */
export const openPdf = async (file: Blob, maxPages: number): Promise<{ pages: PdfPage[]; more: boolean }> => {
  const doc = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()), isEvalSupported: false }).promise;
  try {
    const pages: PdfPage[] = [];
    for (let n = 1; n <= Math.min(doc.numPages, maxPages); n++) {
      const page = await doc.getPage(n);
      const words = await page.getTextContent();
      const text = words.items.map((i) => ('str' in i ? i.str + (i.hasEOL ? '\n' : ' ') : '')).join('');
      const base = page.getViewport({ scale: 1 });
      const viewport = page.getViewport({ scale: 1500 / Math.max(base.width, base.height) });
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(viewport.width);
      canvas.height = Math.round(viewport.height);
      await page.render({ canvas, viewport }).promise;
      const picture = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/jpeg', 0.85));
      pages.push({ text, picture });
    }
    return { pages, more: doc.numPages > maxPages };
  } finally { await doc.loadingTask.destroy(); }
};
