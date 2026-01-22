-- RedefineTables
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Recipient" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "group" TEXT NOT NULL DEFAULT 'Extended Family'
);
INSERT INTO "new_Recipient" ("id", "name") SELECT "id", "name" FROM "Recipient";
DROP TABLE "Recipient";
ALTER TABLE "new_Recipient" RENAME TO "Recipient";
PRAGMA foreign_key_check;
PRAGMA foreign_keys=ON;
