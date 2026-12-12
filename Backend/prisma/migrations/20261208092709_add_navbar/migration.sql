-- CreateEnum
CREATE TYPE "NavbarItemType" AS ENUM ('LINK', 'DROPDOWN', 'BUTTON');

-- CreateTable
CREATE TABLE "navbars" (
    "id" TEXT NOT NULL DEFAULT 'main',
    "brand" TEXT NOT NULL DEFAULT 'Tvashta',
    "logo" TEXT NOT NULL DEFAULT '',
    "align" TEXT NOT NULL DEFAULT 'flex-end',
    "bg" TEXT NOT NULL DEFAULT '#ffffff',
    "fg" TEXT NOT NULL DEFAULT '#1f2b26',
    "accent" TEXT NOT NULL DEFAULT '#fac461',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "navbars_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "navbar_items" (
    "id" TEXT NOT NULL,
    "navbarId" TEXT NOT NULL,
    "clientId" INTEGER NOT NULL,
    "type" "NavbarItemType" NOT NULL,
    "label" TEXT NOT NULL,
    "url" TEXT,
    "sortOrder" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "navbar_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "navbar_item_children" (
    "id" TEXT NOT NULL,
    "itemId" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "navbar_item_children_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "navbar_items_navbarId_sortOrder_idx" ON "navbar_items"("navbarId", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "navbar_items_navbarId_clientId_key" ON "navbar_items"("navbarId", "clientId");

-- CreateIndex
CREATE INDEX "navbar_item_children_itemId_sortOrder_idx" ON "navbar_item_children"("itemId", "sortOrder");

-- AddForeignKey
ALTER TABLE "navbar_items" ADD CONSTRAINT "navbar_items_navbarId_fkey" FOREIGN KEY ("navbarId") REFERENCES "navbars"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "navbar_item_children" ADD CONSTRAINT "navbar_item_children_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "navbar_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;
