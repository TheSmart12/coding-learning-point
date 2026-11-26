import type { LearningCourse } from "./career-courses";

export const OOP_FOUNDATIONS: LearningCourse = {
  "id": "java-oop-foundations",
  "title": "Java OOP \u2014 objects, contracts and a progress-tracker capstone",
  "track": "BACKEND",
  "level": "Beginner to intermediate",
  "why": "Start with Java variables, methods and conditionals. Complete eight ordered lessons with runnable Java examples, predicted output, debugging exercises and a capstone. Use Java 17 or later. Plan multiple practice sessions and complete each checkpoint before continuing.",
  "source": "https://dev.java/learn/language/oop/",
  "lessons": [
    {
      "title": "OOP foundations \u2014 model state, behavior and invariants",
      "concept": "Prerequisites: Java variables, methods, conditionals and compiling a class. Object-oriented programming groups related state and operations into objects. Start with a concrete requirement: a learning account records completed lessons, and its completion count must never be negative. The count is state. Completing a lesson is behavior. A rule that must remain true after every operation is an invariant. A class defines the fields and methods for a kind of object; each instance owns its instance fields. Designing a class begins by deciding which rules it must enforce. A useful object has a clear responsibility. Putting every feature into a PlatformManager class creates dependencies that make changes difficult to test. By the end of this lesson, explain why a method that controls changes is useful and identify state and behavior in a new requirement.",
      "example": "public class Main {\n  static class LearningAccount {\n    private int completed;\n    void completeLesson() { completed++; }\n    int completedCount() { return completed; }\n  }\n  public static void main(String[] args) {\n    LearningAccount first = new LearningAccount();\n    LearningAccount second = new LearningAccount();\n    first.completeLesson();\n    System.out.println(first.completedCount()); // 1\n    System.out.println(second.completedCount()); // 0\n  }\n}",
      "walkthrough": "Save this program as Main.java. Run javac Main.java, then java Main. Creating first initializes its count to zero. Creating second creates a different object with a separate count. Calling first.completeLesson changes only the first object. The output is 1 followed by 0. The method still permits duplicate lesson completions because this simple model stores only a count; a later exercise adds lesson identity to enforce that stronger rule.",
      "exercise": "Design a BookLoan with a book identifier and returned flag. Identify two allowed operations and the invariant that a loan cannot be returned twice.",
      "solutionHint": "Keep state private. A returnBook method checks the flag before changing it. Test a first return and a repeated return explicitly."
    },
    {
      "title": "Objects and references \u2014 assignment does not copy an object",
      "concept": "A variable of a reference type holds a reference to an object. Assigning one reference variable to another copies the reference value. Both variables can then refer to the same object. A new expression creates a distinct object. This distinction explains why modifying an object through one variable can be visible through another. Java passes arguments by value, including reference values. A method can mutate an object reached through a copied reference, but assigning its parameter to a new object does not replace the caller's variable. Null means a reference currently points to no object; invoking an instance method through null fails. Trace references separately from objects when debugging aliasing.",
      "example": "public class Main {\n  static class Counter { int value; }\n  static void change(Counter item) {\n    item.value = 7;\n    item = new Counter();\n    item.value = 99;\n  }\n  public static void main(String[] args) {\n    Counter a = new Counter();\n    Counter b = a;\n    change(b);\n    System.out.println(a.value); // 7\n    System.out.println(a == b); // true\n  }\n}",
      "walkthrough": "Initially a and b refer to the same Counter with value zero. The parameter item receives a copy of that reference. Writing item.value = 7 changes the shared object. Reassigning item creates a new local reference relationship. The caller still holds its original references, so 99 is not printed. The == expression is true because a and b identify the same object.",
      "exercise": "Change Counter b = a to Counter b = new Counter(). Predict both outputs before running. Add a method that returns a new Counter and assign the return value to a.",
      "solutionHint": "The first modification prints 0 and false. Returning a reference and assigning it in the caller is how you intentionally replace a caller variable."
    },
    {
      "title": "Constructors and encapsulation \u2014 reject invalid state at creation",
      "concept": "A constructor initializes a new instance and can reject values that violate its rules. Its name matches the class and it has no return type. Encapsulation means an object controls access to its state so callers cannot silently break its invariants. Private fields are one tool, but a public setter that accepts arbitrary values can still break the model. Prefer operations named after meaningful actions. Validate before changing state so a failed operation leaves the object consistent. This lesson models a lesson duration that must stay positive. An exception reports an invalid argument to the caller; the caller decides how to present the error. Constructor validation is useful even when a form already validates input because other callers may create the same object.",
      "example": "public class Main {\n  static class Lesson {\n    private final String title;\n    private int minutes;\n    Lesson(String title, int minutes) {\n      if (title == null || title.isBlank()) throw new IllegalArgumentException(\"Title required\");\n      this.title = title.trim();\n      reschedule(minutes);\n    }\n    void reschedule(int minutes) {\n      if (minutes <= 0) throw new IllegalArgumentException(\"Positive duration required\");\n      this.minutes = minutes;\n    }\n    String summary() { return title + \" / \" + minutes; }\n  }\n  public static void main(String[] args) {\n    Lesson lesson = new Lesson(\" Classes \", 25);\n    try { lesson.reschedule(0); }\n    catch (IllegalArgumentException error) { System.out.println(error.getMessage()); }\n    System.out.println(lesson.summary()); // Classes / 25\n  }\n}",
      "walkthrough": "The constructor trims the title and initializes minutes through the validated operation. Rescheduling to zero throws before assignment, preserving the previous duration. The final title field cannot be reassigned after construction. final on a reference prevents reassignment of that reference; it does not automatically make an arbitrary referenced object immutable.",
      "exercise": "Add an upper limit of 240 minutes. Test 1, 240, 0 and 241. Explain whether each operation creates or preserves a valid object.",
      "solutionHint": "Use one validation rule in reschedule. Accept both inclusive endpoints and reject the two outside values before updating minutes."
    },
    {
      "title": "Interfaces and polymorphism \u2014 one contract, multiple implementations",
      "concept": "An interface defines a type-level contract. A variable whose type is that interface can refer to any compatible implementation. Calling an instance method selects the overriding implementation on the runtime object. This is dynamic dispatch. Use it when different behaviors must be interchangeable under the same expectations, such as grading different exercise types. The interface should state the behavioral meaning of its result as well as its signature. An integer-returning grader still needs a rule such as zero to one hundred. A class that returns negative numbers violates that expectation even if its code compiles. Polymorphism reduces repeated branching when clients can use a shared operation.",
      "example": "public class Main {\n  interface Grader { int grade(String answer); }\n  static class ExactGrader implements Grader {\n    public int grade(String answer) { return \"class\".equals(answer) ? 100 : 0; }\n  }\n  static class NonEmptyGrader implements Grader {\n    public int grade(String answer) { return answer != null && !answer.isBlank() ? 100 : 0; }\n  }\n  public static void main(String[] args) {\n    Grader[] graders = {new ExactGrader(), new NonEmptyGrader()};\n    for (Grader grader : graders) System.out.println(grader.grade(\"object\"));\n  }\n}",
      "walkthrough": "The loop variable always has static type Grader. Its first runtime object is ExactGrader, which returns zero because object differs from class. Its second object is NonEmptyGrader, which returns one hundred. The client loop does not need to inspect implementation names. NonEmptyGrader only checks presence and is not a correctness evaluator; use the example to understand dispatch.",
      "exercise": "Implement a KeywordGrader that awards 100 only when the trimmed answer equals interface, ignoring case. Include null and blank inputs.",
      "solutionHint": "Check null first, then trim and use equalsIgnoreCase. Test through a Grader reference to demonstrate substitution."
    },
    {
      "title": "Inheritance, overriding and composition \u2014 choose the relationship",
      "concept": "Inheritance lets a subclass specialize a superclass and inherit accessible behavior. An overriding instance method preserves the parent signature and supplies specialized behavior. Use @Override so the compiler catches accidental signature mismatches. A subclass should remain usable wherever the parent contract is expected. Composition stores another object and delegates work to it. For a course with a grading policy, the course has a grader; treating the course as a grader would confuse responsibilities. Favor composition when behavior needs independent replacement or when there is no convincing subtype relationship. Inheritance is useful when there is a genuine stable common abstraction. Neither approach removes the need to document behavior.",
      "example": "public class Main {\n  interface Grader { int grade(String answer); }\n  static class Course {\n    private final Grader grader;\n    Course(Grader grader) { this.grader = java.util.Objects.requireNonNull(grader); }\n    int assess(String answer) { return grader.grade(answer); }\n  }\n  public static void main(String[] args) {\n    Course course = new Course(answer -> \"OOP\".equals(answer) ? 100 : 0);\n    System.out.println(course.assess(\"OOP\")); // 100\n  }\n}",
      "walkthrough": "Course receives a Grader through its constructor. The lambda implements the single abstract method. assess delegates to the stored object. Changing the supplied policy does not require a Course subclass. Requiring a non-null grader means assess will not fail because the dependency is missing.",
      "exercise": "Draw the responsibilities of Course, Grader and Submission. Explain which relationships are has-a. Add a second grading policy without modifying Course.",
      "solutionHint": "A submission contains an answer, a course uses a grader, and a grader evaluates an answer. Keep storage and evaluation responsibilities distinct."
    },
    {
      "title": "Overloading versus overriding \u2014 predict method selection",
      "concept": "Overloading declares multiple methods with the same name and different parameter lists. The compiler selects an overload using the types available at the call site. Overriding replaces inherited instance behavior for a compatible signature and is selected by runtime dispatch after the signature is resolved. A different return type alone cannot create an overload. Static methods are hidden rather than dynamically overridden. These rules explain many interview questions where the variable type differs from its runtime object. Trace compilation-time signature selection first, then runtime instance dispatch. Avoid designs that depend on surprising overload resolution because callers must understand too much implementation detail.",
      "example": "public class Main {\n  static class Printer {\n    String label(Object value) { return \"object\"; }\n    String label(String value) { return \"string\"; }\n  }\n  static class LoudPrinter extends Printer {\n    @Override String label(Object value) { return \"OBJECT\"; }\n  }\n  public static void main(String[] args) {\n    Printer printer = new LoudPrinter();\n    Object message = \"hello\";\n    System.out.println(printer.label(message)); // OBJECT\n    System.out.println(printer.label(\"hello\")); // string\n  }\n}",
      "walkthrough": "message has declared type Object, so the first call selects label(Object). Dynamic dispatch then uses LoudPrinter's override. The string literal selects label(String), and LoudPrinter inherits that implementation unchanged. A value containing text does not make an Object-typed variable select the String overload.",
      "exercise": "Override label(String) in LoudPrinter. Predict the two outputs. Then call label with a String variable and with an Object variable containing the same string.",
      "solutionHint": "The first output stays OBJECT. The second uses the new String override. Distinguish argument declared type from receiver runtime type."
    },
    {
      "title": "Equality and collections \u2014 define what makes objects equivalent",
      "concept": "Reference identity asks whether two references identify the same object. Logical equality asks whether two objects represent an equivalent value. Hash collections require equal objects to have equal hash codes. If you override equals, override hashCode consistently. Fields used for equality should remain stable while an object is stored in a hash collection; changing them can make lookups unreliable. Java records are useful for concise value carriers because their generated equality uses their components. Records are shallowly immutable: a component referring to a mutable collection can still expose mutations unless you make a defensive copy. Decide whether your domain uses identity or value semantics before selecting a representation.",
      "example": "import java.util.HashSet;\npublic class Main {\n  record LessonKey(String course, String lesson) {}\n  public static void main(String[] args) {\n    LessonKey first = new LessonKey(\"java\", \"classes\");\n    LessonKey second = new LessonKey(\"java\", \"classes\");\n    var completed = new HashSet<LessonKey>();\n    completed.add(first);\n    completed.add(second);\n    System.out.println(first == second); // false\n    System.out.println(first.equals(second)); // true\n    System.out.println(completed.size()); // 1\n  }\n}",
      "walkthrough": "Run this example with Java 17 or later. Two constructor calls produce distinct objects, so identity comparison is false. Generated record equality compares both components and returns true. HashSet uses compatible equality and hash codes to retain one equivalent key. A different course with the same lesson name is a different key.",
      "exercise": "Add the key python/classes and predict the set size. Design a record that includes a List of tags and copy that list in its compact constructor.",
      "solutionHint": "The set size becomes two. Use List.copyOf(tags) in the record constructor to create an unmodifiable snapshot and reject null elements."
    },
    {
      "title": "Capstone \u2014 idempotent lesson completion with a testable policy",
      "concept": "Combine encapsulation, value equality and composition in a progress tracker. The requirements are that an account stores completed lesson keys, completion can be retried, and XP increases only when a key is newly completed. Define the operation result so the caller can distinguish a new completion from a retry. A Set provides the uniqueness decision; its add method reports whether an element was inserted. Keep the XP update inside the same method so callers cannot update one piece independently. This in-memory example assumes single-threaded use and loses data on process exit. A production multi-request service needs a persistent uniqueness rule and a transaction to keep completion and XP updates atomic.",
      "example": "import java.util.HashSet;\nimport java.util.Set;\npublic class Main {\n  record LessonKey(String course, String lesson) {}\n  static class Progress {\n    private final Set<LessonKey> completed = new HashSet<>();\n    private int xp;\n    boolean complete(LessonKey key) {\n      java.util.Objects.requireNonNull(key);\n      if (!completed.add(key)) return false;\n      xp += 20;\n      return true;\n    }\n    int xp() { return xp; }\n  }\n  public static void main(String[] args) {\n    Progress progress = new Progress();\n    LessonKey key = new LessonKey(\"java\", \"oop\");\n    System.out.println(progress.complete(key)); // true\n    System.out.println(progress.complete(key)); // false\n    System.out.println(progress.xp()); // 20\n  }\n}",
      "walkthrough": "The first add inserts the key, so XP increases from zero to twenty. The retry finds an equivalent key and returns before incrementing. Verify with a new LessonKey carrying the same values as well as the same reference. Then complete a different lesson and expect forty XP. A returned false is a successful duplicate detection, not an infrastructure failure.",
      "exercise": "Extend the tracker with totalCompleted and an unmodifiable snapshot of completed keys. Write checks for first completion, duplicate values, different keys and a null key. Explain how you would persist the invariant.",
      "solutionHint": "Return Set.copyOf(completed) for the snapshot. In storage, use a unique user/lesson key and one transaction for insertion plus XP award. Test retries and concurrent requests separately."
    }
  ],
  "quiz": [
    {
      "question": "Two variables refer to the same mutable object. What does changing a field through one do?",
      "options": [
        "Changes the shared object",
        "Copies the object",
        "Changes the variable type",
        "Always throws"
      ],
      "correct": 0,
      "explanation": "Both references reach the same instance, so either can observe its changed state."
    },
    {
      "question": "A parameter is reassigned to a new object. What happens to the caller variable?",
      "options": [
        "It becomes null",
        "It still holds its prior reference",
        "It is reassigned automatically",
        "It becomes final"
      ],
      "correct": 1,
      "explanation": "Java copies the reference value into the parameter. Reassigning the local parameter does not assign the caller variable."
    },
    {
      "question": "What should validation do before rejecting a new duration?",
      "options": [
        "Set the duration to zero",
        "Delete the object",
        "Preserve valid existing state",
        "Increment the duration"
      ],
      "correct": 2,
      "explanation": "Validate before mutation so a rejected operation preserves the previous valid state."
    },
    {
      "question": "Which type selects an overloaded method signature?",
      "options": [
        "The argument types known to the compiler",
        "Only the runtime class of the argument",
        "The return value",
        "The filename"
      ],
      "correct": 0,
      "explanation": "Overload selection occurs at compile time. Runtime dispatch subsequently selects an instance override for that signature."
    },
    {
      "question": "Two equal record keys are inserted in a HashSet. What is the size?",
      "options": [
        "0",
        "1",
        "2",
        "Unbounded"
      ],
      "correct": 1,
      "explanation": "Generated equality and hash codes allow the set to treat equivalent keys as one element."
    },
    {
      "question": "Why is the capstone insufficient for concurrent production writes?",
      "options": [
        "Sets cannot store records",
        "Java cannot use transactions",
        "Its memory and updates lack a durable atomic boundary",
        "Interfaces are required for every field"
      ],
      "correct": 2,
      "explanation": "The example is single-threaded and in memory. Persistent uniqueness and transactional writes are required for durable concurrent behavior."
    }
  ],
  "jobPrep": false
};
