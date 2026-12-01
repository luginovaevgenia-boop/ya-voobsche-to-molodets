import { awards } from "../src/data/awards";
import { validateAwards } from "../src/lib/awards";
const errors = validateAwards(awards);
if (errors.length) throw new Error(errors.join("\n"));
console.log(
  `Контент проверен: ${awards.length} записей, исключённые ID отсутствуют.`,
);
