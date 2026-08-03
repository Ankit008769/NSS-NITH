import "server-only";

import { cache } from "react";

import type { Achievement, Faq, HeroSlide, StatCounter } from "@/content/types";

import { fromSource } from "./base";
import { toAchievement, toHeroSlide, toStat } from "./mappers";
import { withMedia } from "./queries";

export const getHeroSlides = cache(async (): Promise<HeroSlide[]> => {
  return fromSource(
    async (db) => {
      const rows = await db.heroSlide.findMany({
        where: { isActive: true },
        include: withMedia,
        orderBy: { order: "asc" },
      });
      return rows.map(toHeroSlide);
    },
    (snapshot) => snapshot.heroSlides,
  );
});

export const getStats = cache(async (): Promise<StatCounter[]> => {
  return fromSource(
    async (db) => {
      const rows = await db.statCounter.findMany({
        where: { isActive: true },
        orderBy: { order: "asc" },
      });
      return rows.map(toStat);
    },
    (snapshot) => snapshot.stats,
  );
});

export const getAchievements = cache(async (): Promise<Achievement[]> => {
  return fromSource(
    async (db) => {
      const rows = await db.achievement.findMany({
        where: { isActive: true },
        include: withMedia,
        orderBy: { order: "asc" },
      });
      return rows.map(toAchievement);
    },
    (snapshot) => snapshot.achievements,
  );
});

export const getFaqs = cache(async (): Promise<Faq[]> => {
  return fromSource(
    async (db) =>
      db.faq.findMany({
        where: { isActive: true },
        orderBy: { order: "asc" },
        select: { question: true, answer: true },
      }),
    (snapshot) => snapshot.faqs,
  );
});
