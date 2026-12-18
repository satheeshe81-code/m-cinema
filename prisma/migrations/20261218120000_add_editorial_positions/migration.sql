ALTER TABLE "Article" ADD COLUMN "topPickOrder" INTEGER, ADD COLUMN "trendingOrder" INTEGER;
ALTER TABLE "Article" ADD COLUMN "socialTitle" TEXT, ADD COLUMN "socialCaption" TEXT, ADD COLUMN "socialTags" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];
