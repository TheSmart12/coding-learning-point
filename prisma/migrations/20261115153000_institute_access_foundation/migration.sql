-- Additive migration: existing courses stay PUBLIC_FREE; no premium content is exposed by default.
ALTER TABLE "Course" ADD COLUMN "accessPolicy" TEXT NOT NULL DEFAULT 'PUBLIC_FREE';
ALTER TABLE "Lesson" ADD COLUMN "isFreePreview" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "Course" ADD CONSTRAINT "Course_accessPolicy_check" CHECK ("accessPolicy" IN ('PUBLIC_FREE','INSTITUTE_PREMIUM','INDIVIDUAL_PAID'));
CREATE TABLE "Organization" ("id" TEXT PRIMARY KEY, "name" TEXT NOT NULL, "slug" TEXT NOT NULL UNIQUE, "isActive" BOOLEAN NOT NULL DEFAULT true, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE "OrganizationMembership" ("id" TEXT PRIMARY KEY, "organizationId" TEXT NOT NULL REFERENCES "Organization"("id") ON DELETE CASCADE, "userId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE, "role" TEXT NOT NULL DEFAULT 'STUDENT', "isActive" BOOLEAN NOT NULL DEFAULT true, CONSTRAINT "OrganizationMembership_role_check" CHECK ("role" IN ('OWNER','INSTRUCTOR','STUDENT')));
CREATE UNIQUE INDEX "OrganizationMembership_organizationId_userId_key" ON "OrganizationMembership"("organizationId","userId");
CREATE INDEX "OrganizationMembership_userId_isActive_idx" ON "OrganizationMembership"("userId","isActive");
CREATE TABLE "OrganizationCourseGrant" ("id" TEXT PRIMARY KEY, "organizationId" TEXT NOT NULL REFERENCES "Organization"("id") ON DELETE CASCADE, "courseId" TEXT NOT NULL REFERENCES "Course"("id") ON DELETE CASCADE, "isActive" BOOLEAN NOT NULL DEFAULT true);
CREATE UNIQUE INDEX "OrganizationCourseGrant_organizationId_courseId_key" ON "OrganizationCourseGrant"("organizationId","courseId");
CREATE INDEX "OrganizationCourseGrant_courseId_isActive_idx" ON "OrganizationCourseGrant"("courseId","isActive");
CREATE TABLE "CourseEntitlement" ("id" TEXT PRIMARY KEY, "userId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE, "courseId" TEXT NOT NULL REFERENCES "Course"("id") ON DELETE CASCADE, "isActive" BOOLEAN NOT NULL DEFAULT true, "expiresAt" TIMESTAMP(3));
CREATE UNIQUE INDEX "CourseEntitlement_userId_courseId_key" ON "CourseEntitlement"("userId","courseId");
