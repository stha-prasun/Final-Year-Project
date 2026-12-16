-- CreateEnum
CREATE TYPE "ContentEntryStatus" AS ENUM ('draft', 'published');

-- CreateEnum
CREATE TYPE "ContentFieldType" AS ENUM ('text', 'textarea', 'richtext', 'number', 'date', 'boolean', 'select', 'email', 'url', 'image');

-- CreateTable
CREATE TABLE "content_types" (
    "id" TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "content_types_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "content_fields" (
    "id" TEXT NOT NULL,
    "contentTypeId" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "type" "ContentFieldType" NOT NULL,
    "required" BOOLEAN NOT NULL DEFAULT false,
    "options" JSONB,
    "sortOrder" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "content_fields_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "content_entries" (
    "id" TEXT NOT NULL,
    "contentTypeId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "status" "ContentEntryStatus" NOT NULL DEFAULT 'draft',
    "data" JSONB NOT NULL,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "content_entries_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "content_types_ownerId_idx" ON "content_types"("ownerId");

-- CreateIndex
CREATE UNIQUE INDEX "content_types_ownerId_slug_key" ON "content_types"("ownerId", "slug");

-- CreateIndex
CREATE INDEX "content_fields_contentTypeId_sortOrder_idx" ON "content_fields"("contentTypeId", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "content_fields_contentTypeId_slug_key" ON "content_fields"("contentTypeId", "slug");

-- CreateIndex
CREATE INDEX "content_entries_contentTypeId_status_idx" ON "content_entries"("contentTypeId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "content_entries_contentTypeId_slug_key" ON "content_entries"("contentTypeId", "slug");

-- AddForeignKey
ALTER TABLE "content_types" ADD CONSTRAINT "content_types_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "content_fields" ADD CONSTRAINT "content_fields_contentTypeId_fkey" FOREIGN KEY ("contentTypeId") REFERENCES "content_types"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "content_entries" ADD CONSTRAINT "content_entries_contentTypeId_fkey" FOREIGN KEY ("contentTypeId") REFERENCES "content_types"("id") ON DELETE CASCADE ON UPDATE CASCADE;
