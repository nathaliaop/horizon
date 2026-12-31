/** A phone photo is far bigger than Claude needs, and may be in a format it does not read. */
export const shrink = async (file: Blob, longest = 1800, quality = 0.88): Promise<Blob> => {
  const img = await createImageBitmap(file);
  const scale = Math.min(1, longest / Math.max(img.width, img.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height);
  img.close();
  return new Promise((done, fail) => { canvas.toBlob((b) => (b ? done(b) : fail(new Error('empty picture'))), 'image/jpeg', quality); });
};
