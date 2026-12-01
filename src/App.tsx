import styles from "./style.module.css";
import { useEffect, useRef, useState } from "react";
import { awards } from "./data/awards";
import { categories, resolutions, type Category } from "./data/categories";
import { drawAward, normalizeName, selectPool, type Award } from "./lib/awards";
import { readPreferences, writePreferences } from "./lib/storage";
import { templates } from "./data/templates";
import Certificate from "./components/Certificate";
const servicePhrases = [
  "Комитет рассматривает ваше личное дело…",
  "Поднимаем архивы ваших достижений…",
  "Обнаружены ранее обесцененные заслуги.",
  "Самокритика отклонена.",
  "Синдром самозванца к рассмотрению не принят.",
];
const randomItem = (a: readonly string[]) =>
  a[Math.floor(Math.random() * a.length)];
export default function App() {
  const [initial] = useState(readPreferences);
  const [recipient, setRecipient] = useState(initial.recipient);
  const [name, setName] = useState(initial.name);
  const [selected, setSelected] = useState<Category[]>(initial.selected);
  const [template, setTemplate] = useState(initial.template);
  const [seen, setSeen] = useState(new Set(initial.seen));
  const [questionnaire, setQuestionnaire] = useState(false);
  const [error, setError] = useState("");
  const [award, setAward] = useState<Award | null>(null);
  const [phase, setPhase] = useState<"form" | "loading" | "result">("form");
  const [resolution, setResolution] = useState("");
  const [phrase, setPhrase] = useState("");
  const [exhausted, setExhausted] = useState(false);
  const [designs, setDesigns] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState("");
  const [localAvailable, setLocalAvailable] = useState(true);
  const input = useRef<HTMLInputElement>(null);
  const section = useRef<HTMLElement>(null);
  useEffect(() => {
    setLocalAvailable(
      writePreferences({
        name,
        recipient,
        selected,
        template,
        seen: [...seen],
      }),
    );
  }, [name, recipient, selected, template, seen]);
  useEffect(() => {
    if (phase !== "loading") return;
    const timer = setTimeout(() => setPhase("result"), 1000);
    return () => clearTimeout(timer);
  }, [phase]);
  useEffect(() => {
    if (phase === "result") {
      section.current?.scrollIntoView({ block: "start", behavior: "instant" });
      section.current?.focus({ preventScroll: true });
    }
  }, [phase]);
  function toggle(category: Category) {
    setSelected((old) =>
      category === "random"
        ? old.includes(category)
          ? []
          : ["random"]
        : old.includes(category)
          ? old.filter((c) => c !== category)
          : [...old.filter((c) => c !== "random" && c !== "general"), category],
    );
  }
  function generate(options?: { pool?: Award[]; restart?: boolean }) {
    const normalized = normalizeName(name);
    if (!normalized) {
      setError("Укажите имя награждаемого.");
      input.current?.focus();
      return;
    }
    setName(normalized);
    setError("");
    const pool = options?.pool ?? selectPool(awards, selected);
    const history = options?.restart ? new Set(award ? [award.id] : []) : seen;
    const next = drawAward(pool, history);
    if (!next) {
      setExhausted(true);
      return;
    }
    setSeen(new Set([...history, next.id]));
    setAward(next);
    setResolution(randomItem(resolutions));
    setPhrase(randomItem(servicePhrases));
    setExhausted(false);
    setPhase("loading");
  }
  function editAnswers() {
    setPhase("form");
    setQuestionnaire(true);
    setExhausted(false);
    setTimeout(() => input.current?.focus(), 0);
  }
  function another() {
    setRecipient("other");
    setName("");
    setSelected([]);
    setAward(null);
    setPhase("form");
    setExhausted(false);
    setTimeout(() => input.current?.focus(), 0);
  }
  return (
    <>
      <header className={styles["masthead"]}>
        <a
          href={import.meta.env.BASE_URL}
          onClick={(e) => {
            e.preventDefault();
            setPhase("form");
          }}
        >
          КБО
          <span>
            Комитет по борьбе
            <br />с обесцениванием
          </span>
        </a>
        <span className={styles["edition"]}>ДЕКАБРЬ · 2026</span>
      </header>
      <main>
        {phase === "form" && (
          <>
            <section className={styles["intro"]} aria-labelledby="title">
              <div className={styles["overline"]}>
                Официальное признание
                <br className={styles["mobile-break"]} /> неофициальных подвигов
                2026 года
              </div>
              <h1 id="title">
                Я вообще-то
                <br />
                <em>молодец</em>
                <span className={styles["period"]}>.</span>
              </h1>
              <div className={styles["flourish"]} aria-hidden="true">
                ❧
              </div>
              <p className={styles["quote"]}>
                «Весь год вы думали, что просто живёте.
                <br />
                Комитет считает иначе».
              </p>
            </section>
            <section
              className={styles["application"]}
              aria-labelledby="application-title"
            >
              <div className={styles["section-heading"]}>
                <span aria-hidden="true">§</span>
                <h2 id="application-title">Представление к награде</h2>
                <span aria-hidden="true">§</span>
              </div>
              <p className={styles["application-intro"]}>
                Комитет рассмотрел ваши заслуги за 2026 год и пришёл к выводу,
                что вы недостаточно себя хвалите. В связи с этим принято решение
                о награждении.
              </p>
              <form
                noValidate
                onSubmit={(e) => {
                  e.preventDefault();
                  generate();
                }}
              >
                <fieldset className={styles["recipients"]}>
                  <legend>Кого награждаем?</legend>
                  <label className={recipient === "self" ? styles.chosen : ""}>
                    <input
                      type="radio"
                      name="recipient"
                      checked={recipient === "self"}
                      onChange={() => setRecipient("self")}
                    />
                    Наградить себя
                  </label>
                  <label className={recipient === "other" ? styles.chosen : ""}>
                    <input
                      type="radio"
                      name="recipient"
                      checked={recipient === "other"}
                      onChange={() => setRecipient("other")}
                    />
                    Наградить другого человека
                  </label>
                </fieldset>
                <label className={styles["name-label"]} htmlFor="name">
                  Имя награждаемого
                </label>
                <input
                  ref={input}
                  className={styles["name-input"]}
                  id="name"
                  value={name}
                  maxLength={60}
                  autoComplete="name"
                  placeholder="Введите имя или имя и фамилию"
                  aria-invalid={!!error && !name.trim()}
                  aria-describedby="name-help form-error"
                  onChange={(e) => {
                    setName(e.target.value);
                    setError("");
                  }}
                />
                <p className={styles["help"]} id="name-help">
                  Так, как вам нравится. До 60 символов.
                </p>
                <button
                  className={styles["disclosure"]}
                  type="button"
                  aria-expanded={questionnaire}
                  aria-controls="questions"
                  onClick={() => setQuestionnaire(!questionnaire)}
                >
                  Подобрать награду по обстоятельствам{" "}
                  <span aria-hidden="true">{questionnaire ? "−" : "+"}</span>
                </button>
                <div id="questions" hidden={!questionnaire}>
                  <fieldset className={styles["categories"]}>
                    <legend>
                      {recipient === "self"
                        ? "В каких обстоятельствах вы совершали свои подвиги в 2026 году?"
                        : "В каких обстоятельствах этот человек совершал свои подвиги в 2026 году?"}
                    </legend>
                    <p className={styles["help"]}>
                      Можно выбрать несколько вариантов или пропустить этот шаг.
                    </p>
                    {selected.includes("general") && (
                      <p className={styles["help"]}>
                        Сейчас выбраны общие жизненные заслуги.
                      </p>
                    )}
                    {categories.map(([id, label]) => (
                      <label key={id}>
                        <input
                          type="checkbox"
                          checked={selected.includes(id)}
                          onChange={() => toggle(id)}
                        />
                        <span>{label}.</span>
                      </label>
                    ))}
                  </fieldset>
                  <button
                    type="button"
                    className={styles["text-button"]}
                    onClick={() => {
                      setSelected([]);
                      setQuestionnaire(false);
                    }}
                  >
                    Пропустить анкетирование
                  </button>
                </div>
                <p id="form-error" className={styles["error"]} role="status">
                  {error}
                </p>
                <button className={styles["primary"]} type="submit">
                  Получить заслуженную награду <span aria-hidden="true">→</span>
                </button>
                {award && (
                  <button
                    type="button"
                    className={styles["text-button"]}
                    onClick={() => setPhase("result")}
                  >
                    Вернуться к грамоте
                  </button>
                )}
                <p className={styles["privacy"]}>
                  Имя и ответы сохраняются только в вашем браузере.
                </p>
              </form>
            </section>
          </>
        )}
        {phase === "loading" && (
          <section
            className={styles["review"]}
            role="status"
            aria-live="polite"
          >
            <span className={styles["review-seal"]} aria-hidden="true">
              КБО
            </span>
            <h2>Личное дело на рассмотрении</h2>
            <p>{phrase}</p>
            <div className={styles["review-line"]} />
          </section>
        )}
        {phase === "result" && award && (
          <section
            className={styles["result"]}
            ref={section}
            tabIndex={-1}
            aria-labelledby="result-title"
          >
            <div className={styles["result-heading"]}>
              <span className={styles["overline"]}>Решение комитета</span>
              <h1 id="result-title">
                Заслуженно. <em>Официально.</em>
              </h1>
              <p>
                Ваша грамота готова. Сохраните её или отправьте тому, кто должен
                это увидеть.
              </p>
            </div>
            <div className={styles["result-grid"]}>
              <div>
                <Certificate award={award} name={name} template={template} />
              </div>
              <div className={styles["result-controls"]}>
                <div className={styles["resolution"]}>
                  <span className={styles["overline"]}>
                    Заключение комиссии
                  </span>
                  <p>{resolution}</p>
                </div>
                <div className={styles["actions"]}>
                  <button onClick={() => generate()}>
                    Это не про меня <span aria-hidden="true">↻</span>
                  </button>
                  <button
                    aria-expanded={designs}
                    aria-controls="designs"
                    onClick={() => setDesigns(!designs)}
                  >
                    Поменять оформление{" "}
                    <span aria-hidden="true">{designs ? "−" : "+"}</span>
                  </button>
                </div>
                <fieldset
                  id="designs"
                  className={styles["design-picker"]}
                  hidden={!designs}
                >
                  <legend>Оформление грамоты</legend>
                  {templates.map((t, i) => (
                    <label
                      key={t.id}
                      className={
                        template === i ? styles["selected-design"] : ""
                      }
                    >
                      <input
                        type="radio"
                        name="template"
                        checked={template === i}
                        onChange={() => setTemplate(i)}
                      />
                      <img
                        src={`${import.meta.env.BASE_URL}assets/template-${t.asset}.webp`}
                        alt=""
                      />
                      <span>{t.name}</span>
                    </label>
                  ))}
                </fieldset>
                <div className={styles["secondary-actions"]}>
                  <button
                    onClick={() => {
                      setDraftName(name);
                      setEditingName(true);
                    }}
                  >
                    Изменить имя
                  </button>
                  <button onClick={editAnswers}>Изменить ответы</button>
                  <button onClick={another}>Наградить другого человека</button>
                </div>
                {editingName && (
                  <form
                    className={styles["edit-name"]}
                    noValidate
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (normalizeName(draftName)) {
                        setName(normalizeName(draftName));
                        setEditingName(false);
                      }
                    }}
                  >
                    <label htmlFor="edit-name">Имя награждаемого</label>
                    <input
                      autoFocus
                      id="edit-name"
                      maxLength={60}
                      value={draftName}
                      onChange={(e) => setDraftName(e.target.value)}
                    />
                    {!draftName.trim() && (
                      <p className={styles["error"]}>Укажите имя.</p>
                    )}
                    <button type="submit">Сохранить имя</button>
                    <button type="button" onClick={() => setEditingName(false)}>
                      Отмена
                    </button>
                  </form>
                )}
              </div>
            </div>
          </section>
        )}
        {exhausted && (
          <section className={styles["exhausted"]} role="status">
            <h2>Все подходящие заслуги уже отмечены</h2>
            <p>
              Можно перейти к общим жизненным заслугам, изменить ответы или
              начать новый цикл.
            </p>
            <div className={styles["actions"]}>
              <button
                onClick={() => {
                  setSelected(["general"]);
                  generate({ pool: selectPool(awards, ["general"]) });
                }}
              >
                Общие жизненные заслуги
              </button>
              <button onClick={editAnswers}>Изменить категории</button>
              <button onClick={() => generate({ restart: true })}>
                Начать новый цикл
              </button>
            </div>
          </section>
        )}
        {!localAvailable && (
          <p className={styles["storage-notice"]} role="status">
            Браузер запретил локальное сохранение. Всё работает в этой вкладке;
            после закрытия настройки сбросятся.
          </p>
        )}
      </main>
      <footer>
        <div className={styles["flourish"]} aria-hidden="true">
          ❧
        </div>
        <p>
          Создано для людей, которые сделали
          <br />
          гораздо больше, чем им кажется.
        </p>
        <p className={styles["credit"]}>
          Автор: Евгения Лугинова
          <br />
          <a
            href="https://www.instagram.com/evgeniya_luginova/"
            target="_blank"
            rel="noopener noreferrer"
          >
            @evgeniya_luginova ↗
          </a>
        </p>
      </footer>
    </>
  );
}
