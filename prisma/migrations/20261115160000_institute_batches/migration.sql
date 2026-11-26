CREATE TABLE "InstituteBatch" (
    "id" TEXT NOT NULL, "organizationId" TEXT NOT NULL, "name" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "InstituteBatch_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "InstituteBatchMembership" (
    "id" TEXT NOT NULL, "batchId" TEXT NOT NULL, "organizationMembershipId" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    CONSTRAINT "InstituteBatchMembership_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "InstituteBatch_organizationId_name_key" ON "InstituteBatch"("organizationId", "name");
CREATE UNIQUE INDEX "InstituteBatchMembership_batchId_organizationMembershipId_key" ON "InstituteBatchMembership"("batchId", "organizationMembershipId");
ALTER TABLE "InstituteBatch" ADD CONSTRAINT "InstituteBatch_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "InstituteBatchMembership" ADD CONSTRAINT "InstituteBatchMembership_batchId_fkey" FOREIGN KEY ("batchId") REFERENCES "InstituteBatch"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "InstituteBatchMembership" ADD CONSTRAINT "InstituteBatchMembership_organizationMembershipId_fkey" FOREIGN KEY ("organizationMembershipId") REFERENCES "OrganizationMembership"("id") ON DELETE CASCADE ON UPDATE CASCADE;
