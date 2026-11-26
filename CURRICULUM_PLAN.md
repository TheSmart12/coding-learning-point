# Coding Learning Point University — Curriculum Plan

## Programme structure

The programme is organized around prerequisites and progressively more demanding work.

1. **Foundations:** Computer science, programming, Git and collaboration.
2. **Product engineering:** Browser platform, JavaScript/TypeScript, frontend, full-stack, backend, databases and API integration.
3. **Platform and reliability:** Architecture, application security, quality engineering, DevOps, cloud and SRE.
4. **Intelligent systems:** AI/LLM engineering and professional engineering practice.

## Domain lesson standard

Every published course should use this repeatable structure:

- Learning objectives and prerequisite check
- Conceptual explanation with diagrams or mental models
- Guided implementation with annotated code
- Common failure modes and debugging workflow
- Hands-on lab with acceptance criteria
- Knowledge check with explanations
- Independent assignment and rubric
- Applied project or capstone
- Further reading and glossary

## Difficulty progression

- **Foundation:** vocabulary, core concepts, guided examples and safe practice.
- **Core:** independent implementation, testing and maintainable design.
- **Advanced:** trade-offs, scale, security, performance and integration.
- **Specialist:** operational ownership, architecture decisions, incident practice and cross-team delivery.

## Publishing policy

The `/tutorials` library is the entry point for published tutorial series and study guides. The `/courses` catalogue includes the University track and instructor courses. The `/university` blueprint describes planned domains and links to the available foundation lessons. Keep published lesson identifiers stable because progress, quiz attempts, assignments, and certificates use them.

## Repository inventory

| Content surface | Source inventory |
| --- | --- |
| University blueprint | 18 domains, with 3 published lessons across 2 domains and 9 assessment questions |
| Learning tracks and interview preparation | 57 tracks, 211 lessons, and 187 self-check questions |
| Study guides | 12 guides, 48 short lessons, and 36 self-check questions |
| Legacy course catalog | 4 courses, 21 modules, and 60 lessons |
| Roadmaps, projects, and debugging | 18 roadmaps, 11 projects, 5 debugging articles, 5 algorithm labs, and 2 specialized labs |

The University foundation lessons now include independently runnable examples, expected output, common mistakes, and exercise checks. The unreferenced template-generated lessons were removed from the source. The legacy semantic HTML lesson uses a complete, keyboard-operable workshop schedule with a working filter. The original book chapter on safe retries includes a runnable example and a separate PostgreSQL transaction exercise.

The tutorial library links 69 public series and guides covering 10 topic groups and 259 lessons. The new series cover Python fundamentals and practical programming, C and C++, intermediate and advanced DSA, PostgreSQL query patterns and data integrity, core computer science, and developer tools. The common reader presents an overview, section navigation, a lesson outline, examples, exercises with worked solutions where authored, and self-check questions. This inventory counts repository content. Drafts and instructor-managed lessons in a deployed database require separate editorial review.

## Quality gates for each course

1. Prerequisites and measurable outcomes are explicit.
2. Lessons explain the reasoning behind each concept. Examples run as written and state the expected output or behavior.
3. Labs include expected behavior and completion criteria.
4. Assessments include answer explanations and meaningful distractors.
5. Projects include milestones, tests, accessibility/security requirements and a rubric.
6. Content receives technical review and a final link/code check before publication.

## Editorial benchmarks

- Make introductory steps visible before advanced sections. Keep chapter navigation available while learners read examples and exercises. [GeeksforGeeks Python tutorial](https://www.geeksforgeeks.org/python/python-programming-language-tutorial/)
- Sequence introductory data structures and algorithms by topic. Pair each worked example with a trace, expected output, complexity analysis and practice. CLP uses its own examples, exercises and explanations. [GeeksforGeeks DSA tutorial](https://www.geeksforgeeks.org/dsa/dsa-tutorial-learn-data-structures-and-algorithms/) · [GeeksforGeeks binary search tutorial](https://www.geeksforgeeks.org/dsa/binary-search/)
- Use short exercises for individual skills and larger projects to combine them. [MDN Learn web development](https://developer.mozilla.org/en-US/docs/Learn_web_development)
- Sequence exercises and projects so learners apply each prerequisite before advancing. [The Odin Project Foundations](https://www.theodinproject.com/paths/foundations/courses/foundations/)
- Describe observable acceptance criteria and compare the submitted work against explicit checks. [Harvard CS50x syllabus](https://cs50.harvard.edu/x/syllabus/)
- Check semantic HTML descriptions against the living standard, including the distinction between search controls and results. [WHATWG HTML](https://html.spec.whatwg.org/multipage/grouping-content.html#the-search-element)
