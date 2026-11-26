CREATE UNIQUE INDEX "Module_courseId_order_key"
ON "Module"("courseId", "order");

CREATE UNIQUE INDEX "Lesson_moduleId_order_key"
ON "Lesson"("moduleId", "order");