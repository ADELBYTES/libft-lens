// Tips for every Exam 02 exercise, written for libft Lens: the key idea, the
// traps the grader tests, and what to watch in the visualizer. Never code.

export const EXAM_TIPS = {
  // Level 1
  first_word: [
    "Skip the spaces and tabs at the start first, then print until the next space, tab or the end of the string.",
    "Wrong number of arguments, an empty string or only blanks: just the newline.",
    "Tabs count as separators too: graders test \"\\t\\tword\".",
  ],
  fizzbuzz: [
    "Check \"divisible by both\" before \"divisible by 3\" and \"divisible by 5\", or you will never print fizzbuzz.",
    "You may only use write: print numbers up to 100 by writing the tens digit (when there is one), then the units digit.",
  ],
  ft_putstr: [
    "Walk the string until '\\0' and write each character, or measure it first and write it once.",
    "Nothing else is printed: no newline at the end.",
  ],
  ft_strcpy: [
    "Copy character by character, then copy the terminator too: the destination must end with '\\0'.",
    "Return the start of the destination, not the position where you stopped.",
  ],
  ft_strlen: [
    "Count the characters before '\\0'. The terminator itself is not counted.",
    "The empty string has length 0: watch the counter in the memory view on \"\".",
  ],
  ft_swap: [
    "You receive two addresses: keep one value aside in a local variable, then exchange what the pointers point to.",
    "Swapping the pointers themselves changes nothing for the caller.",
  ],
  repeat_alpha: [
    "A letter's position in the alphabet decides how many times it is printed: 'a' once, 'b' twice, 'z' 26 times.",
    "Upper case keeps its case and is repeated the same way; every other character is printed once.",
  ],
  rev_print: [
    "Find the end of the string first, then walk back to the first character.",
    "Print the newline once, after the whole string, and also when the argument count is wrong.",
  ],
  rot_13: [
    "Each letter moves 13 places and wraps around inside its own case: 'n' becomes 'a', 'N' becomes 'A'.",
    "Only letters change; digits, spaces and punctuation stay as they are.",
  ],
  rotone: [
    "Each letter becomes the next one, and 'z' wraps to 'a' (and 'Z' to 'A').",
    "Only letters change; everything else is printed unchanged.",
  ],
  search_and_replace: [
    "Exactly three arguments, and the second and third must be single characters; otherwise print only the newline.",
    "Replace every occurrence of the first letter, then print the whole string with a newline.",
  ],
  ulstr: [
    "Lower case becomes upper case and upper case becomes lower case; the distance between 'a' and 'A' is the same for every letter.",
    "Non-letters are printed as they are.",
  ],
  // Level 2
  alpha_mirror: [
    "'a' becomes 'z', 'b' becomes 'y': the mirror of a letter is the last letter minus how far it is from the first.",
    "Do it for each case separately, and leave other characters alone.",
  ],
  camel_to_snake: [
    "Before each upper case letter, print an underscore, then the letter in lower case.",
    "The input starts with a lower case letter, so no underscore ever comes first.",
  ],
  do_op: [
    "Exactly three arguments: a number, one operator character, a number. Convert both numbers with atoi.",
    "Print the result with printf followed by a newline; the operator is the first character of the second argument.",
  ],
  ft_atoi: [
    "Skip blanks, read at most one sign, then build the number digit by digit: multiply by 10, add the digit.",
    "Stop at the first character that is not a digit: \"123abc\" is 123.",
    "Apply the sign at the end, and check \"-0\" and a lone \"-\".",
  ],
  ft_strcmp: [
    "Move forward while both characters are equal and the first string has not ended.",
    "Return the difference of the first two characters that differ, compared as unsigned char.",
  ],
  ft_strcspn: [
    "Count how many characters at the start of the string are not in the reject set.",
    "The terminator is never counted, and an empty reject set gives the whole length.",
  ],
  ft_strdup: [
    "Allocate the length plus one byte for the terminator, check that malloc did not return NULL, then copy.",
    "Forgetting the + 1 writes one byte past the block: the memory view marks that cell red.",
  ],
  ft_strpbrk: [
    "Return the address of the first character of the string that appears in the accept set.",
    "If none appears, return NULL, also when the accept set is empty.",
  ],
  ft_strrev: [
    "Swap the first and last characters, then move both ends towards the middle until they meet.",
    "Reverse in place and return the same pointer you received.",
  ],
  ft_strspn: [
    "Count how many characters at the start of the string are in the accept set, and stop at the first one that is not.",
    "An empty accept set gives 0.",
  ],
  is_power_of_2: [
    "A power of 2 has exactly one bit set. Zero is not a power of 2.",
    "Dividing by 2 while the number is even works too, but watch the special case of 0.",
  ],
  last_word: [
    "Find the end of the string, skip the blanks at the end, then walk back to the start of the last word.",
    "Blanks are spaces and tabs; only blanks, or the wrong argument count, print just the newline.",
  ],
  max: [
    "Start from the first element and keep the largest one seen so far.",
    "An empty array (length 0) returns 0, and negative numbers must still work.",
  ],
  print_bits: [
    "Print the 8 bits of the byte from the most significant to the least: test each bit from the top down.",
    "Print exactly 8 characters, '0' or '1', and no newline.",
  ],
  reverse_bits: [
    "Build the result bit by bit: take the lowest bit of the input and push it in from the right of the result, eight times.",
    "Use an unsigned char so shifting never spreads a sign bit.",
  ],
  snake_to_camel: [
    "Skip each underscore and print the letter after it in upper case.",
    "Every other character is printed as it is.",
  ],
  swap_bits: [
    "Exchange the two halves of the byte: the top 4 bits move down, the bottom 4 move up.",
    "Combine the two shifted halves so no bit is lost.",
  ],
  union: [
    "Print each character of the two strings once, in the order it first appears, first string then second.",
    "Remember what you already printed, for example in an array indexed by the character's value.",
  ],
  wdmatch: [
    "Walk the second string once, advancing in the first string each time the characters match.",
    "If you reached the end of the first string, print it; the newline is always printed.",
  ],
  // Level 3
  add_prime_sum: [
    "Add every prime number from 2 up to the given number, and print the sum with a newline.",
    "Zero, a negative number or the wrong argument count prints 0.",
    "A number is prime when nothing from 2 up to its square root divides it.",
  ],
  epur_str: [
    "Print the words separated by exactly one space, with no blank at the start or the end.",
    "Print a space only when another word follows: that is what removes the trailing blank.",
  ],
  expand_str: [
    "Like epur_str, but the words are separated by exactly three spaces.",
    "No spaces at the start or the end of the line.",
  ],
  ft_atoi_base: [
    "Each character's value comes from its position in the digits: 'a' and 'A' are both 10.",
    "Handle a leading minus sign, and stop at the first character that is not a valid digit for the base.",
  ],
  ft_list_size: [
    "Follow next from node to node and count until you reach NULL.",
    "An empty list (NULL) has size 0; the memory view draws each next as an arrow.",
  ],
  ft_range: [
    "The array holds every integer from start to end included, so it has the distance between them plus one cells.",
    "It works in both directions: from 0 to -3 counts down.",
  ],
  ft_rrange: [
    "Like ft_range, but filled from end back to start.",
    "Allocate the distance plus one integers, and check malloc.",
  ],
  hidenp: [
    "The first string is hidden if its characters appear in the second, in order, possibly with others in between.",
    "Print 1 or 0 followed by a newline; the empty string is always hidden.",
  ],
  lcm: [
    "The least common multiple is a times b divided by their greatest common divisor.",
    "If either number is 0, the answer is 0.",
  ],
  paramsum: [
    "Print the number of arguments, not counting the program name, then a newline.",
    "You may only use write, so print the number digit by digit.",
  ],
  pgcd: [
    "Exactly two arguments; the greatest common divisor comes from repeatedly replacing the bigger number by the remainder.",
    "Print the result with a newline.",
  ],
  print_hex: [
    "Convert the argument with your own atoi, then print it in lower-case hexadecimal.",
    "Print the higher digits first: dividing by 16 and recursing is the shortest way.",
    "Zero prints 0.",
  ],
  rstr_capitalizer: [
    "For every argument, the last letter of each word becomes upper case and every other letter lower case.",
    "A letter is the last of its word when the next character is a blank or the end; print one line per argument.",
  ],
  str_capitalizer: [
    "For every argument, the first letter of each word becomes upper case and every other letter lower case.",
    "A letter starts a word when the character before it is a blank or it is at the start; one line per argument.",
  ],
  tab_mult: [
    "Print the multiplication table of the number from 1 to 9: \"1 x 9 = 9\" and so on.",
    "Only write is allowed, so you need your own way to print numbers.",
  ],
  // Level 4
  flood_fill: [
    "The starting cell, and every cell it reaches through up, down, left and right neighbours holding the same character, becomes 'F'. No diagonals.",
    "Stop at the edges of the area and at cells with another character: check the bounds before reading a cell.",
    "Recursion is the natural fit; watch the frames pile up in the memory view.",
  ],
  fprime: [
    "Divide by the smallest factor while it divides the number, then try the next one, printing each factor.",
    "Separate the factors with '*', print 1 for the number 1, and end with a newline.",
  ],
  ft_itoa: [
    "Count the characters first: the digits, plus one for a minus sign, plus one for the terminator.",
    "INT_MIN has no positive int: work in a long, or handle it on its own.",
    "Write the digits from the right end towards the left.",
  ],
  ft_list_foreach: [
    "Call the function on each node's data, following next until NULL.",
    "Pass the data, not the node.",
  ],
  ft_list_remove_if: [
    "Remove every node whose data matches, according to cmp returning 0.",
    "Removing the first node changes the head itself: that is why you get the address of the pointer to the first node.",
    "Free each removed node, and keep the link to the next one before freeing.",
  ],
  ft_split: [
    "Count the words first to allocate the array (plus one for the final NULL), then copy each word into its own block.",
    "Words are separated by spaces, tabs and newlines; several in a row make no empty words.",
  ],
  rev_wstr: [
    "Print the words of the string in reverse order, separated by single spaces.",
    "Walk from the end: find each word's start, print it, and add a space if more words remain.",
  ],
  rostring: [
    "Move the first word to the end: print the other words with single spaces, then the first word.",
    "Watch blanks at the start and the end, and a string with only one word.",
  ],
  sort_int_tab: [
    "Sort the array in place, in ascending order; a simple bubble or selection sort is enough.",
    "Duplicates must stay, and sizes 0 and 1 need no work.",
  ],
  sort_list: [
    "Sort by swapping the data of neighbouring nodes while cmp says they are out of order; restart from the head after a swap.",
    "Return the head of the list. Here, cmp returns 0 when the two values are in the wrong order.",
  ],
};
