export interface ParsedImageData {
  name: string;
  type: string;
  size: number;
  base64: string | ArrayBuffer | null;
}

export const parseImageData = async (
  file: unknown,
): Promise<ParsedImageData | null> => {
  if (typeof File === "undefined" || !(file instanceof File)) {
    return null;
  }

  const base64 = await blobToBase64(file);
  return {
    name: file.name,
    type: file.type,
    size: file.size,
    base64,
  };
};

export const blobToBase64 = (
  blob: Blob,
): Promise<string | ArrayBuffer | null> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
