import { test, expect } from "@playwright/test";
import { mkdirSync } from "node:fs";
const artifacts = process.env.ARTIFACT_DIR || "artifacts/browser";
mkdirSync(artifacts, { recursive: true });
test("both scenarios, personalization, independent editing, exports and no console errors", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await page
    .getByRole("button", { name: "Получить заслуженную награду" })
    .click();
  await expect(page.locator("#name")).toBeFocused();
  await page
    .getByRole("radio", { name: "Наградить другого человека", exact: true })
    .check();
  await page
    .locator("#name")
    .fill(" Александра  ҔҤӨҺҮ ҕҥөһү Александровна-Долгополова ");
  await page
    .getByRole("button", { name: "Подобрать награду по обстоятельствам" })
    .click();
  await expect(
    page.getByText(
      "В каких обстоятельствах этот человек совершал свои подвиги в 2026 году?",
    ),
  ).toBeVisible();
  await page
    .getByRole("checkbox", { name: "Предпринимательство и бизнес." })
    .check();
  await page
    .getByRole("button", { name: "Получить заслуженную награду" })
    .click();
  await expect(
    page.getByRole("button", { name: "Скачать PNG ↓", exact: true }),
  ).toBeEnabled();
  const original = await page.locator("canvas").getAttribute("aria-label");
  await page.getByRole("button", { name: "Поменять оформление" }).click();
  for (const label of [
    "Винтажный минимализм",
    "Благородное золото",
    "Архивная классика",
    "Торжественная красно-золотая",
    "Парадная синяя",
  ]) {
    await page.getByRole("radio", { name: label, exact: true }).check();
    await expect(
      page.getByRole("button", { name: "Скачать PNG ↓", exact: true }),
    ).toBeEnabled();
    await expect(page.locator("canvas")).toHaveAttribute(
      "aria-label",
      original!,
    );
    for (const format of ["PNG", "JPEG"]) {
      const download = page.waitForEvent("download");
      await page
        .getByRole("button", { name: `Скачать ${format} ↓`, exact: true })
        .click();
      await expect(page.getByRole("dialog")).toBeVisible();
      const result = await download;
      const target = `${artifacts}/test-${label.replace(/ /g, "-")}.${format === "PNG" ? "png" : "jpg"}`;
      await result.saveAs(target);
      await page.getByRole("button", { name: "Закрыть", exact: true }).click();
    }
  }
  await page
    .getByRole("button", { name: "Это не про меня", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Скачать PNG ↓", exact: true }),
  ).toBeEnabled();
  expect(await page.locator("canvas").getAttribute("aria-label")).not.toBe(
    original,
  );
  await page.getByRole("button", { name: "Изменить имя", exact: true }).click();
  await page.locator("#edit-name").fill("Евгения");
  await page
    .getByRole("button", { name: "Сохранить имя", exact: true })
    .click();
  await expect(page.locator("canvas")).toHaveAttribute(
    "aria-label",
    /Награждается Евгения/,
  );
  await page
    .getByRole("button", { name: "Наградить другого человека", exact: true })
    .click();
  await expect(page.locator("#name")).toHaveValue("");
  await page
    .getByRole("radio", { name: "Наградить себя", exact: true })
    .check();
  await page.locator("#name").fill("Евгения");
  await page
    .getByRole("button", { name: "Получить заслуженную награду" })
    .click();
  await expect(
    page.getByRole("button", { name: "Скачать PNG ↓", exact: true }),
  ).toBeEnabled();
  expect(errors).toEqual([]);
});
test("all award texts and a sixty character name fit every design", async ({
  page,
}) => {
  await page.goto("/");
  const result = await page.evaluate(async () => {
    const { awards } = await import("/src/data/awards.ts");
    const { templates } = await import("/src/data/templates.ts");
    const { renderCertificate } = await import("/src/lib/render.ts");
    const canvas = document.createElement("canvas");
    let count = 0;
    for (const template of templates)
      for (const award of awards) {
        const layout = await renderCertificate(
          canvas,
          template,
          "Александра ҔҤӨҺҮ ҕҥөһү Александровна-Долгополова".padEnd(60, "а"),
          award.text,
        );
        if (layout.nameLayout.size < 23 || layout.textLayout.size < 19)
          throw Error("font too small");
        count++;
      }
    return count;
  });
  expect(result).toBe(530);
});
test("mobile reflow, storage failure and manual share fallback", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw Error("blocked");
      },
    });
    Object.defineProperty(navigator, "canShare", { value: () => false });
  });
  await page.goto("/");
  await expect(
    page.getByText("Браузер запретил локальное сохранение.", { exact: false }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.locator("#name").fill("ҔҤӨҺҮ ҕҥөһү");
  await page
    .getByRole("button", { name: "Получить заслуженную награду" })
    .click();
  await expect(
    page.getByRole("button", { name: "Скачать PNG ↓", exact: true }),
  ).toBeEnabled();
  await page.getByRole("button", { name: "Поделиться ↗", exact: true }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page
    .getByRole("button", { name: "Закрыть", exact: true })
    .press("Escape");
  await expect(page.getByRole("dialog")).not.toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({ path: `${artifacts}/mobile.png`, fullPage: true });
});
test("exhaustion offers explicit alternatives and restarts without an immediate repeat", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator("#name").fill("Евгения");
  await page
    .getByRole("button", { name: "Подобрать награду по обстоятельствам" })
    .click();
  await page.getByRole("checkbox", { name: "Работа и карьера." }).check();
  await page
    .getByRole("button", { name: "Получить заслуженную награду" })
    .click();
  const labels = new Set<string>();
  for (let i = 0; i < 8; i++) {
    await expect(
      page.getByRole("button", { name: "Скачать PNG ↓", exact: true }),
    ).toBeEnabled();
    const label = (await page.locator("canvas").getAttribute("aria-label"))!;
    expect(labels.has(label)).toBe(false);
    labels.add(label);
    await page
      .getByRole("button", { name: "Это не про меня", exact: true })
      .click();
  }
  await expect(
    page.getByText("Все подходящие заслуги уже отмечены"),
  ).toBeVisible();
  const last = await page.locator("canvas").getAttribute("aria-label");
  await page
    .getByRole("button", { name: "Начать новый цикл", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Скачать PNG ↓", exact: true }),
  ).toBeEnabled();
  expect(await page.locator("canvas").getAttribute("aria-label")).not.toBe(
    last,
  );
});
test("failed decoration can be retried without losing the name", async ({
  page,
}) => {
  await page.route("**/assets/template-*.webp", (route) => route.abort());
  await page.goto("/");
  await page.locator("#name").fill("Евгения");
  await page
    .getByRole("button", { name: "Получить заслуженную награду" })
    .click();
  await expect(
    page.getByText(
      "Не удалось загрузить оформление. Проверьте соединение и повторите.",
    ),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Скачать PNG ↓", exact: true }),
  ).toBeDisabled();
  await page.unroute("**/assets/template-*.webp");
  await page
    .getByRole("button", { name: "Повторить загрузку грамоты" })
    .click();
  await expect(
    page.getByRole("button", { name: "Скачать PNG ↓", exact: true }),
  ).toBeEnabled();
  await expect(page.locator("canvas")).toHaveAttribute(
    "aria-label",
    /Награждается Евгения/,
  );
});
test("narrow viewports have no horizontal overflow and retain form controls", async ({
  page,
}) => {
  await page.goto("/");
  for (const width of [320, 375, 390, 430, 768, 1280]) {
    await page.setViewportSize({ width, height: 850 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
    await expect(page.locator("#name")).toBeVisible();
  }
});
