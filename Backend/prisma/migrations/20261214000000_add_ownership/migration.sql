-- AlterTable
ALTER TABLE "pages" ADD COLUMN "ownerId" TEXT;

-- AlterTable
ALTER TABLE "navbars" ADD COLUMN "ownerId" TEXT;

-- Backfill existing rows to the oldest user (the seeded admin).
UPDATE "pages"
SET "ownerId" = (SELECT "id" FROM "users" ORDER BY "createdAt" ASC LIMIT 1)
WHERE "ownerId" IS NULL;

UPDATE "navbars"
SET "ownerId" = (SELECT "id" FROM "users" ORDER BY "createdAt" ASC LIMIT 1)
WHERE "ownerId" IS NULL;

-- Enforce ownership.
ALTER TABLE "pages" ALTER COLUMN "ownerId" SET NOT NULL;

ALTER TABLE "navbars" ALTER COLUMN "ownerId" SET NOT NULL;

-- Per-owner slug uniqueness replaces the global unique slug.
DROP INDEX "pages_slug_key";

CREATE UNIQUE INDEX "pages_ownerId_slug_key" ON "pages"("ownerId", "slug");

CREATE INDEX "pages_ownerId_idx" ON "pages"("ownerId");

CREATE UNIQUE INDEX "navbars_ownerId_key" ON "navbars"("ownerId");

-- Navbars are now per user; new rows use generated ids.
ALTER TABLE "navbars" ALTER COLUMN "id" DROP DEFAULT;

-- AddForeignKey
ALTER TABLE "pages" ADD CONSTRAINT "pages_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "navbars" ADD CONSTRAINT "navbars_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
