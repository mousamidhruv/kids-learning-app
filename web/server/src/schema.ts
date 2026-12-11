// Drizzle schema for this space: one progress table recording, per child
// profile ("daughter" | "son"), which learning items they have practiced
// and the best star count (0-3) earned for each.

import { integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

export const settings = sqliteTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
});

export const progress = sqliteTable(
  "progress",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    child: text("child").notNull(),
    itemKey: text("item_key").notNull(),
    stars: integer("stars").notNull().default(0),
    practicedAt: integer("practiced_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (t) => [uniqueIndex("progress_child_item").on(t.child, t.itemKey)],
);
