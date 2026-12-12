-- CreateEnum
CREATE TYPE "PageStatus" AS ENUM ('draft', 'published');

-- CreateEnum
CREATE TYPE "PageElementType" AS ENUM ('heading', 'text', 'button', 'box', 'image');

-- CreateTable
CREATE TABLE "pages" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "metaTitle" TEXT NOT NULL DEFAULT '',
    "metaDescription" TEXT NOT NULL DEFAULT '',
    "status" "PageStatus" NOT NULL DEFAULT 'draft',
    "noindex" BOOLEAN NOT NULL DEFAULT false,
    "canvasWidth" INTEGER NOT NULL DEFAULT 1280,
    "canvasHeight" INTEGER NOT NULL DEFAULT 1100,
    "canvasBackground" TEXT NOT NULL DEFAULT '#FFFFFF',
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "pages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "page_elements" (
    "id" TEXT NOT NULL,
    "pageId" TEXT NOT NULL,
    "type" "PageElementType" NOT NULL,
    "text" TEXT NOT NULL DEFAULT '',
    "x" INTEGER NOT NULL DEFAULT 0,
    "y" INTEGER NOT NULL DEFAULT 0,
    "width" INTEGER NOT NULL,
    "height" INTEGER NOT NULL,
    "backgroundColor" TEXT,
    "textColor" TEXT,
    "borderColor" TEXT,
    "borderWidth" INTEGER,
    "cornerRadius" INTEGER,
    "src" TEXT,
    "alt" TEXT,
    "href" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "page_elements_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "pages_slug_key" ON "pages"("slug");

-- CreateIndex
CREATE INDEX "pages_status_idx" ON "pages"("status");

-- CreateIndex
CREATE INDEX "pages_updatedAt_idx" ON "pages"("updatedAt");

-- CreateIndex
CREATE INDEX "page_elements_pageId_idx" ON "page_elements"("pageId");

-- AddForeignKey
ALTER TABLE "page_elements" ADD CONSTRAINT "page_elements_pageId_fkey" FOREIGN KEY ("pageId") REFERENCES "pages"("id") ON DELETE CASCADE ON UPDATE CASCADE;
