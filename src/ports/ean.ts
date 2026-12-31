import BinaryBitmap from '@zxing/library/esm/core/BinaryBitmap';
import HybridBinarizer from '@zxing/library/esm/core/common/HybridBinarizer';
import DecodeHintType from '@zxing/library/esm/core/DecodeHintType';
import MultiFormatUPCEANReader from '@zxing/library/esm/core/oned/MultiFormatUPCEANReader';
import RGBLuminanceSource from '@zxing/library/esm/core/RGBLuminanceSource';

const hints = new Map<DecodeHintType, unknown>([[DecodeHintType.TRY_HARDER, true]]);
/** The digits of an EAN or UPC code in the picture, checksum included, or null. */
export const readEan = ({ data, width, height }: Pick<ImageData, 'data' | 'width' | 'height'>): string | null => {
  const grey = new Uint8ClampedArray(width * height);
  for (let i = 0; i < grey.length; i++) grey[i] = ((data[i * 4] ?? 0) + (data[i * 4 + 1] ?? 0) * 2 + (data[i * 4 + 2] ?? 0)) / 4;
  try { return new MultiFormatUPCEANReader(hints).decode(new BinaryBitmap(new HybridBinarizer(new RGBLuminanceSource(grey, width, height))), hints).getText(); } catch { return null; }
};
