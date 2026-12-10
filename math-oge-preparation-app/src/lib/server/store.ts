import { getDb } from "@/db";
import { attempts, examRuns, learners, mistakes } from "@/db/schema";
import { and, desc, eq, sql } from "drizzle-orm";
import { TEMPLATES, templateById } from "@/lib/tasks";
import { topicById } from "@/lib/tasks/core";
import type { TaskTemplate } from "@/lib/tasks/core";

export async function touchLearner(learnerId: string): Promise<void> {
  if (!learnerId) return;
  try {
    await (await getDb())
      .insert(learners)
      .values({ id: learnerId })
      .onConflictDoUpdate({ target: learners.id, set: { lastSeenAt: new Date() } });
  } catch {
    // БД недоступна (например, портативная сборка без PostgreSQL) — не мешаем работе.
  }
}

export interface AttemptInput {
  learnerId: string;
  templateId: string;
  seed: number;
  spec: number;
  topicId: string;
  userAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  mode: string;
  isFollowUp: boolean;
}

export async function recordAttempt(input: AttemptInput): Promise<void> {
  try {
    await (await getDb()).insert(attempts).values(input);
    if (!input.isCorrect) {
      await (await getDb()).insert(mistakes).values({
        learnerId: input.learnerId,
        templateId: input.templateId,
        topicId: input.topicId,
        spec: input.spec,
        seed: input.seed,
        wrongAnswer: input.userAnswer,
      });
    } else if (input.isFollowUp) {
      await (await getDb())
        .update(mistakes)
        .set({ resolved: true, resolvedAt: new Date() })
        .where(and(eq(mistakes.learnerId, input.learnerId), eq(mistakes.templateId, input.templateId), eq(mistakes.resolved, false)));
    }
  } catch {
    // Без БД результат проверки всё равно возвращается — историю просто не сохраняем.
  }
}

export interface TopicStat {
  topicId: string;
  title: string;
  specRange: string;
  total: number;
  correct: number;
  accuracy: number;
}

export interface StatsPayload {
  totalAttempts: number;
  totalCorrect: number;
  accuracy: number;
  streak: number;
  topics: TopicStat[];
  needsWork: TopicStat[];
  unresolved: { templateId: string; title: string; topicId: string; spec: number; count: number }[];
  recentExams: {
    id: number;
    primaryScore: number;
    maxScore: number;
    grade: number;
    createdAt: string | null;
    totalItems: number;
  }[];
}

const EMPTY_STATS: StatsPayload = {
  totalAttempts: 0,
  totalCorrect: 0,
  accuracy: 0,
  streak: 0,
  topics: [],
  needsWork: [],
  unresolved: [],
  recentExams: [],
};

export async function getStats(learnerId: string): Promise<StatsPayload> {
  try {
    return await loadStats(learnerId);
  } catch {
    // БД недоступна — отдаём пустую статистику, а не ошибку.
    return EMPTY_STATS;
  }
}

async function loadStats(learnerId: string): Promise<StatsPayload> {
  const rows = await (await getDb())
    .select({
      topicId: attempts.topicId,
      total: sql<number>`count(*)::int`,
      correct: sql<number>`sum(case when ${attempts.isCorrect} then 1 else 0 end)::int`,
    })
    .from(attempts)
    .where(eq(attempts.learnerId, learnerId))
    .groupBy(attempts.topicId);

  const topics: TopicStat[] = rows.map((row) => {
    const topic = topicById(row.topicId);
    const total = Number(row.total ?? 0);
    const correct = Number(row.correct ?? 0);
    return {
      topicId: row.topicId,
      title: topic.title,
      specRange: topic.specRange,
      total,
      correct,
      accuracy: total ? Math.round((correct / total) * 100) : 0,
    };
  });
  topics.sort((a, b) => b.total - a.total);

  const unresolvedRows = await (await getDb())
    .select({
      templateId: mistakes.templateId,
      spec: mistakes.spec,
      topicId: mistakes.topicId,
      count: sql<number>`count(*)::int`,
    })
    .from(mistakes)
    .where(and(eq(mistakes.learnerId, learnerId), eq(mistakes.resolved, false)))
    .groupBy(mistakes.templateId, mistakes.spec, mistakes.topicId);

  const unresolved = unresolvedRows
    .map((row) => ({
      templateId: row.templateId,
      title: templateById(row.templateId)?.title ?? row.templateId,
      topicId: row.topicId,
      spec: row.spec,
      count: Number(row.count ?? 0),
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 12);

  const exams = await (await getDb())
    .select({
      id: examRuns.id,
      primaryScore: examRuns.primaryScore,
      maxScore: examRuns.maxScore,
      grade: examRuns.grade,
      totalItems: examRuns.totalItems,
      createdAt: examRuns.createdAt,
    })
    .from(examRuns)
    .where(eq(examRuns.learnerId, learnerId))
    .orderBy(desc(examRuns.id))
    .limit(8);

  const ordered = await (await getDb())
    .select({ isCorrect: attempts.isCorrect, createdAt: attempts.createdAt })
    .from(attempts)
    .where(eq(attempts.learnerId, learnerId))
    .orderBy(desc(attempts.id))
    .limit(60);

  let streak = 0;
  for (const row of ordered) {
    if (row.isCorrect) streak++;
    else break;
  }

  const totalAttempts = topics.reduce((sum, t) => sum + t.total, 0);
  const totalCorrect = topics.reduce((sum, t) => sum + t.correct, 0);

  return {
    totalAttempts,
    totalCorrect,
    accuracy: totalAttempts ? Math.round((totalCorrect / totalAttempts) * 100) : 0,
    streak,
    topics,
    needsWork: topics.filter((t) => t.total >= 2 && t.accuracy < 70).sort((a, b) => a.accuracy - b.accuracy),
    unresolved,
    recentExams: exams.map((e) => ({
      id: e.id,
      primaryScore: e.primaryScore,
      maxScore: e.maxScore,
      grade: e.grade,
      totalItems: e.totalItems,
      createdAt: e.createdAt ? e.createdAt.toISOString() : null,
    })),
  };
}

/** Выбор шаблона для следующего задания. */
export function pickTemplate(opts: {
  topicId?: string;
  spec?: number;
  mode: string;
  weakTemplateIds?: string[];
}): TaskTemplate | null {
  let pool = TEMPLATES;
  if (opts.topicId) pool = pool.filter((t) => t.topicId === opts.topicId);
  if (opts.spec) pool = pool.filter((t) => t.spec === opts.spec);
  if (opts.mode === "fix" && opts.weakTemplateIds && opts.weakTemplateIds.length > 0) {
    const weak = pool.filter((t) => opts.weakTemplateIds!.includes(t.id));
    if (weak.length > 0) pool = weak;
  }
  if (pool.length === 0) return null;
  return pool[Math.floor(Math.random() * pool.length)]!;
}

export async function weakTemplateIds(learnerId: string): Promise<string[]> {
  try {
    const rows = await (await getDb())
      .select({ templateId: mistakes.templateId, count: sql<number>`count(*)::int` })
      .from(mistakes)
      .where(and(eq(mistakes.learnerId, learnerId), eq(mistakes.resolved, false)))
      .groupBy(mistakes.templateId);
    return rows.filter((r) => Number(r.count ?? 0) > 0).map((r) => r.templateId);
  } catch {
    return [];
  }
}
