const MAX_SIDE = 1600;
const QUALITY = 0.8;

function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality: number) {
  return new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
}

export async function compressImage(
  file: File,
): Promise<{ blob: Blob; ext: string; type: string }> {
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();

    const webp = await canvasToBlob(canvas, "image/webp", QUALITY);
    if (webp?.type === "image/webp") return { blob: webp, ext: "webp", type: "image/webp" };
    const jpeg = await canvasToBlob(canvas, "image/jpeg", 0.85);
    if (jpeg) return { blob: jpeg, ext: "jpg", type: "image/jpeg" };
  } catch {
    // fall through and upload the original
  }
  return { blob: file, ext: file.name.split(".").pop()?.toLowerCase() || "jpg", type: file.type };
}
