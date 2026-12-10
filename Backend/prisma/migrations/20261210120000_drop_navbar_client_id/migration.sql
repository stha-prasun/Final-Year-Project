-- DropIndex
DROP INDEX "navbar_items_navbarId_clientId_key";

-- AlterTable
ALTER TABLE "navbar_items" DROP COLUMN "clientId";
