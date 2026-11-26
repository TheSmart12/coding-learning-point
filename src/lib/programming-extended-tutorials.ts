import type { LearningCourse } from './career-courses';

export const PROGRAMMING_EXTENDED_TUTORIALS: LearningCourse[] = [
  {
    id: 'c-programming-foundations',
    title: 'C Programming Foundations',
    track: 'BACKEND',
    level: 'Beginner',
    why: 'Build small C17 programs that handle data through functions, arrays, pointers, and explicit allocation.',
    source: 'https://gcc.gnu.org/onlinedocs/gcc/Standards.html',
    jobPrep: false,
    outcomes: [
      'Compile and run a C program with warnings enabled.',
      'Pass arrays with their lengths and read or update caller-owned values safely.',
      'Keep text within buffer bounds and manage heap allocations through a clear lifetime.',
    ],
    lessons: [
      {
        title: 'Compile and run a C17 program',
        concept: 'Save each example in this course as lesson.c. Compile it with gcc -std=c17 -Wall -Wextra -pedantic lesson.c -o lesson. Run ./lesson on Linux or macOS and .\\lesson.exe in PowerShell when using GCC on Windows.\n\nIn a hosted program, execution enters main. Include stdio.h before calling printf. Use %d for an int. For positive integers, / gives the quotient and % gives the remainder.',
        example: String.raw`#include <stdio.h>

int main(void) {
    const int pupils = 17;
    const int seats_per_table = 4;
    printf("Full tables: %d\n", pupils / seats_per_table);
    printf("Pupils left: %d\n", pupils % seats_per_table);
    return 0;
}`,
        expectedOutput: 'Full tables: 4\nPupils left: 1',
        walkthrough: 'After compilation and linking, running the executable calls main. Four full tables seat 16 pupils. The remainder operation returns 1 for the pupil still waiting. Returning 0 reports successful completion.',
        pitfalls: ['Fix compiler diagnostics before running the program.', 'Check that the divisor is positive before dividing user-provided values.', 'For inputs near INT_MAX, adding seats minus one before dividing can overflow.'],
        exercise: 'Compute the minimum number of tables for 17, 16, and 0 pupils, with 4 seats per table. Print 5, 4, and 0 on separate lines.',
        solutionHint: 'Add one to the quotient only when the remainder is nonzero.',
        solution: String.raw`#include <stdio.h>

static int tables_needed(int pupils, int seats_per_table) {
    return pupils / seats_per_table + (pupils % seats_per_table != 0);
}

int main(void) {
    printf("%d\n", tables_needed(17, 4));
    printf("%d\n", tables_needed(16, 4));
    printf("%d\n", tables_needed(0, 4));
    return 0;
}`,
      },
      {
        title: 'Decisions and loops over an array',
        concept: 'An if statement chooses whether to execute a block. A for loop repeats a block while its condition is true. Array indices begin at zero. For a fixed array declared in the current scope, dividing sizeof the array by sizeof one element yields its length.',
        example: String.raw`#include <stdio.h>

int main(void) {
    const int temperatures[] = {21, 24, 24, 19, 26, 27, 29};
    const size_t count = sizeof temperatures / sizeof temperatures[0];
    unsigned int warm_hours = 0;

    for (size_t i = 0; i < count; ++i) {
        if (temperatures[i] >= 24) {
            ++warm_hours;
        }
    }
    printf("Warm hours: %u\n", warm_hours);
    return 0;
}`,
        expectedOutput: 'Warm hours: 5',
        walkthrough: 'The first hour is below the threshold. Both readings of 24 qualify. The reading of 19 leaves the counter at 2. The last three readings qualify and bring the count to 5.',
        pitfalls: ['Use i < count. An array with count elements has no element at count.', 'The boundary value 24 qualifies because the comparison uses >=.', 'The warm-hours counter fits in unsigned int for this small fixed array. Use a size_t counter when it must cover the full range of an array length.'],
        exercise: 'Find the longest consecutive streak of readings at least 24. Test the example sequence and an empty sequence. The results should be 3 and 0.',
        solutionHint: 'Reset the current streak on a cooler hour and retain the largest streak seen so far.',
        solution: String.raw`#include <stdio.h>

static size_t longest_warm_streak(const int values[], size_t count) {
    size_t current = 0;
    size_t best = 0;
    for (size_t i = 0; i < count; ++i) {
        if (values[i] >= 24) {
            ++current;
            if (current > best) {
                best = current;
            }
        } else {
            current = 0;
        }
    }
    return best;
}

int main(void) {
    const int values[] = {21, 24, 24, 19, 26, 27, 29};
    /* These fixtures have at most seven elements, so both casts fit. */
    printf("%u\n", (unsigned int)longest_warm_streak(values, sizeof values / sizeof values[0]));
    printf("%u\n", (unsigned int)longest_warm_streak(NULL, 0));
    return 0;
}`,
      },
      {
        title: 'Functions and caller-owned values',
        concept: 'C passes arguments by value. Pass an address when a function needs to update the caller’s object. A parameter of type const int * permits reading through that pointer while preventing updates through it. Array parameters are adjusted to pointer parameters, so pass their lengths explicitly.',
        example: String.raw`#include <stdbool.h>
#include <stdio.h>

static bool take_units(int *stock, int requested) {
    if (stock == NULL || requested < 1 || requested > *stock) {
        return false;
    }
    *stock -= requested;
    return true;
}

int main(void) {
    int stock = 7;
    const bool first = take_units(&stock, 3);
    printf("Request 3: %s, stock %d\n", first ? "filled" : "rejected", stock);

    const bool second = take_units(&stock, 5);
    printf("Request 5: %s, stock %d\n", second ? "filled" : "rejected", stock);
    return 0;
}`,
        expectedOutput: 'Request 3: filled, stock 4\nRequest 5: rejected, stock 4',
        walkthrough: 'The address of stock gives take_units access to the original variable. The first request fits, so the function subtracts 3 through the pointer. The next request exceeds the remaining stock and exits before any write.',
        pitfalls: ['Initialize output variables and check the function result before trusting newly written data.', 'Avoid placing the update and a separate read of stock in the same function argument list.', 'Keep borrowed pointers within the lifetime of the object they point to.'],
        exercise: 'Write highest_reading(values, count, result). For [3, 8, 7], report true and write 8. For an empty input, report false without changing the result.',
        solutionHint: 'Reject empty input before reading the first element. Store the highest value through result only after the scan.',
        solution: String.raw`#include <stdbool.h>
#include <stdio.h>

static bool highest_reading(const int values[], size_t count, int *result) {
    if (values == NULL || count == 0 || result == NULL) {
        return false;
    }
    int highest = values[0];
    for (size_t i = 1; i < count; ++i) {
        if (values[i] > highest) {
            highest = values[i];
        }
    }
    *result = highest;
    return true;
}

int main(void) {
    const int values[] = {3, 8, 7};
    int result = -1;
    const bool found = highest_reading(values, sizeof values / sizeof values[0], &result);
    printf("%s %d\n", found ? "found" : "empty", result);
    const bool empty = highest_reading(NULL, 0, &result);
    printf("%s %d\n", empty ? "found" : "empty", result);
    return 0;
}`,
      },
      {
        title: 'Build bounded strings with snprintf',
        concept: 'A C string is a sequence of char values ending in a zero byte. A buffer of size 12 has room for 11 text bytes and the terminator. snprintf receives the available capacity and returns the number of bytes the complete formatted output would have used, excluding the terminator. A negative return indicates a formatting error.',
        example: String.raw`#include <stdbool.h>
#include <stdio.h>

static bool build_label(char buffer[], size_t capacity, int desk) {
    const int written = snprintf(buffer, capacity, "Desk %d", desk);
    return written >= 0 && (size_t)written < capacity;
}

int main(void) {
    char normal[12];
    char small[5];
    if (build_label(normal, sizeof normal, 17)) {
        puts(normal);
    }
    if (!build_label(small, sizeof small, 17)) {
        puts("Label is too long");
    }
    return 0;
}`,
        expectedOutput: 'Desk 17\nLabel is too long',
        walkthrough: 'The formatted text uses seven bytes before the terminator. The first buffer holds all eight bytes. The small buffer can hold only four text bytes and a terminator. The return value still reports seven, so the program reports that the label is too long.',
        pitfalls: ['Pass the real buffer capacity, including the terminator.', 'Check for a negative return before casting it to size_t.', 'A truncated string may look valid while carrying an incomplete label.'],
        exercise: 'Produce a badge in the format name-number with number padded to two digits. For Mira and 7, an eight-byte buffer should hold Mira-07. Show that a seven-byte buffer is rejected.',
        solutionHint: 'Use %02d for the padded suffix. Compare the return count with the full capacity.',
        solution: String.raw`#include <stdbool.h>
#include <stdio.h>

static bool build_badge(char buffer[], size_t capacity, const char *name, int number) {
    const int written = snprintf(buffer, capacity, "%s-%02d", name, number);
    return written >= 0 && (size_t)written < capacity;
}

int main(void) {
    char badge[8];
    char small[7];
    if (build_badge(badge, sizeof badge, "Mira", 7)) {
        puts(badge);
    }
    if (!build_badge(small, sizeof small, "Mira", 7)) {
        puts("Badge is too long");
    }
    return 0;
}`,
      },
      {
        title: 'Group related values in a struct',
        concept: 'A struct gives related values a named type so they stay together as the program sorts, searches, or copies records. Dot notation accesses a field of a struct value. Use arrow notation when working through a pointer to that struct.',
        example: String.raw`#include <stdio.h>

struct Booking {
    const char *room;
    int seats;
};

int main(void) {
    const struct Booking bookings[] = {
        {.room = "Oak", .seats = 12},
        {.room = "Elm", .seats = 8},
        {.room = "Ash", .seats = 15},
    };
    const struct Booking *largest = &bookings[0];
    for (size_t i = 1; i < sizeof bookings / sizeof bookings[0]; ++i) {
        if (bookings[i].seats > largest->seats) {
            largest = &bookings[i];
        }
    }
    printf("%s seats %d\n", largest->room, largest->seats);
    return 0;
}`,
        expectedOutput: 'Ash seats 15',
        walkthrough: 'The first record sets the current best to Oak with 12 seats. Elm has 8, so the pointer stays on Oak. Ash has 15, so the pointer switches to the third record. The pointer remains valid while bookings stays in scope.',
        pitfalls: ['A pointer to a struct still depends on the lifetime of the original record.', 'Copying this struct copies the room pointer. It does not duplicate its text.', 'For a general-purpose function, handle empty arrays before using element zero.'],
        exercise: 'Return the first booking that can seat at least a requested number of people. Use the rooms in the example. For 9 people return Oak. For 16, return no booking.',
        solutionHint: 'Scan from the start and return the address of the first matching element. Use NULL for a missing match.',
        solution: String.raw`#include <stdio.h>

struct Booking {
    const char *room;
    int seats;
};

static const struct Booking *first_fit(const struct Booking bookings[], size_t count, int needed) {
    for (size_t i = 0; i < count; ++i) {
        if (bookings[i].seats >= needed) {
            return &bookings[i];
        }
    }
    return NULL;
}

int main(void) {
    const struct Booking bookings[] = {{"Oak", 12}, {"Elm", 8}, {"Ash", 15}};
    const size_t count = sizeof bookings / sizeof bookings[0];
    const struct Booking *found = first_fit(bookings, count, 9);
    const struct Booking *missing = first_fit(bookings, count, 16);
    puts(found == NULL ? "No booking" : found->room);
    puts(missing == NULL ? "No booking" : missing->room);
    return 0;
}`,
      },
      {
        title: 'Heap allocation and ownership in C',
        concept: 'Use malloc when the amount of storage needed is determined at runtime and the allocation must have a lifetime independent of local array storage. The caller of an allocator function should know whether it owns the result. malloc can fail. Guard the size multiplication, check the result, initialize elements before reading them, and free an owned allocation after its last use.',
        example: String.raw`#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>

static int *copy_counts(const int values[], size_t count) {
    if (values == NULL || count == 0 || count > SIZE_MAX / sizeof *values) {
        return NULL;
    }
    int *copy = malloc(count * sizeof *copy);
    if (copy == NULL) {
        return NULL;
    }
    for (size_t i = 0; i < count; ++i) {
        copy[i] = values[i];
    }
    return copy;
}

int main(void) {
    const int counts[] = {2, 4, 3};
    int *copy = copy_counts(counts, sizeof counts / sizeof counts[0]);
    if (copy == NULL) {
        return EXIT_FAILURE;
    }
    copy[0] = 9;
    printf("Original: %d, copy: %d\n", counts[0], copy[0]);
    free(copy);
    return EXIT_SUCCESS;
}`,
        expectedOutput: 'Original: 2, copy: 9',
        walkthrough: 'The allocation reserves storage for three ints. The loop initializes every position by copying from the input array. The caller owns the returned allocation and can update its copy independently. free releases it when the program finishes using it.',
        pitfalls: ['Use sizeof *pointer so the allocation follows the element type.', 'Treat the pointer and any aliases into the allocation as unusable after free.', 'Return an explicit result for empty input so callers know how to distinguish supported outcomes.'],
        exercise: 'Implement reverse_copy(values, count). Print the result for [2, 4, 3], then verify the original still begins with 2. Keep all allocation guards and release ownership.',
        solutionHint: 'Write each output position i from input position count - 1 - i for i < count.',
        solution: String.raw`#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>

static int *reverse_copy(const int values[], size_t count) {
    if (values == NULL || count == 0 || count > SIZE_MAX / sizeof *values) {
        return NULL;
    }
    int *copy = malloc(count * sizeof *copy);
    if (copy == NULL) {
        return NULL;
    }
    for (size_t i = 0; i < count; ++i) {
        copy[i] = values[count - 1 - i];
    }
    return copy;
}

int main(void) {
    const int values[] = {2, 4, 3};
    int *copy = reverse_copy(values, sizeof values / sizeof values[0]);
    if (copy == NULL) {
        return EXIT_FAILURE;
    }
    printf("%d %d %d\n", copy[0], copy[1], copy[2]);
    printf("Original first: %d\n", values[0]);
    free(copy);
    return EXIT_SUCCESS;
}`,
      },
    ],
    quiz: [
      { question: 'What do 17 / 4 and 17 % 4 produce for C int operands?', options: ['4 and 1', '4.25 and 0', '5 and 1', '4 and 4'], correct: 0, explanation: 'Integer division gives the quotient 4. Subtracting 4 times 4 from 17 leaves a remainder of 1.' },
      { question: 'For an array of seven elements, which is the last valid index?', options: ['5', '7', '6', '8'], correct: 2, explanation: 'Indexing starts at zero, so seven elements occupy indices 0 through 6.' },
      { question: 'How can a function update a caller-owned int?', options: ['Pass a copy of its value', 'Pass its address and write through the pointer', 'Declare the parameter const', 'Use a print statement'], correct: 1, explanation: 'The pointer value is copied into the function. Dereferencing it allows the function to modify the original object.' },
      { question: 'snprintf returns 7 for a buffer of capacity 7. Is the complete text present?', options: ['Yes, when the text is ASCII', 'Yes, when the buffer starts empty', 'Yes, because the result equals the capacity', 'No, the seven text bytes also need a terminator'], correct: 3, explanation: 'The return count excludes the terminator. Seven text bytes require a buffer capacity of at least eight.' },
      { question: 'What does copying a struct with a pointer field copy for that field?', options: ['The whole object the field points to', 'The pointer value', 'A newly allocated object', 'Only the first character'], correct: 1, explanation: 'The copied pointer has the same address. An independent allocation requires an explicit copy of the pointed-to data.' },
      { question: 'Why check count against SIZE_MAX divided by element size before malloc?', options: ['To prevent overflow in the size calculation', 'To zero-initialize the allocation', 'To expand the range of int', 'To let malloc free itself'], correct: 0, explanation: 'The bound ensures that count times element size is representable as size_t before passing the result to malloc.' },
    ],
  },
  {
    id: 'cpp-foundations',
    title: 'Modern C++ Foundations',
    track: 'BACKEND',
    level: 'Beginner to intermediate',
    why: 'Write C++17 programs using standard-library strings, containers, algorithms, and automatic resource ownership.',
    source: 'https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines',
    jobPrep: false,
    outcomes: [
      'Compile a standalone C++17 program and validate parsed data.',
      'Choose value, reference, and const reference parameters according to the function contract.',
      'Organize collections with vector and map and model resource ownership with RAII.',
    ],
    lessons: [
      {
        title: 'Compile, run, and parse text with streams',
        concept: 'Save each example as lesson.cpp. Compile it with g++ -std=c++17 -Wall -Wextra -pedantic lesson.cpp -o lesson. Run ./lesson on Linux or macOS and .\\lesson.exe in PowerShell when using G++ on Windows.\n\nstd::string owns its text and manages its storage. std::istringstream uses the usual input operators on a string, which makes it convenient for repeatable parser tests. Extracting a number may fail. Check the stream result before using the parsed number.',
        example: String.raw`#include <iostream>
#include <sstream>
#include <string>

int main() {
    std::istringstream source{"Oak 12"};
    std::string room;
    int seats = 0;
    if (source >> room >> seats) {
        std::cout << room << " seats " << seats << '\n';
    } else {
        std::cout << "Invalid booking\n";
    }
}`,
        expectedOutput: 'Oak seats 12',
        walkthrough: 'The first extraction reads Oak and stops at the space. The next extraction skips whitespace and converts 12 to an int. Both operations succeed, so the valid branch prints the two values.',
        pitfalls: ['Formatted extraction uses whitespace to separate tokens. Use a line-based format if room names can contain spaces.', 'When a parser should consume a whole record, check for trailing tokens.', 'Check the parsed domain too. A negative seat count parses as an integer while remaining invalid for a booking.'],
        exercise: 'Read one room token and one positive seat count. Reject missing fields, trailing tokens, and nonpositive counts. Test Oak 12, Elm twelve, Ash 4 extra, and Birch 0.',
        solutionHint: 'Require both fields and a positive count, then attempt one more token. Accept the record only when no third token exists.',
        solution: String.raw`#include <iostream>
#include <sstream>
#include <string>

static bool valid_booking(const std::string& text) {
    std::istringstream input{text};
    std::string room;
    int seats = 0;
    if (!(input >> room >> seats) || seats <= 0) {
        return false;
    }
    std::string extra;
    return !(input >> extra);
}

int main() {
    for (const std::string record : {"Oak 12", "Elm twelve", "Ash 4 extra", "Birch 0"}) {
        std::cout << (valid_booking(record) ? "Valid" : "Invalid") << '\n';
    }
}`,
      },
      {
        title: 'Pass values, references, and const references',
        concept: 'A value parameter of type T receives its own object. A reference parameter T& aliases an existing object and can let the function update it. A const reference const T& can read an existing object without copying it and prevents ordinary writes through that reference. For small types such as int, passing by value is usually simplest.',
        example: String.raw`#include <iostream>
#include <vector>

void add_bonus(int score) {
    score += 5;
    std::cout << "Inside value function: " << score << '\n';
}

void record_bonus(int& score) {
    score += 5;
}

int highest(const std::vector<int>& scores) {
    int best = scores.front();
    for (int score : scores) {
        if (score > best) {
            best = score;
        }
    }
    return best;
}

int main() {
    int score = 20;
    add_bonus(score);
    std::cout << "After value call: " << score << '\n';
    record_bonus(score);
    std::cout << "After reference call: " << score << '\n';
    std::cout << "Highest: " << highest({7, 9, 2}) << '\n';
}`,
        expectedOutput: 'Inside value function: 25\nAfter value call: 20\nAfter reference call: 25\nHighest: 9',
        walkthrough: 'Adding 5 to the value parameter changes only the function’s copy. The reference call then updates the original 20 to 25. Finally, highest reads the supplied nonempty vector through a const reference and returns 9.',
        pitfalls: ['Call highest only with a nonempty vector. front() requires an existing element.', 'Do not return references or pointers to local objects.', 'A const reference to a temporary function argument allows use during the call. Storing that reference beyond the call would be unsafe.'],
        exercise: 'Implement cap_scores(scores, limit) to update a vector in place. With [18, 22, 25] and limit 22 the result is 18 22 22. An empty input should stay empty.',
        solutionHint: 'Take the vector by mutable reference and iterate over elements with int&.',
        solution: String.raw`#include <iostream>
#include <vector>

void cap_scores(std::vector<int>& scores, int limit) {
    for (int& score : scores) {
        if (score > limit) {
            score = limit;
        }
    }
}

int main() {
    std::vector<int> scores{18, 22, 25};
    cap_scores(scores, 22);
    std::cout << scores[0] << ' ' << scores[1] << ' ' << scores[2] << '\n';

    std::vector<int> empty;
    cap_scores(empty, 22);
    std::cout << "Empty size: " << empty.size() << '\n';
}`,
      },
      {
        title: 'Build and sort a vector',
        concept: 'std::vector owns a growing array. push_back appends one element. Algorithms such as std::sort operate on iterator ranges. The half-open range from begin() to end() includes the first element and stops before the past-the-end iterator. Sort a local result vector to preserve the caller’s input order.',
        example: String.raw`#include <algorithm>
#include <iostream>
#include <vector>

std::vector<int> eligible_scores(const std::vector<int>& scores) {
    std::vector<int> result;
    for (int score : scores) {
        if (score >= 60) {
            result.push_back(score);
        }
    }
    std::sort(result.begin(), result.end());
    return result;
}

int main() {
    const std::vector<int> scores{71, 42, 60, 95};
    const auto eligible = eligible_scores(scores);
    for (int score : eligible) {
        std::cout << score << '\n';
    }
    std::cout << "Original first: " << scores.front() << '\n';
}`,
        expectedOutput: '60\n71\n95\nOriginal first: 71',
        walkthrough: 'The scan appends 71, skips 42, and appends 60 and 95. Sorting the result puts 60 first. The original vector still starts with 71 because the function only reads it.',
        complexity: { time: 'O(n + k log k) for n input values and k retained values.', space: 'O(k) for the returned vector, plus the sorting implementation’s workspace.' },
        pitfalls: ['end() marks a position after the last element. Do not dereference it.', 'An append that reallocates the vector invalidates prior iterators, pointers, and references into it.', 'reserve changes capacity. resize changes the number of elements.'],
        exercise: 'Return sorted distinct scores from [71, 42, 71, 60, 42], without modifying the original vector. Print 42, 60, and 71 on separate lines.',
        solutionHint: 'Sort a copy, then erase the trailing range returned by std::unique.',
        solution: String.raw`#include <algorithm>
#include <iostream>
#include <vector>

std::vector<int> sorted_distinct(std::vector<int> scores) {
    std::sort(scores.begin(), scores.end());
    scores.erase(std::unique(scores.begin(), scores.end()), scores.end());
    return scores;
}

int main() {
    const std::vector<int> scores{71, 42, 71, 60, 42};
    for (int score : sorted_distinct(scores)) {
        std::cout << score << '\n';
    }
}`,
      },
      {
        title: 'Count items with std::map',
        concept: 'std::map keeps one value per key and iterates in key order. For a counting map, operator[] inserts a missing key with a value-initialized count of zero. Use find for a read-only lookup when a missing key should leave the map unchanged.',
        example: String.raw`#include <iostream>
#include <map>
#include <string>
#include <vector>

int main() {
    const std::vector<std::string> checkouts{"oak", "elm", "oak", "ash", "elm"};
    std::map<std::string, int> totals;
    for (const auto& room : checkouts) {
        ++totals[room];
    }

    for (const auto& [room, count] : totals) {
        std::cout << room << ": " << count << '\n';
    }

    const auto missing = totals.find("birch");
    std::cout << (missing == totals.end() ? "birch missing" : "birch found") << '\n';
}`,
        expectedOutput: 'ash: 1\nelm: 2\noak: 2\nbirch missing',
        walkthrough: 'Each key starts at zero when first seen. The second oak and elm entries increase the existing counts. Iteration orders the strings alphabetically in this example. Looking for birch returns the past-the-end iterator and keeps the map unchanged.',
        complexity: { time: 'O(n log(u + 1)) map operations for n inputs and u distinct keys, plus the cost of key comparisons and copies.', space: 'O(u) entries plus storage for the key strings.' },
        pitfalls: ['operator[] can insert an entry during an apparent read. Use find for a presence check.', 'Check a find result against end() before accessing its fields.', 'Key order differs from the order in which records arrived.'],
        exercise: 'Return the number of entries seen for a supplied key without inserting keys. Test elm and birch on counts ash=1 and elm=2. Print 2, 0, and the unchanged map size 2.',
        solutionHint: 'Take a const map reference. Look up the key using find and handle the end iterator.',
        solution: String.raw`#include <iostream>
#include <map>
#include <string>

int count_for(const std::map<std::string, int>& totals, const std::string& room) {
    const auto entry = totals.find(room);
    return entry == totals.end() ? 0 : entry->second;
}

int main() {
    const std::map<std::string, int> totals{{"ash", 1}, {"elm", 2}};
    std::cout << count_for(totals, "elm") << '\n';
    std::cout << count_for(totals, "birch") << '\n';
    std::cout << totals.size() << '\n';
}`,
      },
      {
        title: 'Keep a class invariant within its methods',
        concept: 'A class can keep fields private and expose methods that preserve the object’s rules. An invariant is a condition that should hold for every usable object. For a booking desk, the number of remaining seats must stay between zero and the initial capacity. A const member function can query state without ordinary changes to it.',
        example: String.raw`#include <iostream>
#include <stdexcept>

class BookingDesk {
public:
    explicit BookingDesk(int capacity) : remaining_{capacity} {
        if (capacity < 0) {
            throw std::invalid_argument{"Capacity must be nonnegative"};
        }
    }

    bool reserve(int seats) {
        if (seats <= 0 || seats > remaining_) {
            return false;
        }
        remaining_ -= seats;
        return true;
    }

    int remaining() const {
        return remaining_;
    }

private:
    int remaining_;
};

int main() {
    BookingDesk desk{5};
    std::cout << std::boolalpha << desk.reserve(3) << '\n';
    std::cout << desk.reserve(4) << '\n';
    std::cout << desk.remaining() << '\n';
}`,
        expectedOutput: 'true\nfalse\n2',
        walkthrough: 'The constructor establishes a nonnegative capacity. Reserving 3 is valid and lowers the remaining seats to 2. Reserving 4 would exceed availability, so the call returns false and leaves the state unchanged.',
        pitfalls: ['Validate constructor inputs before allowing an invalid object to become usable.', 'Keep write checks in the class methods so callers share the same enforcement.', 'Avoid arithmetic that overflows while checking bounds. Compare a requested amount against current capacity first.'],
        exercise: 'Add release(seats) to return seats. Starting at capacity 5, reserve 3, release 2, then attempt to release another 2. Print true, false, and 4.',
        solutionHint: 'Store the initial capacity. Before adding seats, reject nonpositive values and check that seats <= capacity - remaining.',
        solution: String.raw`#include <iostream>
#include <stdexcept>

class BookingDesk {
public:
    explicit BookingDesk(int capacity) : capacity_{capacity}, remaining_{capacity} {
        if (capacity < 0) {
            throw std::invalid_argument{"Capacity must be nonnegative"};
        }
    }

    bool reserve(int seats) {
        if (seats <= 0 || seats > remaining_) {
            return false;
        }
        remaining_ -= seats;
        return true;
    }

    bool release(int seats) {
        if (seats <= 0 || seats > capacity_ - remaining_) {
            return false;
        }
        remaining_ += seats;
        return true;
    }

    int remaining() const {
        return remaining_;
    }

private:
    int capacity_;
    int remaining_;
};

int main() {
    BookingDesk desk{5};
    if (!desk.reserve(3)) {
        return 1;
    }
    std::cout << std::boolalpha << desk.release(2) << '\n';
    std::cout << desk.release(2) << '\n';
    std::cout << desk.remaining() << '\n';
}`,
      },
      {
        title: 'Resource ownership with RAII and unique_ptr',
        concept: 'Resource acquisition is initialization, or RAII, ties a resource to an object’s lifetime. Local strings and vectors already use it to release storage when they go out of scope. Use std::unique_ptr when an object needs dynamic lifetime with one owner at a time. Moving the pointer transfers ownership and leaves the source empty.',
        example: String.raw`#include <iostream>
#include <memory>
#include <string>
#include <utility>

struct Review {
    std::string name;
    ~Review() {
        std::cout << "Closed " << name << '\n';
    }
};

int main() {
    auto pending = std::make_unique<Review>();
    pending->name = "Mira";
    {
        auto active = std::move(pending);
        std::cout << "Active " << active->name << '\n';
        std::cout << "Pending empty: " << std::boolalpha << !pending << '\n';
    }
    std::cout << "Review scope ended\n";
}`,
        expectedOutput: 'Active Mira\nPending empty: true\nClosed Mira\nReview scope ended',
        walkthrough: 'make_unique creates one Review and binds it to pending. Inside the nested scope, active becomes the owner and pending becomes empty. When the block ends, active destroys the Review and prints the close message before execution reaches the final line.',
        pitfalls: ['Check an optional unique_ptr before dereferencing it.', 'Use std::move to transfer unique ownership. Copying a unique_ptr is disabled.', 'A pointer borrowed with get() does not own the object and expires when the owner destroys it.', 'Prefer a plain local object where lexical scope already matches the required lifetime.'],
        exercise: 'Write make_review(name) that returns a unique_ptr to a Review. In main, print the name and reset the pointer. The destructor should run at reset, before printing Owner empty: true.',
        solutionHint: 'Return the local owner by value. reset() destroys its current object and leaves the pointer empty.',
        solution: String.raw`#include <iostream>
#include <memory>
#include <string>

struct Review {
    std::string name;
    ~Review() {
        std::cout << "Closed " << name << '\n';
    }
};

std::unique_ptr<Review> make_review(const std::string& name) {
    auto review = std::make_unique<Review>();
    review->name = name;
    return review;
}

int main() {
    auto owner = make_review("Dev");
    std::cout << owner->name << '\n';
    owner.reset();
    std::cout << "Owner empty: " << std::boolalpha << !owner << '\n';
}`,
      },
    ],
    quiz: [
      { question: 'What should you do before using a number read with stream extraction?', options: ['Check that extraction succeeded', 'Sort the digits', 'Call a destructor', 'Convert every number to a character'], correct: 0, explanation: 'A failed conversion sets the stream failure state. Checking the result lets the program reject invalid input before using it.' },
      { question: 'Which parameter lets a function read an existing vector without copying it?', options: ['std::vector<int>', 'std::vector<int>&&', 'const std::vector<int>&', 'int'], correct: 2, explanation: 'The reference gives access to the original vector. const prevents ordinary writes through that reference.' },
      { question: 'When a vector append reallocates its storage, what happens to a saved iterator into the old storage?', options: ['It points to the newly appended element', 'It is invalidated', 'It stays valid if the data is numeric', 'It becomes an index'], correct: 1, explanation: 'The elements move to different storage. Existing iterators and references into the old storage cannot be used.' },
      { question: 'Which map operation checks whether a key exists without inserting it?', options: ['Increment the entry with operator[]', 'erase(key)', 'clear()', 'find(key) and compare with end()'], correct: 3, explanation: 'find returns end for a missing key and leaves the map unchanged.' },
      { question: 'What should a booking method do when a request exceeds available capacity?', options: ['Let the caller repair the state', 'Reject it before changing remaining seats', 'Temporarily store a negative count', 'Automatically raise capacity'], correct: 1, explanation: 'Rejecting the request before subtraction preserves the class invariant.' },
      { question: 'After moving a unique_ptr to a new owner, which object owns the resource?', options: ['Both pointers', 'The original pointer only', 'The destination pointer only', 'Neither pointer'], correct: 2, explanation: 'Moving transfers ownership and leaves the source empty. The destination owns and eventually releases the resource.' },
    ],
  },
];
