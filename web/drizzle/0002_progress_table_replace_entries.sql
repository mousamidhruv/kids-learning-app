DROP TABLE entry_details;
--> statement-breakpoint
DROP TABLE entries;
--> statement-breakpoint
CREATE TABLE progress (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  child TEXT NOT NULL,
  item_key TEXT NOT NULL,
  stars INTEGER NOT NULL DEFAULT 0,
  practiced_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX progress_child_item ON progress (child, item_key);
