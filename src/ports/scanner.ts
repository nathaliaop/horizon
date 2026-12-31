/** Reads product barcodes from the live camera or from a photo. */
interface Detector { detect(source: CanvasImageSource): Promise<{ rawValue: string }[]> }
type DetectorClass = new (o: { formats: string[] }) => Detector;
type Read = (source: CanvasImageSource, width: number, height: number) => Promise<string | null>;

const draw = (source: CanvasImageSource, width: number, height: number, longest: number, turned: boolean): ImageData | null => {
  const k = Math.min(1, longest / Math.max(width, height));
  const [w, h] = [Math.max(1, Math.round(width * k)), Math.max(1, Math.round(height * k))];
  const canvas = document.createElement('canvas');
  canvas.width = turned ? h : w; canvas.height = turned ? w : h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  if (turned) { ctx.translate(h, 0); ctx.rotate(Math.PI / 2); }
  ctx.drawImage(source, 0, 0, w, h);
  return ctx.getImageData(0, 0, canvas.width, canvas.height);
};
/** Chrome on Android reads barcodes by itself. Other phones download a small reader the first time. */
const makeReader = async (sizes: readonly number[]): Promise<Read> => {
  const Native = (globalThis as { BarcodeDetector?: DetectorClass }).BarcodeDetector;
  let native: Detector | null = null;
  try { native = Native ? new Native({ formats: ['ean_13', 'ean_8', 'upc_a'] }) : null; } catch { /* not on this device */ }
  let own: typeof import('./ean') | null = null;
  return async (source, width, height) => {
    if (native) {
      try { return (await native.detect(source))[0]?.rawValue ?? null; } catch { native = null; }
    }
    own ??= await import('./ean');
    for (const size of sizes) for (const turned of [false, true]) {
      const image = draw(source, width, height, size, turned);
      const code = image && own.readEan(image);
      if (code) return code;
    }
    return null;
  };
};

export const readPhoto = async (file: Blob): Promise<string | null> => {
  try {
    const image = await createImageBitmap(file);
    return await (await makeReader([1200, 700, 2000]))(image, image.width, image.height);
  } catch { return null; }
};

interface Show { onReady: () => void; onFail: () => void }
/** Shows the back camera in the video. Returns how to switch it off. */
export const showCamera = (video: HTMLVideoElement, { onReady, onFail }: Show): (() => void) => {
  let live = true;
  let stream: MediaStream | null = null;
  const stop = () => { live = false; stream?.getTracks().forEach((track) => track.stop()); };
  void (async () => {
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 } } });
      if (!live) { stop(); return; }
      video.srcObject = stream;
      await video.play();
      if (live) onReady();
    } catch { if (live) { stop(); onFail(); } }
  })();
  return stop;
};
/** Calls back with the first barcode the camera sees, and switches it off. */
export const watchCamera = (video: HTMLVideoElement, { onReady, onCode, onFail }: Show & { onCode: (code: string) => void }): (() => void) => {
  let live = true;
  const stop = () => { live = false; off(); };
  const look = async () => {
    try {
      const read = await makeReader([900]);
      if (live) onReady();
      while (live) {
        const code = video.videoWidth ? await read(video, video.videoWidth, video.videoHeight) : null;
        if (code && live) { stop(); onCode(code); return; }
        await new Promise((r) => setTimeout(r, 200));
      }
    } catch { if (live) { stop(); onFail(); } }
  };
  const off = showCamera(video, { onReady: () => void look(), onFail });
  return stop;
};
/** What the camera shows right now, as a photo. */
export const takePhoto = (video: HTMLVideoElement): Promise<Blob | null> => {
  const canvas = document.createElement('canvas');
  canvas.width = video.videoWidth; canvas.height = video.videoHeight;
  canvas.getContext('2d')?.drawImage(video, 0, 0);
  return new Promise((done) => { canvas.toBlob(done, 'image/jpeg', 0.9); });
};
