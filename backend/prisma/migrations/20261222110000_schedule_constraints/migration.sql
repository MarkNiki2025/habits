CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE UNIQUE INDEX "HabitScheduleVersion_habitId_current_key"
ON "HabitScheduleVersion" ("habitId")
WHERE "effectiveTo" IS NULL;

ALTER TABLE "HabitScheduleVersion"
ADD CONSTRAINT "HabitScheduleVersion_non_overlapping"
EXCLUDE USING gist (
    "habitId" WITH =,
    daterange(
        "effectiveFrom",
        COALESCE("effectiveTo" + 1, 'infinity'::date),
        '[)'
    ) WITH &&
);
