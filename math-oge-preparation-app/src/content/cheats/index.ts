import { algebraCheat } from "./algebra";
import { geometryCheat } from "./geometry";
import { tasks15Cheat } from "./tasks15";
import type { CheatSheet } from "./types";

export type { CheatItem, CheatSection, CheatSheet } from "./types";

/** Шпаргалки, перенесённые из PDF-материалов. Порядок — порядок в списке на /cheatsheets. */
export const CHEATSHEETS: CheatSheet[] = [algebraCheat, geometryCheat, tasks15Cheat];

export function cheatSheetById(id: string): CheatSheet | undefined {
  return CHEATSHEETS.find((sheet) => sheet.id === id);
}

/** Лист, относящийся к теме каталога (для ссылки из тренировки). */
export function cheatSheetForTopic(topicId: string): CheatSheet | undefined {
  return CHEATSHEETS.find((sheet) => sheet.topicIds.includes(topicId));
}
