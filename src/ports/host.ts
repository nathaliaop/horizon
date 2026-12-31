import { serverApi } from './cloud';
import { OWNED } from './space';

/** The page may run inside a Claude artifact, which offers a few extras. Everywhere else these are null. */
export interface SampleApi {
  json(input: string, opts?: { images?: Blob[]; schema?: Record<string, unknown> }): Promise<unknown>;
  limits(): Promise<{ images?: boolean }>;
}
export interface DownloadsApi { save(file: { filename: string; data: Blob }): Promise<unknown> }
interface Host { use(name: 'sample'): Promise<SampleApi | null>; use(name: 'downloads'): Promise<DownloadsApi | null> }

const host = (): Host | null => (globalThis as { claude?: Host }).claude ?? null;
export const inArtifact = (): boolean => typeof host()?.use === 'function';
/** Claude, through the page that hosts the demo, or through the server once signed in. */
export const sampleApi = async (): Promise<SampleApi | null> => {
  if (OWNED) return serverApi();
  const api = inArtifact() ? await host()!.use('sample').catch(() => null) : null;
  return api && { limits: () => api.limits(), json: (input, { images } = {}) => api.json(input, images ? { images } : {}) };
};
export const downloadsApi = async (): Promise<DownloadsApi | null> => (inArtifact() ? host()!.use('downloads').catch(() => null) : null);
