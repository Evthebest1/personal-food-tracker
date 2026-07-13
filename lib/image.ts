/**
 * Resizes an image file client-side (longest edge capped) and re-encodes as
 * JPEG before it's ever base64'd. 1568px is Anthropic's documented ceiling
 * for full-detail vision processing — anything larger gets downscaled
 * server-side anyway, so this is the largest size that still buys detail
 * (portion edges, sauce/oil sheen) rather than just spending image tokens.
 */
export async function resizeImageToBase64(
  file: File,
  maxDimension = 1568,
  quality = 0.9
): Promise<{ base64: string; mediaType: string }> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable");
  ctx.drawImage(bitmap, 0, 0, width, height);

  const blob: Blob = await new Promise((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Failed to encode image"))),
      "image/jpeg",
      quality
    );
  });

  const base64 = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      // Strip the "data:image/jpeg;base64," prefix
      resolve(result.split(",")[1]);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });

  return { base64, mediaType: "image/jpeg" };
}
