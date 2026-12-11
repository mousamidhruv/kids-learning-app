// Actions for the Kids Learning App. All learning content (letters, words,
// pictures, recorded audio) is fixed at build time and ships with the
// client; the server only stores each child's practice progress and stars.

import { defineAction, z, type ActionsModule, type Ctx } from "@hatch/space-sdk";
import { and, eq, sql } from "drizzle-orm";
import * as schema from "./schema";

const pinSchema = z.string().regex(/^\d{4,6}$/, "PIN must be 4-6 digits");

async function hashPin(pin: string): Promise<string> {
  const data = new TextEncoder().encode(`kids-learning-app:${pin}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function getSetting(ctx: Ctx, key: string): Promise<string | null> {
  const db = ctx.db<typeof schema>();
  const rows = await db.select().from(schema.settings).where(eq(schema.settings.key, key));
  return rows[0]?.value ?? null;
}

async function setSetting(ctx: Ctx, key: string, value: string): Promise<void> {
  const db = ctx.db<typeof schema>();
  await db
    .insert(schema.settings)
    .values({ key, value })
    .onConflictDoUpdate({ target: schema.settings.key, set: { value } });
}

async function pinMatches(ctx: Ctx, pin: string): Promise<boolean> {
  const stored = await getSetting(ctx, "parent_pin_hash");
  return stored !== null && stored === (await hashPin(pin));
}

const childEnum = z.enum(["daughter", "son"]);

const progressItem = z.object({
  itemKey: z.string(),
  stars: z.number(),
  practicedAt: z.string(),
});

export const Actions = {
  getProgress: defineAction({
    description:
      "Returns one child's practiced items with their best star counts, plus the child's total stars.",
    request: z.object({ child: childEnum }),
    response: z.object({
      items: z.array(progressItem),
      totalStars: z.number(),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.progress)
        .where(eq(schema.progress.child, args.child));
      return {
        items: rows.map((r) => ({
          itemKey: r.itemKey,
          stars: r.stars,
          practicedAt: r.practicedAt.toISOString(),
        })),
        totalStars: rows.reduce((sum, r) => sum + r.stars, 0),
      };
    },
  }),

  markPracticed: defineAction({
    description:
      "Records that a child practiced one learning item, keeping the best star count earned for it (0-3).",
    request: z.object({
      child: childEnum,
      itemKey: z.string().min(1).max(120),
      stars: z.number().int().min(0).max(3),
    }),
    response: z.object({ ok: z.literal(true), totalStars: z.number() }),
    async handler(ctx, args): Promise<{ ok: true; totalStars: number }> {
      const db = ctx.db<typeof schema>();
      await db
        .insert(schema.progress)
        .values({ child: args.child, itemKey: args.itemKey, stars: args.stars })
        .onConflictDoUpdate({
          target: [schema.progress.child, schema.progress.itemKey],
          set: {
            stars: sql`max(${schema.progress.stars}, ${args.stars})`,
            practicedAt: new Date(),
          },
        });
      const rows = await db
        .select({ total: sql<number>`coalesce(sum(${schema.progress.stars}), 0)` })
        .from(schema.progress)
        .where(eq(schema.progress.child, args.child));
      ctx.invalidateQueries();
      return { ok: true, totalStars: rows[0]?.total ?? 0 };
    },
  }),

  resetProgress: defineAction({
    description:
      "Clears all saved practice progress and stars for one child (parent control; requires the parent PIN).",
    request: z.object({ child: childEnum, pin: pinSchema }),
    response: z.object({ ok: z.literal(true) }),
    async handler(ctx, args): Promise<{ ok: true }> {
      if (!(await pinMatches(ctx, args.pin))) {
        throw new Error("Wrong PIN.");
      }
      const db = ctx.db<typeof schema>();
      await db
        .delete(schema.progress)
        .where(and(eq(schema.progress.child, args.child)));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  getParentSettings: defineAction({
    description:
      "Returns whether a parent PIN has been set and the current screen-time limit in minutes (0 = no limit). Never returns the PIN or its hash.",
    request: z.object({}),
    response: z.object({ pinSet: z.boolean(), screenTimeMinutes: z.number() }),
    async handler(ctx) {
      const pin = await getSetting(ctx, "parent_pin_hash");
      const limit = await getSetting(ctx, "screen_time_minutes");
      return {
        pinSet: pin !== null,
        screenTimeMinutes: limit ? Number.parseInt(limit, 10) || 0 : 0,
      };
    },
  }),

  setParentPin: defineAction({
    description:
      "Sets the parent PIN on first use; fails if a PIN already exists (use changeParentPin then).",
    request: z.object({ pin: pinSchema }),
    response: z.object({ ok: z.literal(true) }),
    async handler(ctx, args): Promise<{ ok: true }> {
      const existing = await getSetting(ctx, "parent_pin_hash");
      if (existing !== null) {
        throw new Error("A PIN is already set.");
      }
      await setSetting(ctx, "parent_pin_hash", await hashPin(args.pin));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  verifyParentPin: defineAction({
    description: "Checks a parent PIN against the stored one without changing anything.",
    request: z.object({ pin: pinSchema }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      return { ok: await pinMatches(ctx, args.pin) };
    },
  }),

  changeParentPin: defineAction({
    description: "Changes the parent PIN; requires the current PIN.",
    request: z.object({ currentPin: pinSchema, newPin: pinSchema }),
    response: z.object({ ok: z.literal(true) }),
    async handler(ctx, args): Promise<{ ok: true }> {
      if (!(await pinMatches(ctx, args.currentPin))) {
        throw new Error("Wrong PIN.");
      }
      await setSetting(ctx, "parent_pin_hash", await hashPin(args.newPin));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  setScreenTime: defineAction({
    description:
      "Sets the daily screen-time limit in minutes (0 = no limit); requires the parent PIN.",
    request: z.object({
      pin: pinSchema,
      minutes: z.number().int().min(0).max(240),
    }),
    response: z.object({ ok: z.literal(true) }),
    async handler(ctx, args): Promise<{ ok: true }> {
      if (!(await pinMatches(ctx, args.pin))) {
        throw new Error("Wrong PIN.");
      }
      await setSetting(ctx, "screen_time_minutes", String(args.minutes));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),
} satisfies ActionsModule;
