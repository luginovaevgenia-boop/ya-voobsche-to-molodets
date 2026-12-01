import styles from "../style.module.css";
import { useEffect, useRef, useState } from "react";
import type { Award } from "../lib/awards";
import { fileName } from "../lib/awards";
import { templates } from "../data/templates";
import { renderCertificate } from "../lib/render";
import { canvasBlob, saveBlob, shareImage } from "../lib/export";
export default function Certificate({
  award,
  name,
  template,
}: {
  award: Award;
  name: string;
  template: number;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const stamp = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [fallbackFormat, setFallbackFormat] = useState<"png" | "jpeg">("png");
  const [retry, setRetry] = useState(0);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fallback, setFallback] = useState("");
  const [status, setStatus] = useState("");
  useEffect(() => {
    let active = true;
    setReady(false);
    setError("");
    const temp = document.createElement("canvas");
    renderCertificate(temp, templates[template], name, award.text)
      .then(() => {
        if (!active || !canvas.current) return;
        canvas.current.width = temp.width;
        canvas.current.height = temp.height;
        canvas.current.getContext("2d")!.drawImage(temp, 0, 0);
        if (stamp.current) {
          stamp.current.style.backgroundImage = `url(${temp.toDataURL("image/png")})`;
        }
        setReady(true);
      })
      .catch((e) => {
        if (active) setError(e.message);
      });
    return () => {
      active = false;
    };
  }, [award, name, template, retry]);
  useEffect(
    () => () => {
      if (fallback) URL.revokeObjectURL(fallback);
    },
    [fallback],
  );
  async function exportImage(format: "png" | "jpeg", share = false) {
    if (!ready || !canvas.current || busy) return;
    setBusy(true);
    setError("");
    setStatus("");
    try {
      const blob = await canvasBlob(canvas.current, format);
      if (share) {
        const result = await shareImage(blob);
        if (result === "shared")
          setStatus("Грамота отправлена в системное меню.");
        if (result !== "fallback") return;
      } else saveBlob(blob, fileName(name, format));
      setFallbackFormat(format);
      setFallback(URL.createObjectURL(blob));
      dialog.current?.showModal();
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Не удалось сохранить изображение. Попробуйте ещё раз.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <div
        data-certificate
        data-ready={ready}
        className={
          styles["certificate-frame"] + " " + (ready ? styles["is-ready"] : "")
        }
        aria-busy={!ready}
      >
        <canvas
          ref={canvas}
          width="1080"
          height="1920"
          role="img"
          aria-label={`Почётная грамота. Награждается ${name}. ${award.text} Председатель комитета — Здравый смысл. Декабрь 2026.`}
        />
        <div
          ref={stamp}
          aria-hidden="true"
          className={styles["stamp-layer"]}
          style={{
            clipPath: `inset(${templates[template].seal[1]}% ${templates[template].seal[2]}% ${templates[template].seal[3]}% ${templates[template].seal[0]}%)`,
          }}
        />
        {!ready && !error && (
          <div className={styles["canvas-loading"]} role="status">
            Оформляем грамоту…
          </div>
        )}
      </div>
      <p className={styles["error"]} role="status">
        {error}
      </p>
      {error && !ready && (
        <button onClick={() => setRetry((r) => r + 1)}>
          Повторить загрузку грамоты
        </button>
      )}
      <div className={styles["download-actions"]}>
        <button
          className={styles["primary"]}
          disabled={!ready || busy}
          onClick={() => exportImage("png")}
        >
          Скачать PNG ↓
        </button>
        <button disabled={!ready || busy} onClick={() => exportImage("jpeg")}>
          Скачать JPEG ↓
        </button>
        <button
          disabled={!ready || busy}
          onClick={() => exportImage("png", true)}
        >
          Поделиться ↗
        </button>
      </div>
      <p className={styles["help"]}>
        1080 × 1920 · Для сторис, переписки и личной гордости.
      </p>
      <p className={styles["help"]} role="status">
        {status}
      </p>
      <dialog
        ref={dialog}
        className={styles["save-dialog"]}
        aria-labelledby="save-title"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current?.close();
        }}
      >
        <h2 id="save-title">Сохранить грамоту</h2>
        <p>
          Если файл не появился в загрузках, нажмите и удерживайте изображение,
          затем выберите «Сохранить изображение».
        </p>
        <p>
          Во встроенном браузере можно открыть эту страницу в Safari или Chrome.
        </p>
        {fallback && (
          <>
            <img
              src={fallback}
              alt={`Грамота для ${name} — изображение для сохранения`}
            />
            <a
              className={styles["primary"]}
              href={fallback}
              download={fileName(name, fallbackFormat)}
            >
              Скачать изображение
            </a>
          </>
        )}
        <button autoFocus onClick={() => dialog.current?.close()}>
          Закрыть
        </button>
      </dialog>
    </>
  );
}
