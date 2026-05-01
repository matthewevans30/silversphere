CREATE TABLE IF NOT EXISTS "LeadSearchRun" (
  "id" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "source" TEXT NOT NULL,
  "industry" TEXT NOT NULL,
  "location" TEXT NOT NULL,
  "zipCode" TEXT,
  "query" TEXT NOT NULL,
  "pageOffset" INTEGER NOT NULL DEFAULT 0,
  "status" TEXT NOT NULL DEFAULT 'queued',
  "resultCount" INTEGER NOT NULL DEFAULT 0,
  "duplicateCount" INTEGER NOT NULL DEFAULT 0,
  "error" TEXT,
  "meta" JSONB,
  CONSTRAINT "LeadSearchRun_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "LeadBusiness" (
  "id" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "source" TEXT NOT NULL,
  "sourceId" TEXT,
  "businessKey" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "category" TEXT,
  "industry" TEXT,
  "address" TEXT,
  "city" TEXT,
  "state" TEXT,
  "zipCode" TEXT,
  "latitude" DOUBLE PRECISION,
  "longitude" DOUBLE PRECISION,
  "phone" TEXT,
  "websiteUrl" TEXT,
  "websiteDomain" TEXT,
  "rating" DOUBLE PRECISION,
  "reviewCount" INTEGER,
  "status" TEXT NOT NULL DEFAULT 'discovered',
  "lastSeenAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "searchRunId" TEXT,
  "raw" JSONB,
  CONSTRAINT "LeadBusiness_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "LeadWebsiteAudit" (
  "id" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "businessId" TEXT NOT NULL,
  "model" TEXT,
  "fitScore" INTEGER,
  "websiteScore" INTEGER,
  "priority" TEXT,
  "confidence" DOUBLE PRECISION,
  "recommendedOffer" TEXT,
  "outreachAngle" TEXT,
  "reasoningSummary" TEXT,
  "problems" JSONB,
  "pageSignals" JSONB,
  "auditJson" JSONB,
  CONSTRAINT "LeadWebsiteAudit_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "LeadOutreachDraft" (
  "id" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "businessId" TEXT NOT NULL,
  "auditId" TEXT,
  "channel" TEXT NOT NULL DEFAULT 'email',
  "subject" TEXT,
  "body" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'draft',
  "approvedAt" TIMESTAMP(3),
  "sentAt" TIMESTAMP(3),
  "meta" JSONB,
  CONSTRAINT "LeadOutreachDraft_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "LeadSearchRun_source_query_pageOffset_key" ON "LeadSearchRun"("source", "query", "pageOffset");
CREATE INDEX IF NOT EXISTS "LeadSearchRun_status_idx" ON "LeadSearchRun"("status");
CREATE INDEX IF NOT EXISTS "LeadSearchRun_industry_zipCode_idx" ON "LeadSearchRun"("industry", "zipCode");
CREATE INDEX IF NOT EXISTS "LeadSearchRun_createdAt_idx" ON "LeadSearchRun"("createdAt");

CREATE UNIQUE INDEX IF NOT EXISTS "LeadBusiness_businessKey_key" ON "LeadBusiness"("businessKey");
CREATE UNIQUE INDEX IF NOT EXISTS "LeadBusiness_source_sourceId_key" ON "LeadBusiness"("source", "sourceId");
CREATE INDEX IF NOT EXISTS "LeadBusiness_status_idx" ON "LeadBusiness"("status");
CREATE INDEX IF NOT EXISTS "LeadBusiness_industry_zipCode_idx" ON "LeadBusiness"("industry", "zipCode");
CREATE INDEX IF NOT EXISTS "LeadBusiness_websiteDomain_idx" ON "LeadBusiness"("websiteDomain");
CREATE INDEX IF NOT EXISTS "LeadBusiness_createdAt_idx" ON "LeadBusiness"("createdAt");

CREATE INDEX IF NOT EXISTS "LeadWebsiteAudit_businessId_idx" ON "LeadWebsiteAudit"("businessId");
CREATE INDEX IF NOT EXISTS "LeadWebsiteAudit_fitScore_idx" ON "LeadWebsiteAudit"("fitScore");
CREATE INDEX IF NOT EXISTS "LeadWebsiteAudit_websiteScore_idx" ON "LeadWebsiteAudit"("websiteScore");
CREATE INDEX IF NOT EXISTS "LeadWebsiteAudit_priority_idx" ON "LeadWebsiteAudit"("priority");
CREATE INDEX IF NOT EXISTS "LeadWebsiteAudit_createdAt_idx" ON "LeadWebsiteAudit"("createdAt");

CREATE INDEX IF NOT EXISTS "LeadOutreachDraft_businessId_idx" ON "LeadOutreachDraft"("businessId");
CREATE INDEX IF NOT EXISTS "LeadOutreachDraft_auditId_idx" ON "LeadOutreachDraft"("auditId");
CREATE INDEX IF NOT EXISTS "LeadOutreachDraft_channel_status_idx" ON "LeadOutreachDraft"("channel", "status");
CREATE INDEX IF NOT EXISTS "LeadOutreachDraft_createdAt_idx" ON "LeadOutreachDraft"("createdAt");

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'LeadBusiness_searchRunId_fkey'
  ) THEN
    ALTER TABLE "LeadBusiness"
    ADD CONSTRAINT "LeadBusiness_searchRunId_fkey"
    FOREIGN KEY ("searchRunId") REFERENCES "LeadSearchRun"("id")
    ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'LeadWebsiteAudit_businessId_fkey'
  ) THEN
    ALTER TABLE "LeadWebsiteAudit"
    ADD CONSTRAINT "LeadWebsiteAudit_businessId_fkey"
    FOREIGN KEY ("businessId") REFERENCES "LeadBusiness"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'LeadOutreachDraft_businessId_fkey'
  ) THEN
    ALTER TABLE "LeadOutreachDraft"
    ADD CONSTRAINT "LeadOutreachDraft_businessId_fkey"
    FOREIGN KEY ("businessId") REFERENCES "LeadBusiness"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END
$$;
