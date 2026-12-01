import type { CertificateTemplate } from "../data/templates";
const NAME_INK = "#962b38";
const images = new Map<string, Promise<HTMLImageElement>>();
export function loadImage(url: string): Promise<HTMLImageElement> {
  let p = images.get(url);
  if (!p) {
    p = new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => {
        images.delete(url);
        reject(
          new Error(
            "Не удалось загрузить оформление. Проверьте соединение и повторите.",
          ),
        );
      };
      img.src = url;
    });
    images.set(url, p);
  }
  return p;
}
export async function loadFonts() {
  try {
    await Promise.all([
      document.fonts.load("40px Committee", "ҔҤӨҺҮ ҕҥөһү"),
      document.fonts.load("60px Calligraphy", "Александра"),
      document.fonts.load("40px CommitteeScript", "ҔҤӨҺҮ ҕҥөһү"),
    ]);
    await document.fonts.ready;
  } catch {
    throw new Error(
      "Не удалось загрузить шрифты. Проверьте соединение и обновите страницу.",
    );
  }
  if (
    !document.fonts.check("40px Committee") ||
    !document.fonts.check("60px Calligraphy")
  )
    throw new Error("Шрифты ещё не загружены. Повторите сохранение.");
}
export function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/u)) {
    if (ctx.measureText(word).width > maxWidth) {
      if (line) {
        lines.push(line);
        line = "";
      }
      for (const letter of word) {
        if (ctx.measureText(line + letter).width > maxWidth && line) {
          lines.push(line);
          line = "";
        }
        line += letter;
      }
      continue;
    }
    const candidate = line ? line + " " + word : word;
    if (ctx.measureText(candidate).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = candidate;
  }
  if (line) lines.push(line);
  return lines;
}
export interface TextBox {
  y: number;
  height: number;
  width: number;
  maxSize: number;
  minSize: number;
  family: string;
}
export function fitText(
  ctx: CanvasRenderingContext2D,
  text: string,
  box: TextBox,
) {
  for (let size = box.maxSize; size >= box.minSize; size--) {
    ctx.font = `${size}px ${box.family}`;
    const lines = wrapText(ctx, text, box.width);
    if (
      lines.length * size * 1.24 <= box.height &&
      lines.every((l) => ctx.measureText(l).width <= box.width)
    )
      return { size, lines, lineHeight: size * 1.24 };
  }
  throw new Error("Текст не помещается в грамоту. Сократите имя.");
}
function drawText(ctx: CanvasRenderingContext2D, text: string, box: TextBox) {
  const fitted = fitText(ctx, text, box);
  ctx.font = `${fitted.size}px ${box.family}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const top =
    box.y + (box.height - fitted.lines.length * fitted.lineHeight) / 2;
  fitted.lines.forEach((line, i) =>
    ctx.fillText(line, 360, top + (i + 0.5) * fitted.lineHeight),
  );
  return fitted;
}
// Единственный источник изображения: тот же canvas показывается и экспортируется.
export async function renderCertificate(
  canvas: HTMLCanvasElement,
  template: CertificateTemplate,
  name: string,
  text: string,
) {
  const [img] = await Promise.all([
    loadImage(
      `${import.meta.env.BASE_URL}assets/template-${template.asset}.webp`,
    ),
    loadFonts(),
  ]);
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Браузер не поддерживает создание изображения.");
  ctx.save();
  ctx.scale(1.5, 1.5);
  ctx.drawImage(img, 0, 0, 720, 1280);
  ctx.fillStyle = NAME_INK;
  const nameLayout = drawText(ctx, name, {
    y: template.nameY,
    height: template.nameH,
    width: template.width,
    maxSize: 69,
    minSize: 23,
    family: "Calligraphy, CommitteeScript",
  });
  ctx.fillStyle = template.ink;
  const textLayout = drawText(ctx, text, {
    y: template.textY,
    height: template.textH,
    width: template.width,
    maxSize: 29,
    minSize: 19,
    family: "Committee",
  });
  ctx.fillStyle = template.ink;
  ctx.globalAlpha = 0.8;
  drawText(
    ctx,
    "Настоящая грамота бессрочна, обжалованию и обесцениванию не подлежит.",
    {
      y: template.legalY,
      height: 14,
      width: 560,
      maxSize: 9,
      minSize: 9,
      family: "Committee",
    },
  );
  ctx.restore();
  return { nameLayout, textLayout };
}
