import { boolean, integer, jsonb, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

/** Ученики — анонимные идентификаторы из браузера. */
export const learners = pgTable("learners", {
  id: text("id").primaryKey(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  lastSeenAt: timestamp("last_seen_at", { withTimezone: true }).defaultNow().notNull(),
});

/** Каждая попытка решения задания. */
export const attempts = pgTable("attempts", {
  id: serial("id").primaryKey(),
  learnerId: text("learner_id").notNull(),
  templateId: text("template_id").notNull(),
  topicId: text("topic_id").notNull(),
  spec: integer("spec").notNull(),
  seed: integer("seed").notNull(),
  userAnswer: text("user_answer").notNull(),
  correctAnswer: text("correct_answer").notNull(),
  isCorrect: boolean("is_correct").notNull(),
  mode: text("mode").notNull().default("practice"),
  isFollowUp: boolean("is_follow_up").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

/** Ошибки — основа «работы над ошибками» и подбора похожих заданий. */
export const mistakes = pgTable("mistakes", {
  id: serial("id").primaryKey(),
  learnerId: text("learner_id").notNull(),
  templateId: text("template_id").notNull(),
  topicId: text("topic_id").notNull(),
  spec: integer("spec").notNull(),
  seed: integer("seed").notNull(),
  wrongAnswer: text("wrong_answer").notNull(),
  resolved: boolean("resolved").notNull().default(false),
  fixTries: integer("fix_tries").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  resolvedAt: timestamp("resolved_at", { withTimezone: true }),
});

/** Пробные варианты ОГЭ. */
export const examRuns = pgTable("exam_runs", {
  id: serial("id").primaryKey(),
  learnerId: text("learner_id").notNull(),
  seed: integer("seed").notNull(),
  withPart2: boolean("with_part2").notNull().default(false),
  totalItems: integer("total_items").notNull(),
  maxScore: integer("max_score").notNull(),
  primaryScore: integer("primary_score").notNull().default(0),
  grade: integer("grade").notNull().default(0),
  details: jsonb("details"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  finishedAt: timestamp("finished_at", { withTimezone: true }),
});
