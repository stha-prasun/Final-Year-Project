-- AlterEnum
ALTER TYPE "PageElementType" ADD VALUE 'collection';

-- AlterTable
ALTER TABLE "page_elements" ADD COLUMN     "columns" INTEGER,
ADD COLUMN     "contentTypeId" TEXT,
ADD COLUMN     "layout" TEXT,
ADD COLUMN     "limit" INTEGER;
