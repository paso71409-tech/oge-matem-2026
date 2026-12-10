export interface CheatItem {
  /** Заголовок правила или блока формул. */
  title: string;
  /** Короткое пояснение. */
  text?: string;
  /** Формулы — по одной на строку, выводятся отдельным блоком моноширинным. */
  formulas?: string[];
  /** Список свойств, шагов, признаков. */
  bullets?: string[];
  /** Типичная ошибка или ловушка задания. */
  warn?: string;
  /** Разобранный пример. */
  example?: string;
}

export interface CheatSection {
  /** Якорь для ссылки внутри листа (#id). */
  id: string;
  title: string;
  items: CheatItem[];
}

export interface CheatSheet {
  /** Ссылка вида /cheatsheets/[id]. */
  id: string;
  title: string;
  description: string;
  /** Темы каталога, к которым относится лист (для связи с тренировкой). */
  topicIds: string[];
  sections: CheatSection[];
}
