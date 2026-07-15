-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Question" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "text" TEXT NOT NULL,
    "optionA" TEXT NOT NULL,
    "optionB" TEXT NOT NULL,
    "optionC" TEXT NOT NULL,
    "optionD" TEXT NOT NULL,
    "correctOption" TEXT NOT NULL,
    "sport" TEXT NOT NULL DEFAULT 'General',
    "category" TEXT NOT NULL DEFAULT 'General',
    "points" INTEGER NOT NULL DEFAULT 10
);
INSERT INTO "new_Question" ("category", "correctOption", "id", "optionA", "optionB", "optionC", "optionD", "points", "text") SELECT "category", "correctOption", "id", "optionA", "optionB", "optionC", "optionD", "points", "text" FROM "Question";
DROP TABLE "Question";
ALTER TABLE "new_Question" RENAME TO "Question";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
