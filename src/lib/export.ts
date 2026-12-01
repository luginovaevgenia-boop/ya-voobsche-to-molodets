export function canvasBlob(
  canvas: HTMLCanvasElement,
  format: "png" | "jpeg",
): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) =>
        blob
          ? resolve(blob)
          : reject(
              new Error(
                "Не удалось подготовить изображение. Попробуйте ещё раз.",
              ),
            ),
      `image/${format}`,
      0.97,
    ),
  );
}
export function saveBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
export async function shareImage(
  blob: Blob,
): Promise<"shared" | "fallback" | "cancelled"> {
  const file = new File([blob], "ya-molodets.png", { type: blob.type });
  if (!navigator.canShare?.({ files: [file] })) return "fallback";
  try {
    await navigator.share({ files: [file], title: "Я вообще-то молодец" });
    return "shared";
  } catch (e) {
    return e instanceof DOMException && e.name === "AbortError"
      ? "cancelled"
      : "fallback";
  }
}
