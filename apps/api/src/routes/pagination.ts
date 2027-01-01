import { desc, sql, type SQL } from "drizzle-orm";
import type { PgColumn } from "drizzle-orm/pg-core";
import { z } from "zod";

const defaultPageSize = 30;
const maxPageSize = 100;
const cursorSeparator = "|";

export const cursorPartsSchema = z
  .base64url()
  .transform((cursor) => Buffer.from(cursor, "base64url").toString().split(cursorSeparator));

export const cursorTimestampSchema = z.iso.datetime({ precision: 6 });

const cursorSchema = cursorPartsSchema
  .pipe(z.tuple([z.enum(["pinned", "unpinned"]), cursorTimestampSchema, z.uuid()]))
  .transform(([pinned, createdAt, id]) => ({ pinned: pinned === "pinned", createdAt, id }));

export const pageQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(maxPageSize).default(defaultPageSize),
  cursor: cursorSchema.optional(),
});

type Cursor = z.infer<typeof cursorSchema>;

interface PageColumns {
  id: PgColumn;
  pinned: PgColumn | SQL;
  createdAt: PgColumn;
}

export function pageOrder({ id, pinned, createdAt }: PageColumns) {
  return [desc(pinned), desc(createdAt), desc(id)];
}

// The cursor keeps the full microsecond precision of Postgres, which a JavaScript Date would lose.
export function cursorTimestamp(column: PgColumn) {
  return sql<string>`to_char(${column} at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"')`;
}

export function afterCursor({ id, pinned, createdAt }: PageColumns, cursor: Cursor | undefined) {
  if (!cursor) return undefined;
  return sql`(${pinned}, ${createdAt}, ${id}) < (${cursor.pinned}, ${cursor.createdAt}::timestamptz, ${cursor.id}::uuid)` as SQL;
}

interface PageRow {
  id: string;
  pinned: boolean;
  createdAt: Date;
  cursorCreatedAt: string;
}

export function toPage<Row extends PageRow>(rows: Row[], limit: number) {
  const pageRows = rows.slice(0, limit);
  const lastRow = pageRows.at(-1);

  return {
    items: pageRows.map(({ cursorCreatedAt: _cursorCreatedAt, createdAt, ...row }) => ({
      ...row,
      createdAt: createdAt.toISOString(),
    })),
    nextCursor:
      rows.length > limit && lastRow
        ? encodeCursor([
            lastRow.pinned ? "pinned" : "unpinned",
            lastRow.cursorCreatedAt,
            lastRow.id,
          ])
        : null,
  };
}

export function encodeCursor(parts: string[]) {
  return Buffer.from(parts.join(cursorSeparator)).toString("base64url");
}
