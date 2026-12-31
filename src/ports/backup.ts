import { downloadsApi, inArtifact } from './host';

/** Returns false when the person declined or saving is not possible here. */
export const saveBackup = async (filename: string, text: string): Promise<boolean> => {
  const data = new Blob([text], { type: 'application/json' });
  if (inArtifact()) {
    const api = await downloadsApi();
    if (!api) return false;
    try { await api.save({ filename, data }); return true; } catch { return false; }
  }
  const url = URL.createObjectURL(data);
  const a = Object.assign(document.createElement('a'), { href: url, download: filename });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  return true;
};
