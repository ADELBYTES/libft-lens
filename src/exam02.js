// Exam Rank 02: the 56 exercises of alexhiguera/Exam_Rank_02_42_School
// (MIT licence, see THIRD_PARTY_NOTICES.md): subjects, reference solutions
// and headers. The test drivers for function exercises and the extra cases
// are ours. A program is graded on the subject's example command lines, the
// extra cases and a few generic ones; a function through its driver's main.

export const EXAM_LEVELS = [["first_word", "fizzbuzz", "ft_putstr", "ft_strcpy", "ft_strlen", "ft_swap", "repeat_alpha", "rev_print", "rot_13", "rotone", "search_and_replace", "ulstr"], ["alpha_mirror", "camel_to_snake", "do_op", "ft_atoi", "ft_strcmp", "ft_strcspn", "ft_strdup", "ft_strpbrk", "ft_strrev", "ft_strspn", "is_power_of_2", "last_word", "max", "print_bits", "reverse_bits", "snake_to_camel", "swap_bits", "union", "wdmatch"], ["add_prime_sum", "epur_str", "expand_str", "ft_atoi_base", "ft_list_size", "ft_range", "ft_rrange", "hidenp", "lcm", "paramsum", "pgcd", "print_hex", "rstr_capitalizer", "str_capitalizer", "tab_mult"], ["flood_fill", "fprime", "ft_itoa", "ft_list_foreach", "ft_list_remove_if", "ft_split", "rev_wstr", "rostring", "sort_int_tab", "sort_list"]];

export const EXAM02 = {
 "first_word": {
  "level": 1,
  "kind": "program",
  "files": "first_word.c",
  "allowed": [
   "write"
  ],
  "subject": "Assignment name  : first_word\nExpected files   : first_word.c\nAllowed functions: write\n--------------------------------------------------------------------------------\n\nWrite a program that takes a string and displays its first word, followed by a\nnewline.\n\nA word is a section of string delimited by spaces/tabs or by the start/end of\nthe string.\n\nIf the number of parameters is not 1, or if there are no words, simply display\na newline.\n\nExamples:\n\n$> ./first_word \"FOR PONY\" | cat -e\nFOR$\n$> ./first_word \"this        ...    is sparta, then again, maybe    not\" | cat -e\nthis$\n$> ./first_word \"   \" | cat -e\n$\n$> ./first_word \"a\" \"b\" | cat -e\n$\n$> ./first_word \"  lorem,ipsum  \" | cat -e\nlorem,ipsum$\n$>\n",
  "solution": "#include <unistd.h>\n\nvoid\tfirst_word(char *str)\n{\n\tint\ti;\n\n\ti = 0;\n\twhile (str[i] == ' ' || str[i] == '\\t')\n\t\ti++;\n\twhile (str[i] != ' ' && str[i] != '\\t' && str[i] != '\\0')\n\t{\n\t\twrite(1, &str[i], 1);\n\t\ti++;\n\t}\n}\n\nint\tmain(int argc, char **argv)\n{\n\tif (argc == 2)\n\t\tfirst_word(argv[1]);\n\twrite(1, \"\\n\", 1);\n\treturn (0);\n}\n",
  "headers": {},
  "numeric": false,
  "extra": []
 },
 "fizzbuzz": {
  "level": 1,
  "kind": "program",
  "files": "fizzbuzz.c",
  "allowed": [
   "write"
  ],
  "subject": "Assignment name  : fizzbuzz\nExpected files   : fizzbuzz.c\nAllowed functions: write\n--------------------------------------------------------------------------------\n\nWrite a program that prints the numbers from 1 to 100, each separated by a\nnewline.\n\nIf the number is a multiple of 3, it prints 'fizz' instead.\n\nIf the number is a multiple of 5, it prints 'buzz' instead.\n\nIf the number is both a multiple of 3 and a multiple of 5, it prints 'fizzbuzz' instead.\n\nExample:\n\n$>./fizzbuzz\n1\n2\nfizz\n4\nbuzz\nfizz\n7\n8\nfizz\nbuzz\n11\nfizz\n13\n14\nfizzbuzz\n[...]\n97\n98\nfizz\nbuzz\n$>\n",
  "solution": "#include <unistd.h>\n\nvoid\tput_num(int n)\n{\n\tchar\t*decimal;\n\n\tdecimal = \"0123456789\";\n\tif (n > 9)\n\t\tput_num(n / 10);\n\twrite(1, &decimal[n % 10], 1);\n}\n\nvoid\tfizzbuzz(int len)\n{\n\tint\ti;\n\n\ti = 1;\n\twhile (i < len)\n\t{\n\t\tif (i % 15 == 0)\n\t\t\twrite(1, \"fizzbuzz\", 8);\n\t\telse if (i % 3 == 0)\n\t\t\twrite(1, \"fizz\", 4);\n\t\telse if (i % 5 == 0)\n\t\t\twrite(1, \"buzz\", 4);\n\t\telse\n\t\t\tput_num(i);\n\t\ti++;\n\t\twrite(1, \"\\n\", 1);\n\t}\n}\n\nint\tmain(void)\n{\n\tfizzbuzz(101);\n\treturn (0);\n}\n",
  "headers": {},
  "numeric": false,
  "extra": []
 },
 "ft_putstr": {
  "level": 1,
  "kind": "function",
  "files": "ft_putstr.c",
  "allowed": [
   "write"
  ],
  "subject": "Assignment name  : ft_putstr\nExpected files   : ft_putstr.c\nAllowed functions: write\n--------------------------------------------------------------------------------\n\nWrite a function that displays a string on the standard output.\n\nThe pointer passed to the function contains the address of the string's first\ncharacter.\n\nYour function must be declared as follows:\n\nvoid\tft_putstr(char *str);\n",
  "solution": "#include <unistd.h>\n\nvoid\tft_putstr(char *str)\n{\n\tint\ti;\n\n\ti = 0;\n\twhile (str[i] != '\\0')\n\t{\n\t\twrite(1, &str[i], 1);\n\t\ti++;\n\t}\n}\n\n/*int\tmain(int argc, char **argv)\n{\n\tif (argc == 2)\n\t\tft_putstr(argv[1]);\n\twrite(1, \"\\n\", 1);\n\treturn (0);\n}*/\n",
  "headers": {},
  "driver": "int\tmain(void)\n{\n\tft_putstr(\"Hello, 42!\");\n\tft_putstr(\"\\n\");\n\tft_putstr(\"\");\n\tft_putstr(\"tab\\there and spaces  \\n\");\n\treturn (0);\n}\n"
 },
 "ft_strcpy": {
  "level": 1,
  "kind": "function",
  "files": "ft_strcpy.c",
  "allowed": [],
  "subject": "Assignment name  : ft_strcpy\nExpected files   : ft_strcpy.c\nAllowed functions:\n--------------------------------------------------------------------------------\n\nReproduce the behavior of the function strcpy (man strcpy).\n\nYour function must be declared as follows:\n\nchar    *ft_strcpy(char *s1, char *s2);\n",
  "solution": "char\t*ft_strcpy(char *s1, char *s2)\n{\n\tint\ti;\n\n\ti = 0;\n\twhile (s2[i] != '\\0')\n\t{\n\t\ts1[i] = s2[i];\n\t\ti++;\n\t}\n\ts1[i] = '\\0';\n\treturn (s1);\n}\n",
  "headers": {},
  "driver": "int\tmain(void)\n{\n\tchar\tbuf[32];\n\tchar\t*r;\n\n\tr = ft_strcpy(buf, \"copy me\");\n\tprintf(\"%s %d\\n\", buf, r == buf);\n\tr = ft_strcpy(buf, \"\");\n\tprintf(\"[%s] %d\\n\", buf, r == buf);\n\tr = ft_strcpy(buf, \"a\\tb c\");\n\tprintf(\"[%s] %d\\n\", buf, r == buf);\n\treturn (0);\n}\n"
 },
 "ft_strlen": {
  "level": 1,
  "kind": "function",
  "files": "ft_strlen.c",
  "allowed": [],
  "subject": "Assignment name  : ft_strlen\nExpected files   : ft_strlen.c\nAllowed functions:\n--------------------------------------------------------------------------------\n\nWrite a function that returns the length of a string.\n\nYour function must be declared as follows:\n\nint\tft_strlen(char *str);\n",
  "solution": "int\tft_strlen(char *str)\n{\n\tint\tlen;\n\n\tlen = 0;\n\twhile (str[len] != '\\0')\n\t\tlen++;\n\treturn (len);\n}\n",
  "headers": {},
  "driver": "int\tmain(void)\n{\n\tprintf(\"%d\\n\", ft_strlen(\"hello\"));\n\tprintf(\"%d\\n\", ft_strlen(\"\"));\n\tprintf(\"%d\\n\", ft_strlen(\"a b\\tc\\n\"));\n\treturn (0);\n}\n"
 },
 "ft_swap": {
  "level": 1,
  "kind": "function",
  "files": "ft_swap.c",
  "allowed": [],
  "subject": "Assignment name  : ft_swap\nExpected files   : ft_swap.c\nAllowed functions:\n--------------------------------------------------------------------------------\n\nWrite a function that swaps the contents of two integers the adresses of which\nare passed as parameters.\n\nYour function must be declared as follows:\n\nvoid\tft_swap(int *a, int *b);\n",
  "solution": "void\tft_swap(int *a, int *b)\n{\n\tint\ttemp;\n\n\ttemp = *a;\n\t*a = *b;\n\t*b = temp;\n}\n",
  "headers": {},
  "driver": "int\tmain(void)\n{\n\tint\ta;\n\tint\tb;\n\n\ta = 1;\n\tb = 2;\n\tft_swap(&a, &b);\n\tprintf(\"%d %d\\n\", a, b);\n\ta = -5;\n\tb = 42;\n\tft_swap(&a, &b);\n\tprintf(\"%d %d\\n\", a, b);\n\treturn (0);\n}\n"
 },
 "repeat_alpha": {
  "level": 1,
  "kind": "program",
  "files": "repeat_alpha.c",
  "allowed": [
   "write"
  ],
  "subject": "Assignment name  : repeat_alpha\nExpected files   : repeat_alpha.c\nAllowed functions: write\n--------------------------------------------------------------------------------\n\nWrite a program called repeat_alpha that takes a string and display it\nrepeating each alphabetical character as many times as its alphabetical index,\nfollowed by a newline.\n\n'a' becomes 'a', 'b' becomes 'bb', 'e' becomes 'eeeee', etc...\n\nCase remains unchanged.\n\nIf the number of arguments is not 1, just display a newline.\n\nExamples:\n\n$>./repeat_alpha \"abc\"\nabbccc\n$>./repeat_alpha \"Alex.\" | cat -e\nAlllllllllllleeeeexxxxxxxxxxxxxxxxxxxxxxxx.$\n$>./repeat_alpha 'abacadaba 42!' | cat -e\nabbacccaddddabba 42!$\n$>./repeat_alpha | cat -e\n$\n$>\n$>./repeat_alpha \"\" | cat -e\n$\n$>\n",
  "solution": "#include <unistd.h>\n\nvoid\tft_putchar(char c, int i)\n{\n\twhile (i > 0)\n\t{\n\t\twrite(1, &c, 1);\n\t\t--i;\n\t}\n}\n\nvoid\trepeat_alpha(char *str)\n{\n\tint\t\ti;\n\n\ti = 0;\n\twhile (str[i] != '\\0')\n\t{\n\t\tif (str[i] >= 'A' && str[i] <= 'Z')\n\t\t{\n\t\t\tft_putchar(str[i], str[i] + 1 - 'A');\n\t\t}\n\t\telse if (str[i] >= 'a' && str[i] <= 'z')\n\t\t{\n\t\t\tft_putchar(str[i], str[i] + 1 - 'a');\n\t\t}\n\t\telse\n\t\t\twrite(1, &str[i], 1);\n\t\ti++;\n\t}\n}\n\nint\tmain(int argc, char **argv)\n{\n\tif (argc == 2)\n\t\trepeat_alpha(argv[1]);\n\twrite(1, \"\\n\", 1);\n\treturn (0);\n}\n",
  "headers": {},
  "numeric": false,
  "extra": []
 },
 "rev_print": {
  "level": 1,
  "kind": "program",
  "files": "rev_print.c",
  "allowed": [
   "write"
  ],
  "subject": "Assignment name  : rev_print\nExpected files   : rev_print.c\nAllowed functions: write\n--------------------------------------------------------------------------------\n\nWrite a program that takes a string, and displays the string in reverse\nfollowed by a newline.\n\nIf the number of parameters is not 1, the program displays a newline.\n\nExamples:\n\n$> ./rev_print \"zaz\" | cat -e\nzaz$\n$> ./rev_print \"dub0 a POIL\" | cat -e\nLIOP a 0bud$\n$> ./rev_print | cat -e\n$\n",
  "solution": "#include <unistd.h>\n\nvoid\trev_print(char *str)\n{\n\tint\ti;\n\n\ti = 0;\n\twhile (str[i] != 0)\n\t\ti++;\n\ti--;\n\twhile (i >= 0)\n\t{\n\t\twrite(1, &str[i], 1);\n\t\t--i;\n\t}\n}\n\nint\tmain(int argc, char **argv)\n{\n\tif (argc == 2)\n\t\trev_print(argv[1]);\n\twrite(1, \"\\n\", 1);\n\treturn (0);\n}\n",
  "headers": {},
  "numeric": false,
  "extra": []
 },
 "rot_13": {
  "level": 1,
  "kind": "program",
  "files": "rot_13.c",
  "allowed": [
   "write"
  ],
  "subject": "Assignment name  : rot_13\nExpected files   : rot_13.c\nAllowed functions: write\n--------------------------------------------------------------------------------\n\nWrite a program that takes a string and displays it, replacing each of its\nletters by the letter 13 spaces ahead in alphabetical order.\n\n'z' becomes 'm' and 'Z' becomes 'M'. Case remains unaffected.\n\nThe output will be followed by a newline.\n\nIf the number of arguments is not 1, the program displays a newline.\n\nExample:\n\n$>./rot_13 \"abc\"\nnop\n$>./rot_13 \"My horse is Amazing.\" | cat -e\nZl ubefr vf Nznmvat.$\n$>./rot_13 \"AkjhZ zLKIJz , 23y \" | cat -e\nNxwuM mYXVWm , 23l $\n$>./rot_13 | cat -e\n$\n$>\n$>./rot_13 \"\" | cat -e\n$\n$>\n",
  "solution": "#include <unistd.h>\n\nchar\t*rot_13(char *str)\n{\n\tint\t\ti;\n\n\ti = 0;\n\twhile (str[i] != '\\0')\n\t{\n\t\tif (str[i] >= 'A' && str[i] <= 'Z')\n\t\t\tstr[i] = ((str[i] - 'A' + 13) % 26) + 'A';\n\t\telse if (str[i] >= 'a' && str[i] <= 'z')\n\t\t\tstr[i] = ((str[i] - 'a' + 13) % 26) + 'a';\n\t\twrite(1, &str[i], 1);\n\t\ti++;\n\t}\n\treturn (str);\n}\n\nint\tmain(int argc, char **argv)\n{\n\tif (argc == 2)\n\t\trot_13(argv[1]);\n\twrite(1, \"\\n\", 1);\n\treturn (0);\n}\n",
  "headers": {},
  "numeric": false,
  "extra": [
   [
    "The quick brown fox jumps over the lazy dog, Zz!"
   ]
  ]
 },
 "rotone": {
  "level": 1,
  "kind": "program",
  "files": "rotone.c",
  "allowed": [
   "write"
  ],
  "subject": "Assignment name  : rotone\nExpected files   : rotone.c\nAllowed functions: write\n--------------------------------------------------------------------------------\n\nWrite a program that takes a string and displays it, replacing each of its\nletters by the next one in alphabetical order.\n\n'z' becomes 'a' and 'Z' becomes 'A'. Case remains unaffected.\n\nThe output will be followed by a \\n.\n\nIf the number of arguments is not 1, the program displays \\n.\n\nExample:\n\n$>./rotone \"abc\"\nbcd\n$>./rotone \"Les stagiaires du staff ne sentent pas toujours tres bon.\" | cat -e\nMft tubhjbjsft ev tubgg of tfoufou qbt upvkpvst usft cpo.$\n$>./rotone \"AkjhZ zLKIJz , 23y \" | cat -e\nBlkiA aMLJKa , 23z $\n$>./rotone | cat -e\n$\n$>\n$>./rotone \"\" | cat -e\n$\n$>\n",
  "solution": "#include <unistd.h>\n\nvoid\trotone(char *str)\n{\n\tchar\tc;\n\tint\t\ti;\n\n\ti = 0;\n\twhile (str[i] != '\\0')\n\t{\n\t\tif (str[i] >= 'a' && str[i] <= 'z')\n\t\t\tc = (str[i] - 'a' + 1) % 26 + 'a';\n\t\telse if (str[i] >= 'A' && str[i] <= 'Z')\n\t\t\tc = (str[i] - 'A' + 1) % 26 + 'A';\n\t\telse\n\t\t\tc = str[i];\n\t\twrite(1, &c, 1);\n\t\ti++;\n\t}\n}\n\nint\tmain(int argc, char **argv)\n{\n\tif (argc == 2)\n\t\trotone(argv[1]);\n\twrite(1, \"\\n\", 1);\n\treturn (0);\n}\n",
  "headers": {},
  "numeric": false,
  "extra": [
   [
    "The quick brown fox, Zz!"
   ]
  ]
 },
 "search_and_replace": {
  "level": 1,
  "kind": "program",
  "files": "search_and_replace.c",
  "allowed": [
   "write",
   "exit"
  ],
  "subject": "Assignment name  : search_and_replace\nExpected files   : search_and_replace.c\nAllowed functions: write, exit\n--------------------------------------------------------------------------------\n\nWrite a program called search_and_replace that takes 3 arguments, the first\narguments is a string in which to replace a letter (2nd argument) by\nanother one (3rd argument).\n\nIf the number of arguments is not 3, just display a newline.\n\nIf the second argument is not contained in the first one (the string)\nthen the program simply rewrites the string followed by a newline.\n\nExamples:\n$>./search_and_replace \"Papache est un sabre\" \"a\" \"o\"\nPopoche est un sobre\n$>./search_and_replace \"zaz\" \"art\" \"zul\" | cat -e\n$\n$>./search_and_replace \"zaz\" \"r\" \"u\" | cat -e\nzaz$\n$>./search_and_replace \"jacob\" \"a\" \"b\" \"c\" \"e\" | cat -e\n$\n$>./search_and_replace \"ZoZ eT Dovid oiME le METol.\" \"o\" \"a\" | cat -e\nZaZ eT David aiME le METal.$\n$>./search_and_replace \"wNcOre Un ExEmPle Pas Facilw a Ecrirw \" \"w\" \"e\" | cat -e\neNcOre Un ExEmPle Pas Facile a Ecrire $\n",
  "solution": "#include <unistd.h>\n\nvoid\tsearch_and_replace(char *str, char search, char replace)\n{\n\tint\ti;\n\n\ti = 0;\n\twhile (str[i] != '\\0')\n\t{\n\t\tif (str[i] == search)\n\t\t\twrite(1, &replace, 1);\n\t\telse\n\t\t\twrite(1, &str[i], 1);\n\t\ti++;\n\t}\n}\n\nint\tmain(int argc, char **argv)\n{\n\tif (argc == 4 && argv[2][0] && !argv[2][1] && argv[3][0] && !argv[3][1])\n\t\tsearch_and_replace(argv[1], argv[2][0], argv[3][0]);\n\twrite(1, \"\\n\", 1);\n\treturn (0);\n}\n",
  "headers": {},
  "numeric": false,
  "extra": [
   [
    "Papache est un sabre",
    "a",
    "o"
   ],
   [
    "zaz",
    "art",
    "zul"
   ],
   [
    "jacob",
    "a",
    "b",
    "c",
    "e"
   ]
  ]
 },
 "ulstr": {
  "level": 1,
  "kind": "program",
  "files": "ulstr.c",
  "allowed": [
   "write"
  ],
  "subject": "Assignment name  : ulstr\nExpected files   : ulstr.c\nAllowed functions: write\n--------------------------------------------------------------------------------\n\nWrite a program that takes a string and reverses the case of all its letters.\nOther characters remain unchanged.\n\nYou must display the result followed by a '\\n'.\n\nIf the number of arguments is not 1, the program displays '\\n'.\n\nExamples :\n\n$>./ulstr \"L'eSPrit nE peUt plUs pRogResSer s'Il staGne et sI peRsIsTent VAnIte et auto-justification.\" | cat -e\nl'EspRIT Ne PEuT PLuS PrOGrESsER S'iL STAgNE ET Si PErSiStENT vaNiTE ET AUTO-JUSTIFICATION.$\n$>./ulstr \"S'enTOuRer dE sECreT eSt uN sIGnE De mAnQuE De coNNaiSSanCe.  \" | cat -e\ns'ENtoUrER De SecREt EsT Un SigNe dE MaNqUe dE COnnAIssANcE.  $\n$>./ulstr \"3:21 Ba  tOut  moUn ki Ka di KE m'en Ka fe fot\" | cat -e\n3:21 bA  ToUT  MOuN KI kA DI ke M'EN kA FE FOT$\n$>./ulstr | cat -e\n$\n",
  "solution": "#include <unistd.h>\n\nvoid\tulstr(char *str)\n{\n\tint\ti;\n\n\ti = 0;\n\twhile (str[i] != '\\0')\n\t{\n\t\tif (str[i] >= 'A' && str[i] <= 'Z')\n\t\t{\n\t\t\tstr[i] += 32;\n\t\t\twrite(1, &str[i], 1);\n\t\t}\n\t\telse if (str[i] >= 'a' && str[i] <= 'z')\n\t\t{\n\t\t\tstr[i] -= 32;\n\t\t\twrite(1, &str[i], 1);\n\t\t}\n\t\telse\n\t\t\twrite(1, &str[i], 1);\n\t\ti++;\n\t}\n}\n\nint\tmain(int argc, char **argv)\n{\n\tif (argc == 2)\n\t\tulstr(argv[1]);\n\twrite(1, \"\\n\", 1);\n\treturn (0);\n}\n",
  "headers": {},
  "numeric": false,
  "extra": [
   [
    "L'eSPrit nE peUt plUs pRogResSer s'Il staGne"
   ]
  ]
 },
 "alpha_mirror": {
  "level": 2,
  "kind": "program",
  "files": "alpha_mirror.c",
  "allowed": [
   "write"
  ],
  "subject": "Assignment name  : alpha_mirror\nExpected files   : alpha_mirror.c\nAllowed functions: write\n--------------------------------------------------------------------------------\n\nWrite a program called alpha_mirror that takes a string and displays this string\nafter replacing each alphabetical character by the opposite alphabetical\ncharacter, followed by a newline.\n\n'a' becomes 'z', 'Z' becomes 'A'\n'd' becomes 'w', 'M' becomes 'N'\n\nand so on.\n\nCase is not changed.\n\nIf the number of arguments is not 1, display only a newline.\n\nExamples:\n\n$>./alpha_mirror \"abc\"\nzyx\n$>./alpha_mirror \"My horse is Amazing.\" | cat -e\nNb slihv rh Znzarmt.$\n$>./alpha_mirror | cat -e\n$\n$>\n",
  "solution": "#include <unistd.h>\n\nvoid\talpha_mirror(char *str)\n{\n\tchar\tmirror;\n\tint\t\ti;\n\n\ti = 0;\n\twhile (str[i] != '\\0')\n\t{\n\t\tif (str[i] >= 'a' && str[i] <= 'z')\n\t\t\tmirror = 'z' - (str[i] - 'a');\n\t\telse if (str[i] >= 'A' && str[i] <= 'Z')\n\t\t\tmirror = 'Z' - (str[i] - 'A');\n\t\telse\n\t\t\tmirror = str[i];\n\t\twrite(1, &mirror, 1);\n\t\ti++;\n\t}\n}\n\nint\tmain(int argc, char **argv)\n{\n\tif (argc == 2)\n\t\talpha_mirror(argv[1]);\n\twrite(1, \"\\n\", 1);\n\treturn (0);\n}\n",
  "headers": {},
  "numeric": false,
  "extra": []
 },
 "camel_to_snake": {
  "level": 2,
  "kind": "program",
  "files": "camel_to_snake.c",
  "allowed": [
   "malloc",
   "realloc",
   "write"
  ],
  "subject": "Assignment name  : camel_to_snake\nExpected files   : camel_to_snake.c\nAllowed functions: malloc, realloc, write\n--------------------------------------------------------------------------------\n\nWrite a program that takes a single string in lowerCamelCase format\nand converts it into a string in snake_case format.\n\nA lowerCamelCase string is a string where each word begins with a capital letter\nexcept for the first one.\n\nA snake_case string is a string where each word is in lower case, separated by\nan underscore \"_\".\n\nExamples:\n$>./camel_to_snake \"hereIsACamelCaseWord\"\nhere_is_a_camel_case_word\n$>./camel_to_snake \"helloWorld\" | cat -e\nhello_world$\n$>./camel_to_snake | cat -e\n$\n",
  "solution": "#include <unistd.h>\n#include <stdlib.h>\n\nint\tsnake_len(char *str)\n{\n\tint\tlen;\n\tint\ti;\n\n\ti = 0;\n\tlen = 0;\n\twhile (str[i] != '\\0')\n\t{\n\t\tif (str[i] >= 'A' && str[i] <= 'Z' && i != 0)\n\t\t\tlen++;\n\t\tlen++;\n\t\ti++;\n\t}\n\treturn (len);\n}\n\nchar\t*camel_to_snake(char *str)\n{\n\tchar\t*snake;\n\tint\t\tlen;\n\tint\t\ti;\n\tint\t\tj;\n\n\tlen = snake_len(str);\n\tsnake = (char *)malloc((len + 1) * sizeof(char));\n\ti = 0;\n\tj = 0;\n\twhile (j <= len)\n\t{\n\t\tif (str[i] >= 'A' && str[i] <= 'Z')\n\t\t{\n\t\t\tif (i != 0)\n\t\t\t\tsnake[j++] = '_';\n\t\t\tsnake[j] = str[i] + 32;\n\t\t}\n\t\telse\n\t\t\tsnake[j] = str[i];\n\t\tj++;\n\t\ti++;\n\t}\n\tsnake[len] = '\\0';\n\treturn (snake);\n}\n\nint\tmain(int argc, char **argv)\n{\n\tif (argc == 2)\n\t\twrite(1, camel_to_snake(argv[1]), snake_len(argv[1]));\n\twrite(1, \"\\n\", 1);\n\treturn (0);\n}\n",
  "headers": {},
  "numeric": false,
  "extra": []
 },
 "do_op": {
  "level": 2,
  "kind": "program",
  "files": "*.c, *.h",
  "allowed": [
   "atoi",
   "printf",
   "write"
  ],
  "subject": "Assignment name  : do_op\nExpected files   : *.c, *.h\nAllowed functions: atoi, printf, write\n--------------------------------------------------------------------------------\n\nWrite a program that takes three strings:\n- The first and the third one are representations of base-10 signed integers\n  that fit in an int.\n- The second one is an arithmetic operator chosen from: + - * / %\n\nThe program must display the result of the requested arithmetic operation,\nfollowed by a newline. If the number of parameters is not 3, the program\njust displays a newline.\n\nYou can assume the string have no mistakes or extraneous characters. Negative\nnumbers, in input or output, will have one and only one leading '-'. The\nresult of the operation fits in an int.\n\nExamples:\n\n$> ./do_op \"123\" \"*\" 456 | cat -e\n56088$\n$> ./do_op \"9828\" \"/\" 234 | cat -e\n42$\n$> ./do_op \"1\" \"+\" \"-43\" | cat -e\n-42$\n$> ./do_op | cat -e\n$\n",
  "solution": "#include <stdio.h>\n#include <unistd.h>\n#include <stdlib.h>\n\nint\tdo_op(int a, char op, int b)\n{\n\tint\tresult;\n\n\tresult = 0;\n\tif (op == '*')\n\t\tresult = a * b;\n\telse if (op == '+')\n\t\tresult = a + b;\n\telse if (op == '-')\n\t\tresult = a - b;\n\telse if (op == '/')\n\t\tresult = a / b;\n\telse if (op == '%')\n\t\tresult = a % b;\n\treturn (result);\n}\n\nint\tmain(int argc, char **argv)\n{\n\tif (argc == 4)\n\t\tprintf(\"%i\", do_op(atoi(argv[1]), argv[2][0], atoi(argv[3])));\n\tprintf(\"\\n\");\n\treturn (0);\n}\n",
  "headers": {},
  "numeric": true,
  "extra": [
   [
    "10",
    "%",
    "3"
   ],
   [
    "-7",
    "*",
    "6"
   ],
   [
    "5",
    "/",
    "2"
   ],
   [
    "2147483647",
    "+",
    "0"
   ]
  ]
 },
 "ft_atoi": {
  "level": 2,
  "kind": "function",
  "files": "ft_atoi.c",
  "allowed": [],
  "subject": "Assignment name  : ft_atoi\nExpected files   : ft_atoi.c\nAllowed functions: None\n--------------------------------------------------------------------------------\n\nWrite a function that converts the string argument str to an integer (type int)\nand returns it.\n\nIt works much like the standard atoi(const char *str) function, see the man.\n\nYour function must be declared as follows:\n\nint\tft_atoi(const char *str);\n",
  "solution": "int\tft_atoi(char *str)\n{\n\tint\tresult;\n\tint\tsign;\n\tint\ti;\n\n\ti = 0;\n\twhile (str[i] == ' ' || str[i] == '\\t' || str[i] == '\\r' || str[i] == '\\f'\n\t\t|| str[i] == '\\n' || str[i] == '\\v')\n\t\ti++;\n\tsign = 1;\n\tif (str[i] == '+' || str[i] == '-')\n\t{\n\t\tif (str[i] == '-')\n\t\t\tsign *= -1;\n\t\ti++;\n\t}\n\tresult = 0;\n\twhile (str[i] >= '0' && str[i] <= '9')\n\t{\n\t\tresult = result * 10 + (str[i] - '0');\n\t\ti++;\n\t}\n\treturn (sign * result);\n}\n\n/*\n#include <stdio.h>\n\nint\tmain(void)\n{\n\tprintf(\"%i\\n\", ft_atoi(\"-34855\"));\n\treturn (0);\n}\n */\n",
  "headers": {},
  "driver": "int\tmain(void)\n{\n\tprintf(\"%d\\n\", ft_atoi(\"42\"));\n\tprintf(\"%d\\n\", ft_atoi(\"-17\"));\n\tprintf(\"%d\\n\", ft_atoi(\"0\"));\n\tprintf(\"%d\\n\", ft_atoi(\"123abc\"));\n\tprintf(\"%d\\n\", ft_atoi(\"abc\"));\n\tprintf(\"%d\\n\", ft_atoi(\"2147483647\"));\n\treturn (0);\n}\n"
 },
 "ft_strcmp": {
  "level": 2,
  "kind": "function",
  "files": "ft_strcmp.c",
  "allowed": [],
  "subject": "Assignment name  : ft_strcmp\nExpected files   : ft_strcmp.c\nAllowed functions:\n--------------------------------------------------------------------------------\n\nReproduce the behavior of the function strcmp (man strcmp).\n\nYour function must be declared as follows:\n\nint    ft_strcmp(char *s1, char *s2);\n",
  "solution": "int\tft_strcmp(char *s1, char *s2)\n{\n\tint\ti;\n\n\ti = 0;\n\twhile (s1[i] == s2[i] && (s1[i] != '\\0' || s2[i] != '\\0'))\n\t\ti++;\n\treturn (s1[i] - s2[i]);\n}\n\n/* #include <stdio.h>\n#include <string.h>\n\nint\tmain(int argc, char **argv)\n{\n\tif (argc == 3)\n\t\tprintf(\"%d\\n\", ft_strcmp(argv[1], argv[2]));\n\treturn (0);\n} */\n",
  "headers": {},
  "driver": "int\tmain(void)\n{\n\tint\tr;\n\n\tr = ft_strcmp(\"abc\", \"abc\");\n\tprintf(\"%d\\n\", (r > 0) - (r < 0));\n\tr = ft_strcmp(\"abc\", \"abd\");\n\tprintf(\"%d\\n\", (r > 0) - (r < 0));\n\tr = ft_strcmp(\"abd\", \"abc\");\n\tprintf(\"%d\\n\", (r > 0) - (r < 0));\n\tr = ft_strcmp(\"\", \"a\");\n\tprintf(\"%d\\n\", (r > 0) - (r < 0));\n\tr = ft_strcmp(\"ab\", \"a\");\n\tprintf(\"%d\\n\", (r > 0) - (r < 0));\n\treturn (0);\n}\n"
 },
 "ft_strcspn": {
  "level": 2,
  "kind": "function",
  "files": "ft_strcspn.c",
  "allowed": [],
  "subject": "Assignment name\t: ft_strcspn\nExpected files\t: ft_strcspn.c\nAllowed functions: None\n---------------------------------------------------------------\n\nReproduce exactly the behavior of the function strcspn\n(man strcspn).\n\nThe function should be prototyped as follows:\n\nsize_t\tft_strcspn(const char *s, const char *reject);\n",
  "solution": "#include <stddef.h>\n\nsize_t\tft_strcspn(const char *s, const char *reject)\n{\n\tsize_t\ti;\n\tsize_t\tj;\n\n\ti = 0;\n\twhile (s[i] != '\\0')\n\t{\n\t\tj = 0;\n\t\twhile (reject[j] != '\\0')\n\t\t{\n\t\t\tif (s[i] == reject[j])\n\t\t\t\treturn (i);\n\t\t\tj++;\n\t\t}\n\t\ti++;\n\t}\n\treturn (i);\n}\n\n/* #include <stdlib.h>\n#include <stdio.h>\n\nint\tmain(int argc, char **argv)\n{\n\tif (argc == 3)\n\t\tprintf(\"%lu\", ft_strcspn(argv[1], argv[2]));\n\tprintf(\"\\n\");\n\treturn (0);\n}\n */\n",
  "headers": {},
  "driver": "int\tmain(void)\n{\n\tprintf(\"%zu\\n\", ft_strcspn(\"hello world\", \" \"));\n\tprintf(\"%zu\\n\", ft_strcspn(\"abc\", \"xyz\"));\n\tprintf(\"%zu\\n\", ft_strcspn(\"\", \"a\"));\n\tprintf(\"%zu\\n\", ft_strcspn(\"abc\", \"\"));\n\tprintf(\"%zu\\n\", ft_strcspn(\"test\", \"st\"));\n\treturn (0);\n}\n"
 },
 "ft_strdup": {
  "level": 2,
  "kind": "function",
  "files": "ft_strdup.c",
  "allowed": [
   "malloc"
  ],
  "subject": "Assignment name  : ft_strdup\nExpected files   : ft_strdup.c\nAllowed functions: malloc\n--------------------------------------------------------------------------------\n\nReproduce the behavior of the function strdup (man strdup).\n\nYour function must be declared as follows:\n\nchar    *ft_strdup(char *src);\n",
  "solution": "#include <stdlib.h>\n\nint\tft_strlen(char *src)\n{\n\tint\tlen;\n\n\tlen = 0;\n\twhile (src[len] != '\\0')\n\t\tlen++;\n\treturn (len);\n}\n\nchar\t*ft_strdup(char *src)\n{\n\tchar\t*dup;\n\tint\t\tlen;\n\tint\t\ti;\n\n\tlen = ft_strlen(src);\n\tdup = (char *)malloc((len + 1) * sizeof(char));\n\ti = 0;\n\twhile (src[i] != '\\0')\n\t{\n\t\tdup[i] = src[i];\n\t\ti++;\n\t}\n\tdup[i] = '\\0';\n\treturn (dup);\n}\n\n/* int\tmain(int argc, char **argv)\n{\n\tif (argc == 2)\n\t\tprintf(\"%s\\n\", ft_strdup(argv[1]));\n\treturn (0);\n} */\n",
  "headers": {},
  "driver": "int\tmain(void)\n{\n\tchar\t*src;\n\tchar\t*r;\n\n\tsrc = \"dup me\";\n\tr = ft_strdup(src);\n\tprintf(\"%s %d\\n\", r, r != src);\n\tfree(r);\n\tr = ft_strdup(\"\");\n\tprintf(\"[%s]\\n\", r);\n\tfree(r);\n\treturn (0);\n}\n"
 },
 "ft_strpbrk": {
  "level": 2,
  "kind": "function",
  "files": "ft_strpbrk.c",
  "allowed": [],
  "subject": "Assignment name\t: ft_strpbrk\nExpected files\t: ft_strpbrk.c\nAllowed functions: None\n---------------------------------------------------------------\n\nReproduce exactly the behavior of the function strpbrk\n(man strpbrk).\n\nThe function should be prototyped as follows:\n\nchar\t*ft_strpbrk(const char *s1, const char *s2);\n",
  "solution": "char *ft_strpbrk(const char *s1, const char *s2) {\n  int i;\n  int j;\n\n  i = 0;\n  while (s1[i]) {\n    j = 0;\n    while (s2[j]) {\n      if (s1[i] == s2[j])\n        return ((char *)&s1[i]);\n      j++;\n    }\n    i++;\n  }\n  return (0);\n}\n",
  "headers": {},
  "driver": "int\tmain(void)\n{\n\tchar\t*s;\n\tchar\t*r;\n\n\ts = \"hello world\";\n\tr = ft_strpbrk(s, \"ow\");\n\tprintf(\"%d\\n\", r ? (int)(r - s) : -1);\n\tr = ft_strpbrk(s, \"xyz\");\n\tprintf(\"%d\\n\", r ? (int)(r - s) : -1);\n\tr = ft_strpbrk(s, \"\");\n\tprintf(\"%d\\n\", r ? (int)(r - s) : -1);\n\treturn (0);\n}\n"
 },
 "ft_strrev": {
  "level": 2,
  "kind": "function",
  "files": "ft_strrev.c",
  "allowed": [],
  "subject": "Assignment name  : ft_strrev\nExpected files   : ft_strrev.c\nAllowed functions:\n--------------------------------------------------------------------------------\n\nWrite a function that reverses (in-place) a string.\n\nIt must return its parameter.\n\nYour function must be declared as follows:\n\nchar    *ft_strrev(char *str);\n",
  "solution": "char *ft_strrev(char *str) {\n  int i;\n  int j;\n  char tmp;\n\n  i = 0;\n  j = 0;\n  while (str[j])\n    j++;\n  j--;\n  while (i < j) {\n    tmp = str[i];\n    str[i] = str[j];\n    str[j] = tmp;\n    i++;\n    j--;\n  }\n  return (str);\n}\n",
  "headers": {},
  "driver": "int\tmain(void)\n{\n\tchar\ta[] = \"hello\";\n\tchar\tb[] = \"ab\";\n\tchar\tc[] = \"\";\n\tchar\td[] = \"x\";\n\n\tprintf(\"%s %d\\n\", ft_strrev(a), ft_strrev(a) == a);\n\tprintf(\"%s\\n\", ft_strrev(b));\n\tprintf(\"[%s]\\n\", ft_strrev(c));\n\tprintf(\"%s\\n\", ft_strrev(d));\n\treturn (0);\n}\n"
 },
 "ft_strspn": {
  "level": 2,
  "kind": "function",
  "files": "ft_strspn.c",
  "allowed": [],
  "subject": "Assignment name\t: ft_strspn\nExpected files\t: ft_strspn.c\nAllowed functions: None\n---------------------------------------------------------------\n\nReproduce exactly the behavior of the strspn function \n(man strspn).\n\nThe function should be prototyped as follows:\n\nsize_t\tft_strspn(const char *s, const char *accept);\n",
  "solution": "#include <stddef.h>\n\nsize_t ft_strspn(const char *s, const char *accept) {\n  size_t i;\n  size_t j;\n  int found;\n\n  i = 0;\n  while (s[i]) {\n    j = 0;\n    found = 0;\n    while (accept[j]) {\n      if (s[i] == accept[j])\n        found = 1;\n      j++;\n    }\n    if (!found)\n      return (i);\n    i++;\n  }\n  return (i);\n}\n",
  "headers": {},
  "driver": "int\tmain(void)\n{\n\tprintf(\"%zu\\n\", ft_strspn(\"hello\", \"leh\"));\n\tprintf(\"%zu\\n\", ft_strspn(\"abc\", \"\"));\n\tprintf(\"%zu\\n\", ft_strspn(\"\", \"abc\"));\n\tprintf(\"%zu\\n\", ft_strspn(\"aaab\", \"a\"));\n\treturn (0);\n}\n"
 },
 "is_power_of_2": {
  "level": 2,
  "kind": "function",
  "files": "is_power_of_2.c",
  "allowed": [],
  "subject": "Assignment name  : is_power_of_2\nExpected files   : is_power_of_2.c\nAllowed functions: None\n--------------------------------------------------------------------------------\n\nWrite a function that determines if a given number is a power of 2.\n\nThis function returns 1 if the given number is a power of 2, otherwise it returns 0.\n\nYour function must be declared as follows:\n\nint\t    is_power_of_2(unsigned int n);\n",
  "solution": "int is_power_of_2(unsigned int n) {\n  if (n == 0)\n    return (0);\n  while (n % 2 == 0)\n    n /= 2;\n  return (n == 1);\n}\n",
  "headers": {},
  "driver": "int\tmain(void)\n{\n\tprintf(\"%d %d %d %d\\n\", is_power_of_2(0), is_power_of_2(1), is_power_of_2(2), is_power_of_2(3));\n\tprintf(\"%d %d %d\\n\", is_power_of_2(1024), is_power_of_2(1023), is_power_of_2(2147483648U));\n\treturn (0);\n}\n"
 },
 "last_word": {
  "level": 2,
  "kind": "program",
  "files": "last_word.c",
  "allowed": [
   "write"
  ],
  "subject": "Assignment name  : last_word\nExpected files   : last_word.c\nAllowed functions: write\n--------------------------------------------------------------------------------\n\nWrite a program that takes a string and displays its last word followed by a \\n.\n\nA word is a section of string delimited by spaces/tabs or by the start/end of\nthe string.\n\nIf the number of parameters is not 1, or there are no words, display a newline.\n\nExample:\n\n$> ./last_word \"FOR PONY\" | cat -e\nPONY$\n$> ./last_word \"this        ...       is sparta, then again, maybe    not\" | cat -e\nnot$\n$> ./last_word \"   \" | cat -e\n$\n$> ./last_word \"a\" \"b\" | cat -e\n$\n$> ./last_word \"  lorem,ipsum  \" | cat -e\nlorem,ipsum$\n$>\n",
  "solution": "#include <unistd.h>\n\nvoid\tlast_word(char *str)\n{\n\tint\ti;\n\tint\tstart;\n\tint\tend;\n\n\ti = 0;\n\twhile (str[i])\n\t\ti++;\n\ti--;\n\twhile (i >= 0 && (str[i] == ' ' || str[i] == '\\t'))\n\t\ti--;\n\tend = i;\n\twhile (i >= 0 && str[i] != ' ' && str[i] != '\\t')\n\t\ti--;\n\tstart = i + 1;\n\twhile (start <= end)\n\t\twrite(1, &str[start++], 1);\n}\n\nint\tmain(int argc, char **argv)\n{\n\tif (argc == 2)\n\t\tlast_word(argv[1]);\n\twrite(1, \"\\n\", 1);\n\treturn (0);\n}\n",
  "headers": {},
  "numeric": false,
  "extra": []
 },
 "max": {
  "level": 2,
  "kind": "function",
  "files": "max.c",
  "allowed": [],
  "subject": "Assignment name  : max\nExpected files   : max.c\nAllowed functions:\n--------------------------------------------------------------------------------\n\nWrite the following function:\n\nint\t\tmax(int* tab, unsigned int len);\n\nThe first parameter is an array of int, the second is the number of elements in\nthe array.\n\nThe function returns the largest number found in the array.\n\nIf the array is empty, the function returns 0.\n",
  "solution": "int\tmax(int *tab, unsigned int len)\n{\n\tint\t\t\t\tresult;\n\tunsigned int\ti;\n\n\tif (len == 0)\n\t\treturn (0);\n\tresult = tab[0];\n\ti = 1;\n\twhile (i < len)\n\t{\n\t\tif (tab[i] > result)\n\t\t\tresult = tab[i];\n\t\ti++;\n\t}\n\treturn (result);\n}\n/*\n#include <stdio.h>\n\nint\tmain(void)\n{\n\tint\ttab[] = {2, 0, 1, 4, 4, 763, 2937};\n\n\tprintf(\"%i\\n\", max(tab, 7));\n\treturn (0);\n}\n */\n",
  "headers": {},
  "driver": "int\tmain(void)\n{\n\tint\ta[] = {3, -1, 42, 7};\n\tint\tb[] = {-5, -9};\n\tint\tc[] = {8};\n\n\tprintf(\"%d\\n\", max(a, 4));\n\tprintf(\"%d\\n\", max(b, 2));\n\tprintf(\"%d\\n\", max(c, 1));\n\tprintf(\"%d\\n\", max(a, 0));\n\treturn (0);\n}\n"
 },
 "print_bits": {
  "level": 2,
  "kind": "function",
  "files": "print_bits.c",
  "allowed": [
   "write"
  ],
  "subject": "Assignment name  : print_bits\nExpected files   : print_bits.c\nAllowed functions: write\n--------------------------------------------------------------------------------\n\nWrite a function that takes a byte, and prints it in binary WITHOUT A NEWLINE\nAT THE END.\n\nYour function must be declared as follows:\n\nvoid\tprint_bits(unsigned char octet);\n\nExample, if you pass 2 to print_bits, it will print \"00000010\"\n",
  "solution": "#include <unistd.h>\n\nvoid\tprint_bits(unsigned char octet)\n{\n\tunsigned char\tresult;\n\tint\t\t\t\ti;\n\n\ti = 8;\n\twhile ((i--) > 0)\n\t{\n\t\tresult = (octet >> i & 1) + '0';\n\t\twrite(1, &result, 1);\n\t}\n}\n/* \nint\tmain(void)\n{\n\tprint_bits(0x42);\n\treturn (0);\n}\n */\n",
  "headers": {},
  "driver": "int\tmain(void)\n{\n\tprint_bits(0);\n\twrite(1, \"\\n\", 1);\n\tprint_bits(1);\n\twrite(1, \"\\n\", 1);\n\tprint_bits(2);\n\twrite(1, \"\\n\", 1);\n\tprint_bits(42);\n\twrite(1, \"\\n\", 1);\n\tprint_bits(255);\n\twrite(1, \"\\n\", 1);\n\treturn (0);\n}\n"
 },
 "reverse_bits": {
  "level": 2,
  "kind": "function",
  "files": "reverse_bits.c",
  "allowed": [],
  "subject": "Assignment name  : reverse_bits\nExpected files   : reverse_bits.c\nAllowed functions:\n--------------------------------------------------------------------------------\n\nWrite a function that takes a byte, reverses it, bit by bit (like the\nexample) and returns the result.\n\nYour function must be declared as follows:\n\nunsigned char\treverse_bits(unsigned char octet);\n\nExample:\n\n  1 byte\n_____________\n 0010  0110\n\t ||\n\t \\/\n 0110  0100\n",
  "solution": "/* #include <stdio.h> */\n\nunsigned char\treverse_bits(unsigned char octet)\n{\n\tunsigned char\tresult;\n\tint\t\t\t\ti;\n\n\ti = 8;\n\tresult = 0;\n\twhile (i-- > 0)\n\t{\n\t\tresult = result * 2 + (octet % 2);\n\t\toctet = octet / 2;\n\t}\n\treturn (result);\n}\n/* \nint\tmain(void)\n{\n\tunsigned char\tresultado;\n\tunsigned char\toctet;\n\n\toctet = 0x42;\n\tresultado = reverse_bits(octet);\n\tprintf(\"Octeto original: 0x%X\\n\", octet);\n\tprintf(\"Octeto con bits intercambiados: 0x%X\\n\", resultado);\n\treturn (0);\n}\n */\n",
  "headers": {},
  "driver": "int\tmain(void)\n{\n\tprintf(\"%d\\n\", reverse_bits(1));\n\tprintf(\"%d\\n\", reverse_bits(38));\n\tprintf(\"%d\\n\", reverse_bits(0));\n\tprintf(\"%d\\n\", reverse_bits(255));\n\treturn (0);\n}\n"
 },
 "snake_to_camel": {
  "level": 2,
  "kind": "program",
  "files": "snake_to_camel.c",
  "allowed": [
   "malloc",
   "free",
   "realloc",
   "write"
  ],
  "subject": "Assignment name  : snake_to_camel\nExpected files   : snake_to_camel.c\nAllowed functions: malloc, free, realloc, write\n--------------------------------------------------------------------------------\n\nWrite a program that takes a single string in snake_case format\nand converts it into a string in lowerCamelCase format.\n\nA snake_case string is a string where each word is in lower case, separated by\nan underscore \"_\".\n\nA lowerCamelCase string is a string where each word begins with a capital letter\nexcept for the first one.\n\nExamples:\n$>./snake_to_camel \"here_is_a_snake_case_word\"\nhereIsASnakeCaseWord\n$>./snake_to_camel \"hello_world\" | cat -e\nhelloWorld$\n$>./snake_to_camel | cat -e\n$\n",
  "solution": "#include <unistd.h>\n\nvoid\tsnake_to_camel(char *str)\n{\n\tchar\tc;\n\tint\t\ti;\n\n\ti = 0;\n\twhile (str[i] != '\\0')\n\t{\n\t\tif (str[i] == '_' && str[i + 1] != '\\0')\n\t\t{\n\t\t\tc = str[i + 1] - 32;\n\t\t\twrite(1, &c, 1);\n\t\t\ti += 2;\n\t\t}\n\t\telse\n\t\t{\n\t\t\twrite(1, &str[i], 1);\n\t\t\ti++;\n\t\t}\n\t}\n}\n\nint\tmain(int ac, char **av)\n{\n\tif (ac == 2)\n\t\tsnake_to_camel(av[1]);\n\twrite(1, \"\\n\", 1);\n\treturn (0);\n}\n",
  "headers": {},
  "numeric": false,
  "extra": []
 },
 "swap_bits": {
  "level": 2,
  "kind": "function",
  "files": "swap_bits.c",
  "allowed": [],
  "subject": "Assignment name  : swap_bits\nExpected files   : swap_bits.c\nAllowed functions:\n--------------------------------------------------------------------------------\n\nWrite a function that takes a byte, swaps its halves (like the example) and\nreturns the result.\n\nYour function must be declared as follows:\n\nunsigned char\tswap_bits(unsigned char octet);\n\nExample:\n\n  1 byte\n_____________\n 0100 | 0001\n     \\ /\n     / \\\n 0001 | 0100\n",
  "solution": "/* #include <stdio.h> */\n\nunsigned char\tswap_bits(unsigned char octet)\n{\n\treturn (octet >> 4 | octet << 4);\n}\n\n/* int\tmain(void)\n{\n\tunsigned char\tresultado;\n\tunsigned char\toctet;\n\n\toctet = 0x53;\n\tresultado = swap_bits(octet);\n\tprintf(\"Octeto original: 0x%X\\n\", octet);\n\tprintf(\"Octeto con bits intercambiados: 0x%X\\n\", resultado);\n\treturn (0);\n}\n */\n",
  "headers": {},
  "driver": "int\tmain(void)\n{\n\tprintf(\"%d\\n\", swap_bits(65));\n\tprintf(\"%d\\n\", swap_bits(1));\n\tprintf(\"%d\\n\", swap_bits(0));\n\tprintf(\"%d\\n\", swap_bits(255));\n\treturn (0);\n}\n"
 },
 "union": {
  "level": 2,
  "kind": "program",
  "files": "union.c",
  "allowed": [
   "write"
  ],
  "subject": "Assignment name  : union\nExpected files   : union.c\nAllowed functions: write\n--------------------------------------------------------------------------------\n\nWrite a program that takes two strings and displays, without doubles, the\ncharacters that appear in either one of the strings.\n\nThe display will be in the order characters appear in the command line, and\nwill be followed by a \\n.\n\nIf the number of arguments is not 2, the program displays \\n.\n\nExample:\n\n$>./union zpadinton \"paqefwtdjetyiytjneytjoeyjnejeyj\" | cat -e\nzpadintoqefwjy$\n$>./union ddf6vewg64f gtwthgdwthdwfteewhrtag6h4ffdhsd | cat -e\ndf6vewg4thras$\n$>./union \"rien\" \"cette phrase ne cache rien\" | cat -e\nrienct phas$\n$>./union | cat -e\n$\n$>\n$>./union \"rien\" | cat -e\n$\n$>\n",
  "solution": "#include <unistd.h>\n\nvoid print_union(char *str, int *seen) {\n  int i;\n\n  i = 0;\n  while (str[i]) {\n    if (!seen[(unsigned char)str[i]]) {\n      seen[(unsigned char)str[i]] = 1;\n      write(1, &str[i], 1);\n    }\n    i++;\n  }\n}\n\nint main(int argc, char **argv) {\n  int seen[256];\n  int i;\n\n  i = 0;\n  while (i < 256)\n    seen[i++] = 0;\n  if (argc == 3) {\n    print_union(argv[1], seen);\n    print_union(argv[2], seen);\n  }\n  write(1, \"\\n\", 1);\n  return (0);\n}\n",
  "headers": {},
  "numeric": false,
  "extra": [
   [
    "zpadinton",
    "paqefwtdjetyiytjneytjoeyjnejeyj"
   ],
   [
    "rien",
    "cette phrase ne cache rien"
   ]
  ]
 },
 "wdmatch": {
  "level": 2,
  "kind": "program",
  "files": "wdmatch.c",
  "allowed": [
   "write"
  ],
  "subject": "Assignment name  : wdmatch\nExpected files   : wdmatch.c\nAllowed functions: write\n--------------------------------------------------------------------------------\n\nWrite a program that takes two strings and checks whether it's possible to\nwrite the first string with characters from the second string, while respecting\nthe order in which these characters appear in the second string.\n\nIf it's possible, the program displays the string, followed by a \\n, otherwise\nit simply displays a \\n.\n\nIf the number of arguments is not 2, the program displays a \\n.\n\nExamples:\n\n$>./wdmatch \"faya\" \"fgvvfdxcacpolhyghbreda\" | cat -e\nfaya$\n$>./wdmatch \"faya\" \"fgvvfdxcacpolhyghbred\" | cat -e\n$\n$>./wdmatch \"quarante deux\" \"qfqfsudf arzgsayns tsregfdgs sjytdekuoixq \" | cat -e\nquarante deux$\n$>./wdmatch \"error\" rrerrrfiiljdfxjyuifrrvcoojh | cat -e\n$\n$>./wdmatch | cat -e\n$\n",
  "solution": "#include <unistd.h>\n\nint main(int argc, char **argv) {\n  int i;\n  int j;\n\n  if (argc == 3) {\n    i = 0;\n    j = 0;\n    while (argv[1][i] && argv[2][j]) {\n      if (argv[1][i] == argv[2][j])\n        i++;\n      j++;\n    }\n    if (argv[1][i] == '\\0') {\n      i = 0;\n      while (argv[1][i])\n        write(1, &argv[1][i++], 1);\n    }\n  }\n  write(1, \"\\n\", 1);\n  return (0);\n}\n",
  "headers": {},
  "numeric": false,
  "extra": [
   [
    "faya",
    "fgvvfdxcacpolhyghbreda"
   ],
   [
    "faya",
    "fgvvfdxcacpolhyghbred"
   ],
   [
    "forty two",
    "qfqfsoudf arzgsayns tsryegftdgs sjytwdekuooixq "
   ]
  ]
 },
 "add_prime_sum": {
  "level": 3,
  "kind": "program",
  "files": "add_prime_sum.c",
  "allowed": [
   "write",
   "exit"
  ],
  "subject": "Assignment name  : add_prime_sum\nExpected files   : add_prime_sum.c\nAllowed functions: write, exit\n--------------------------------------------------------------------------------\n\nWrite a program that takes a positive integer as argument and displays the sum\nof all prime numbers inferior or equal to it followed by a newline.\n\nIf the number of arguments is not 1, or the argument is not a positive number,\njust display 0 followed by a newline.\n\nYes, the examples are right.\n\nExamples:\n\n$>./add_prime_sum 5\n10\n$>./add_prime_sum 7 | cat -e\n17$\n$>./add_prime_sum | cat -e\n0$\n$>\n",
  "solution": "#include <unistd.h>\n\nvoid ft_putnbr(int n) {\n  char c;\n\n  if (n >= 10)\n    ft_putnbr(n / 10);\n  c = n % 10 + '0';\n  write(1, &c, 1);\n}\n\nint ft_atoi(char *str) {\n  int i;\n  int nbr;\n\n  i = 0;\n  nbr = 0;\n  while (str[i]) {\n    if (str[i] < '0' || str[i] > '9')\n      return (-1);\n    nbr = nbr * 10 + (str[i] - '0');\n    i++;\n  }\n  return (nbr);\n}\n\nint is_prime(int n) {\n  int i;\n\n  if (n < 2)\n    return (0);\n  i = 2;\n  while (i * i <= n) {\n    if (n % i == 0)\n      return (0);\n    i++;\n  }\n  return (1);\n}\n\nint main(int argc, char **argv) {\n  int nbr;\n  int sum;\n  int i;\n\n  sum = 0;\n  if (argc == 2) {\n    nbr = ft_atoi(argv[1]);\n    i = 2;\n    while (i <= nbr) {\n      if (is_prime(i))\n        sum += i;\n      i++;\n    }\n  }\n  ft_putnbr(sum);\n  write(1, \"\\n\", 1);\n  return (0);\n}\n",
  "headers": {},
  "numeric": true,
  "extra": [
   [
    "5"
   ],
   [
    "7"
   ],
   [
    "100"
   ],
   [
    "0"
   ],
   [
    "-5"
   ]
  ]
 },
 "epur_str": {
  "level": 3,
  "kind": "program",
  "files": "epur_str.c",
  "allowed": [
   "write"
  ],
  "subject": "Assignment name  : epur_str\nExpected files   : epur_str.c\nAllowed functions: write\n--------------------------------------------------------------------------------\n\nWrite a program that takes a string, and displays this string with exactly one\nspace between words, with no spaces or tabs either at the beginning or the end,\nfollowed by a \\n.\n\nA \"word\" is defined as a part of a string delimited either by spaces/tabs, or\nby the start/end of the string.\n\nIf the number of arguments is not 1, or if there are no words to display, the\nprogram displays \\n.\n\nExample:\n\n$> ./epur_str \"See? It's easy to print the same thing\" | cat -e\nSee? It's easy to print the same thing$\n$> ./epur_str \" this        time it      will     be    more complex  . \" | cat -e\nthis time it will be more complex .$\n$> ./epur_str \"No S*** Sherlock...\" \"nAw S*** ShErLaWQ...\" | cat -e\n$\n$> ./epur_str \"\" | cat -e\n$\n$>\n",
  "solution": "#include <unistd.h>\n\nint main(int argc, char **argv) {\n  int i;\n  int first;\n\n  if (argc == 2) {\n    i = 0;\n    first = 1;\n    while (argv[1][i]) {\n      while (argv[1][i] == ' ' || argv[1][i] == '\\t')\n        i++;\n      if (argv[1][i] && !first)\n        write(1, \" \", 1);\n      while (argv[1][i] && argv[1][i] != ' ' && argv[1][i] != '\\t') {\n        write(1, &argv[1][i], 1);\n        first = 0;\n        i++;\n      }\n    }\n  }\n  write(1, \"\\n\", 1);\n  return (0);\n}\n",
  "headers": {},
  "numeric": false,
  "extra": [
   [
    "  See? It's easy to print the same thing  "
   ],
   [
    "\t\tvous\tvoyez\t"
   ]
  ]
 },
 "expand_str": {
  "level": 3,
  "kind": "program",
  "files": "expand_str.c",
  "allowed": [
   "write"
  ],
  "subject": "Assignment name  : expand_str\nExpected files   : expand_str.c\nAllowed functions: write\n--------------------------------------------------------------------------------\n\nWrite a program that takes a string and displays it with exactly three spaces\nbetween each word, with no spaces or tabs either at the beginning or the end,\nfollowed by a newline.\n\nA word is a section of string delimited either by spaces/tabs, or by the\nstart/end of the string.\n\nIf the number of parameters is not 1, or if there are no words, simply display\na newline.\n\nExamples:\n\n$> ./expand_str \"See? It's easy to print the same thing\" | cat -e\nSee?   It's   easy   to   print   the   same   thing$\n$> ./expand_str \" this        time it      will     be    more complex  \" | cat -e\nthis   time   it   will   be   more   complex$\n$> ./expand_str \"No S*** Sherlock...\" \"nAw S*** ShErLaWQ...\" | cat -e\n$\n$> ./expand_str \"\" | cat -e\n$\n$>\n",
  "solution": "#include <unistd.h>\n\nint main(int argc, char **argv) {\n  int i;\n  int first;\n\n  if (argc == 2) {\n    i = 0;\n    first = 1;\n    while (argv[1][i]) {\n      while (argv[1][i] == ' ' || argv[1][i] == '\\t')\n        i++;\n      if (argv[1][i] && !first)\n        write(1, \"   \", 3);\n      while (argv[1][i] && argv[1][i] != ' ' && argv[1][i] != '\\t') {\n        write(1, &argv[1][i], 1);\n        first = 0;\n        i++;\n      }\n    }\n  }\n  write(1, \"\\n\", 1);\n  return (0);\n}\n",
  "headers": {},
  "numeric": false,
  "extra": [
   [
    "  vous   voyez   c'est facile   d'afficher   la   meme   chose  "
   ]
  ]
 },
 "ft_atoi_base": {
  "level": 3,
  "kind": "function",
  "files": "ft_atoi_base.c",
  "allowed": [],
  "subject": "Assignment name  : ft_atoi_base\nExpected files   : ft_atoi_base.c\nAllowed functions: None\n--------------------------------------------------------------------------------\n\nWrite a function that converts the string argument str (base N <= 16)\nto an integer (base 10) and returns it.\n\nThe characters recognized in the input are: 0123456789abcdef\nThose are, of course, to be trimmed according to the requested base. For\nexample, base 4 recognizes \"0123\" and base 16 recognizes \"0123456789abcdef\".\n\nUppercase letters must also be recognized: \"12fdb3\" is the same as \"12FDB3\".\n\nMinus signs ('-') are interpreted only if they are the first character of the\nstring.\n\nYour function must be declared as follows:\n\nint\tft_atoi_base(const char *str, int str_base);\n",
  "solution": "int\tft_atoi_base(const char *str, int base)\n{\n\tchar\t*number;\n\tint\t\tresult;\n\tint\t\tsign;\n\tint\t\ti;\n\n\ti = 0;\n\tsign = 1;\n\tnumber = (char *)str;\n\tif (number[i] == '-')\n\t{\n\t\tsign *= -1;\n\t\ti++;\n\t}\n\tresult = 0;\n\twhile (number[i] != '\\0')\n\t{\n\t\tif (number[i] >= '0' && number[i] <= '9')\n\t\t\tresult = result * base + number[i] - '0';\n\t\telse if (number[i] >= 'A' && number[i] <= 'F')\n\t\t\tresult = result * base + number[i] - '7';\n\t\telse if (number[i] >= 'a' && number[i] <= 'f')\n\t\t\tresult = result * base + number[i] - 'W';\n\t\ti++;\n\t}\n\treturn (sign * result);\n}\n\n/*\n#include <stdio.h>\n\nint\tmain(void)\n{\n\tprintf(\"%d\\n\", ft_atoi_base(\"-aa\", 16));\n\treturn (0);\n}\n*/\n",
  "headers": {},
  "driver": "int\tmain(void)\n{\n\tprintf(\"%d\\n\", ft_atoi_base(\"12fdb3\", 16));\n\tprintf(\"%d\\n\", ft_atoi_base(\"-FF\", 16));\n\tprintf(\"%d\\n\", ft_atoi_base(\"101\", 2));\n\tprintf(\"%d\\n\", ft_atoi_base(\"777\", 8));\n\tprintf(\"%d\\n\", ft_atoi_base(\"-42\", 10));\n\treturn (0);\n}\n"
 },
 "ft_list_size": {
  "level": 3,
  "kind": "function",
  "files": "ft_list_size.c, ft_list.h",
  "allowed": [],
  "subject": "Assignment name  : ft_list_size\nExpected files   : ft_list_size.c, ft_list.h\nAllowed functions:\n--------------------------------------------------------------------------------\n\nWrite a function that returns the number of elements in the linked list that's\npassed to it.\n\nIt must be declared as follows:\n\nint\tft_list_size(t_list *begin_list);\n\nYou must use the following structure, and turn it in as a file called\nft_list.h:\n\ntypedef struct    s_list\n{\n    struct s_list *next;\n    void          *data;\n}                 t_list;\n",
  "solution": "#include \"ft_list_size.h\"\n\nint\tft_list_size(t_list *begin_list)\n{\n\tint\t\tlen;\n\n\tlen = 0;\n\twhile (begin_list != NULL)\n\t{\n\t\tlen++;\n\t\tbegin_list = begin_list->next;\n\t}\n\treturn (len);\n}\n",
  "headers": {
   "ft_list_size.h": "#ifndef FT_LIST_SIZE_H\n# define FT_LIST_SIZE_H\n\n# include <stdlib.h>\n\ntypedef struct s_list\n{\n\tstruct s_list\t*next;\n\tvoid\t\t\t*data;\n}\t\t\t\tt_list;\n\n#endif\n"
  },
  "driver": "#include \"ft_list_size.h\"\n\nint\tmain(void)\n{\n\tt_list\ta;\n\tt_list\tb;\n\tt_list\tc;\n\n\ta.next = &b;\n\tb.next = &c;\n\tc.next = NULL;\n\tprintf(\"%d\\n\", ft_list_size(&a));\n\tprintf(\"%d\\n\", ft_list_size(&c));\n\tprintf(\"%d\\n\", ft_list_size(NULL));\n\treturn (0);\n}\n"
 },
 "ft_range": {
  "level": 3,
  "kind": "function",
  "files": "ft_range.c",
  "allowed": [
   "malloc"
  ],
  "subject": "Assignment name  : ft_range\nExpected files   : ft_range.c\nAllowed functions: malloc\n--------------------------------------------------------------------------------\n\nWrite the following function:\n\nint     *ft_range(int start, int end);\n\nIt must allocate (with malloc()) an array of integers, fill it with consecutive\nvalues that begin at start and end at end (Including start and end !), then\nreturn a pointer to the first value of the array.\n\nExamples:\n\n- With (1, 3) you will return an array containing 1, 2 and 3.\n- With (-1, 2) you will return an array containing -1, 0, 1 and 2.\n- With (0, 0) you will return an array containing 0.\n- With (0, -3) you will return an array containing 0, -1, -2 and -3.\n",
  "solution": "#include <stdlib.h>\n\nint\t*ft_range(int start, int end)\n{\n\tint\t*result;\n\tint\ti;\n\tint\tlen;\n\n\tif (start <= end)\n\t\tlen = end - start + 1;\n\telse\n\t\tlen = start - end + 1;\n\tresult = (int *)malloc(sizeof(int) * len);\n\tif (result == NULL)\n\t\treturn (NULL);\n\ti = 0;\n\twhile (i < len)\n\t{\n\t\tif (start <= end)\n\t\t\tresult[i] = start + i;\n\t\telse\n\t\t\tresult[i] = start - i;\n\t\ti++;\n\t}\n\treturn (result);\n}\n/*\n#include <stdio.h>\n\nint\tmain(void)\n{\n\tint\t*tab;\n\tint\ti;\n\n\ttab = ft_range(0, -3);\n\ti = 0;\n\twhile (i < 4)\n\t\tprintf(\"%d \", tab[i++]);\n\tprintf(\"\\n\");\n\treturn (0);\n}\n */\n",
  "headers": {},
  "driver": "int\tmain(void)\n{\n\tint\t*r;\n\tint\tk;\n\n\tr = ft_range(1, 3);\n\tk = 0;\n\twhile (k < 3)\n\tprintf(\"%d \", r[k++]);\n\tprintf(\"\\n\");\n\tfree(r);\n\tr = ft_range(-1, 2);\n\tk = 0;\n\twhile (k < 4)\n\tprintf(\"%d \", r[k++]);\n\tprintf(\"\\n\");\n\tfree(r);\n\tr = ft_range(0, -3);\n\tk = 0;\n\twhile (k < 4)\n\tprintf(\"%d \", r[k++]);\n\tprintf(\"\\n\");\n\tfree(r);\n\tr = ft_range(0, 0);\n\tprintf(\"%d\\n\", r[0]);\n\tfree(r);\n\treturn (0);\n}\n"
 },
 "ft_rrange": {
  "level": 3,
  "kind": "function",
  "files": "ft_rrange.c",
  "allowed": [
   "malloc"
  ],
  "subject": "Assignment name  : ft_rrange\nExpected files   : ft_rrange.c\nAllowed functions: malloc\n--------------------------------------------------------------------------------\n\nWrite the following function:\n\nint     *ft_rrange(int start, int end);\n\nIt must allocate (with malloc()) an array of integers, fill it with consecutive\nvalues that begin at end and end at start (Including start and end !), then\nreturn a pointer to the first value of the array.\n\nExamples:\n\n- With (1, 3) you will return an array containing 3, 2 and 1\n- With (-1, 2) you will return an array containing 2, 1, 0 and -1.\n- With (0, 0) you will return an array containing 0.\n- With (0, -3) you will return an array containing -3, -2, -1 and 0.\n",
  "solution": "#include <stdlib.h>\n\nint\t*ft_rrange(int start, int end)\n{\n\tint\t*result;\n\tint\ti;\n\tint\tlen;\n\n\tif (start <= end)\n\t\tlen = end - start + 1;\n\telse\n\t\tlen = start - end + 1;\n\tresult = (int *)malloc(sizeof(int) * len);\n\tif (result == NULL)\n\t\treturn (NULL);\n\ti = 0;\n\twhile (i < len)\n\t{\n\t\tif (start <= end)\n\t\t\tresult[i] = end - i;\n\t\telse\n\t\t\tresult[i] = end + i;\n\t\ti++;\n\t}\n\treturn (result);\n}\n/*\n#include <stdio.h>\n\nint\tmain(void)\n{\n\tint\t*tab;\n\tint\ti;\n\n\ttab = ft_rrange(1, 3);\n\ti = 0;\n\twhile (i < 3)\n\t\tprintf(\"%d \", tab[i++]);\n\tprintf(\"\\n\");\n\treturn (0);\n}\n */\n",
  "headers": {},
  "driver": "int\tmain(void)\n{\n\tint\t*r;\n\tint\tk;\n\n\tr = ft_rrange(1, 3);\n\tk = 0;\n\twhile (k < 3)\n\tprintf(\"%d \", r[k++]);\n\tprintf(\"\\n\");\n\tfree(r);\n\tr = ft_rrange(-1, 2);\n\tk = 0;\n\twhile (k < 4)\n\tprintf(\"%d \", r[k++]);\n\tprintf(\"\\n\");\n\tfree(r);\n\tr = ft_rrange(0, -3);\n\tk = 0;\n\twhile (k < 4)\n\tprintf(\"%d \", r[k++]);\n\tprintf(\"\\n\");\n\tfree(r);\n\tr = ft_rrange(0, 0);\n\tprintf(\"%d\\n\", r[0]);\n\tfree(r);\n\treturn (0);\n}\n"
 },
 "hidenp": {
  "level": 3,
  "kind": "program",
  "files": "hidenp.c",
  "allowed": [
   "write"
  ],
  "subject": "Assignment name  : hidenp\nExpected files   : hidenp.c\nAllowed functions: write\n--------------------------------------------------------------------------------\n\nWrite a program named hidenp that takes two strings and displays 1\nfollowed by a newline if the first string is hidden in the second one,\notherwise displays 0 followed by a newline.\n\nLet s1 and s2 be strings. We say that s1 is hidden in s2 if it's possible to\nfind each character from s1 in s2, in the same order as they appear in s1.\nAlso, the empty string is hidden in any string.\n\nIf the number of parameters is not 2, the program displays a newline.\n\nExamples :\n\n$>./hidenp \"fgex.;\" \"tyf34gdgf;'ektufjhgdgex.;.;rtjynur6\" | cat -e\n1$\n$>./hidenp \"abc\" \"2altrb53c.sse\" | cat -e\n1$\n$>./hidenp \"abc\" \"btarc\" | cat -e\n0$\n$>./hidenp | cat -e\n$\n$>\n",
  "solution": "#include <unistd.h>\n\nint main(int argc, char **argv) {\n  int i;\n  int j;\n\n  if (argc == 3) {\n    i = 0;\n    j = 0;\n    while (argv[1][i] && argv[2][j]) {\n      if (argv[1][i] == argv[2][j])\n        i++;\n      j++;\n    }\n    if (argv[1][i] == '\\0')\n      write(1, \"1\\n\", 2);\n    else\n      write(1, \"0\\n\", 2);\n  } else\n    write(1, \"\\n\", 1);\n  return (0);\n}\n",
  "headers": {},
  "numeric": false,
  "extra": [
   [
    "fgex.;",
    "tyf34gdgf;'ektufjhgdgex.;.;rtjynur6"
   ],
   [
    "abc",
    "2altrb53c.sse"
   ],
   [
    "abc",
    "btarc"
   ],
   [
    "",
    ""
   ]
  ]
 },
 "lcm": {
  "level": 3,
  "kind": "function",
  "files": "lcm.c",
  "allowed": [],
  "subject": "Assignment name  : lcm\nExpected files   : lcm.c\nAllowed functions:\n--------------------------------------------------------------------------------\n\nWrite a function who takes two unsigned int as parameters and returns the\ncomputed LCM of those parameters.\n\nLCM (Lowest Common Multiple) of two non-zero integers is the smallest postive\ninteger divisible by the both integers.\n\nA LCM can be calculated in two ways:\n\n- You can calculate every multiples of each integers until you have a common\nmultiple other than 0\n\n- You can use the HCF (Highest Common Factor) of these two integers and\ncalculate as follows:\n\n\tLCM(x, y) = | x * y | / HCF(x, y)\n\n  | x * y | means \"Absolute value of the product of x by y\"\n\nIf at least one integer is null, LCM is equal to 0.\n\nYour function must be prototyped as follows:\n\n  unsigned int    lcm(unsigned int a, unsigned int b);\n",
  "solution": "unsigned int\tlcm(unsigned int a, unsigned int b)\n{\n\tunsigned int\tmultiple;\n\n\tif (a == 0 || b == 0)\n\t\treturn (0);\n\tmultiple = a;\n\twhile (multiple % b != 0)\n\t\tmultiple += a;\n\treturn (multiple);\n}\n\n/* #include <stdio.h>\n\nint\tmain(void)\n{\n\tprintf(\"%u\\n\", lcm(42, 15));\n\treturn (0);\n} */\n",
  "headers": {},
  "driver": "int\tmain(void)\n{\n\tprintf(\"%u\\n\", lcm(12, 18));\n\tprintf(\"%u\\n\", lcm(7, 3));\n\tprintf(\"%u\\n\", lcm(0, 5));\n\tprintf(\"%u\\n\", lcm(1, 1));\n\treturn (0);\n}\n"
 },
 "paramsum": {
  "level": 3,
  "kind": "program",
  "files": "paramsum.c",
  "allowed": [
   "write"
  ],
  "subject": "Assignment name  : paramsum\nExpected files   : paramsum.c\nAllowed functions: write\n--------------------------------------------------------------------------------\n\nWrite a program that displays the number of arguments passed to it, followed by\na newline.\n\nIf there are no arguments, just display a 0 followed by a newline.\n\nExample:\n\n$>./paramsum 1 2 3 5 7 24\n6\n$>./paramsum 6 12 24 | cat -e\n3$\n$>./paramsum | cat -e\n0$\n$>\n",
  "solution": "#include <unistd.h>\n\nvoid ft_putnbr(int n) {\n  char c;\n\n  if (n >= 10)\n    ft_putnbr(n / 10);\n  c = n % 10 + '0';\n  write(1, &c, 1);\n}\n\nint main(int argc, char **argv) {\n  (void)argv;\n  ft_putnbr(argc - 1);\n  write(1, \"\\n\", 1);\n  return (0);\n}\n",
  "headers": {},
  "numeric": false,
  "extra": [
   [
    "1",
    "2",
    "3",
    "5",
    "7",
    "24"
   ],
   [
    "6",
    "12",
    "24"
   ]
  ]
 },
 "pgcd": {
  "level": 3,
  "kind": "program",
  "files": "pgcd.c",
  "allowed": [
   "printf",
   "atoi",
   "malloc",
   "free"
  ],
  "subject": "Assignment name  : pgcd\nExpected files   : pgcd.c\nAllowed functions: printf, atoi, malloc, free\n--------------------------------------------------------------------------------\n\nWrite a program that takes two strings representing two strictly positive\nintegers that fit in an int.\n\nDisplay their highest common denominator followed by a newline (It's always a\nstrictly positive integer).\n\nIf the number of parameters is not 2, display a newline.\n\nExamples:\n\n$> ./pgcd 42 10 | cat -e\n2$\n$> ./pgcd 42 12 | cat -e\n6$\n$> ./pgcd 14 77 | cat -e\n7$\n$> ./pgcd 17 3 | cat -e\n1$\n$> ./pgcd | cat -e\n$\n",
  "solution": "#include <stdlib.h>\n#include <stdio.h>\n\nvoid\tpgcd(int a, int b)\n{\n\tint\tresult;\n\tint\tdiv;\n\n\tif (a < 0 || b < 0)\n\t\treturn ;\n\tdiv = 1;\n\tresult = 0;\n\twhile (div <= a && div <= b)\n\t{\n\t\tif (a % div == 0 && b % div == 0)\n\t\t\tresult = div;\n\t\tdiv++;\n\t}\n\tprintf(\"%d\", result);\n}\n\nint\tmain(int argc, char **argv)\n{\n\tif (argc == 3)\n\t\tpgcd(atoi(argv[1]), atoi(argv[2]));\n\tprintf(\"\\n\");\n\treturn (0);\n}\n",
  "headers": {},
  "numeric": true,
  "extra": [
   [
    "42",
    "10"
   ],
   [
    "17",
    "3"
   ],
   [
    "100",
    "75"
   ]
  ]
 },
 "print_hex": {
  "level": 3,
  "kind": "program",
  "files": "print_hex.c",
  "allowed": [
   "write"
  ],
  "subject": "Assignment name  : print_hex\nExpected files   : print_hex.c\nAllowed functions: write\n--------------------------------------------------------------------------------\n\nWrite a program that takes a positive (or zero) number expressed in base 10,\nand displays it in base 16 (lowercase letters) followed by a newline.\n\nIf the number of parameters is not 1, the program displays a newline.\n\nExamples:\n\n$> ./print_hex \"10\" | cat -e\na$\n$> ./print_hex \"255\" | cat -e\nff$\n$> ./print_hex \"5156454\" | cat -e\n4eae66$\n$> ./print_hex | cat -e\n$\n",
  "solution": "#include <unistd.h>\n\nvoid print_hex(unsigned int n) {\n  char *base;\n\n  base = \"0123456789abcdef\";\n  if (n >= 16)\n    print_hex(n / 16);\n  write(1, &base[n % 16], 1);\n}\n\nint ft_atoi(char *str) {\n  int i;\n  int nbr;\n\n  i = 0;\n  nbr = 0;\n  while (str[i] >= '0' && str[i] <= '9') {\n    nbr = nbr * 10 + (str[i] - '0');\n    i++;\n  }\n  return (nbr);\n}\n\nint main(int argc, char **argv) {\n  if (argc == 2)\n    print_hex(ft_atoi(argv[1]));\n  write(1, \"\\n\", 1);\n  return (0);\n}\n",
  "headers": {},
  "numeric": true,
  "extra": [
   [
    "10"
   ],
   [
    "255"
   ],
   [
    "5156454"
   ],
   [
    "0"
   ]
  ]
 },
 "rstr_capitalizer": {
  "level": 3,
  "kind": "program",
  "files": "rstr_capitalizer.c",
  "allowed": [
   "write"
  ],
  "subject": "Assignment name  : rstr_capitalizer\nExpected files   : rstr_capitalizer.c\nAllowed functions: write\n--------------------------------------------------------------------------------\n\nWrite a program that takes one or more strings and, for each argument, puts\nthe last character that is a letter of each word in uppercase and the rest\nin lowercase, then displays the result followed by a \\n.\n\nA word is a section of string delimited by spaces/tabs or the start/end of the\nstring. If a word has a single letter, it must be capitalized.\n\nA letter is a character in the set [a-zA-Z]\n\nIf there are no parameters, display \\n.\n\nExamples:\n\n$> ./rstr_capitalizer | cat -e\n$\n$> ./rstr_capitalizer \"a FiRSt LiTTlE TESt\" | cat -e\nA firsT littlE tesT$\n$> ./rstr_capitalizer \"SecONd teST A LITtle BiT   Moar comPLEX\" \"   But... This iS not THAT COMPLEX\" \"     Okay, this is the last 1239809147801 but not    the least    t\" | cat -e\nseconD tesT A littlE biT   moaR compleX$\n   but... thiS iS noT thaT compleX$\n     okay, thiS iS thE lasT 1239809147801 buT noT    thE leasT    T$\n$>\n",
  "solution": "#include <unistd.h>\n\nint is_alpha(char c) {\n  return ((c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z'));\n}\n\nint is_sep(char c) { return (c == '\\0' || c == ' ' || c == '\\t'); }\n\nvoid capitalize(char *str) {\n  int i;\n  char c;\n\n  i = 0;\n  while (str[i]) {\n    c = str[i];\n    if (c >= 'A' && c <= 'Z')\n      c = c + 32;\n    if (is_alpha(c) && is_sep(str[i + 1]))\n      c = c - 32;\n    write(1, &c, 1);\n    i++;\n  }\n}\n\nint main(int argc, char **argv) {\n  int i;\n\n  i = 1;\n  while (i < argc) {\n    capitalize(argv[i]);\n    write(1, \"\\n\", 1);\n    i++;\n  }\n  if (argc == 1)\n    write(1, \"\\n\", 1);\n  return (0);\n}\n",
  "headers": {},
  "numeric": false,
  "extra": []
 },
 "str_capitalizer": {
  "level": 3,
  "kind": "program",
  "files": "str_capitalizer.c",
  "allowed": [
   "write"
  ],
  "subject": "Assignment name  : str_capitalizer\nExpected files   : str_capitalizer.c\nAllowed functions: write\n--------------------------------------------------------------------------------\n\nWrite a program that takes one or several strings and, for each argument,\ncapitalizes the first character of each word (If it's a letter, obviously),\nputs the rest in lowercase, and displays the result on the standard output,\nfollowed by a \\n.\n\nA \"word\" is defined as a part of a string delimited either by spaces/tabs, or\nby the start/end of the string. If a word only has one letter, it must be\ncapitalized.\n\nIf there are no arguments, the progam must display \\n.\n\nExample:\n\n$> ./str_capitalizer | cat -e\n$\n$> ./str_capitalizer \"a FiRSt LiTTlE TESt\" | cat -e\nA First Little Test$\n$> ./str_capitalizer \"__SecONd teST A LITtle BiT   Moar comPLEX\" \"   But... This iS not THAT COMPLEX\" \"     Okay, this is the last 1239809147801 but not    the least    t\" | cat -e\n__second Test A Little Bit   Moar Complex$\n   But... This Is Not That Complex$\n     Okay, This Is The Last 1239809147801 But Not    The Least    T$\n$>\n",
  "solution": "#include <unistd.h>\n\nvoid capitalize(char *str) {\n  int i;\n  char c;\n  int start;\n\n  i = 0;\n  start = 1;\n  while (str[i]) {\n    c = str[i];\n    if (start && c >= 'a' && c <= 'z')\n      c = c - 32;\n    else if (!start && c >= 'A' && c <= 'Z')\n      c = c + 32;\n    if (str[i] == ' ' || str[i] == '\\t')\n      start = 1;\n    else\n      start = 0;\n    write(1, &c, 1);\n    i++;\n  }\n}\n\nint main(int argc, char **argv) {\n  int i;\n\n  i = 1;\n  while (i < argc) {\n    capitalize(argv[i]);\n    write(1, \"\\n\", 1);\n    i++;\n  }\n  if (argc == 1)\n    write(1, \"\\n\", 1);\n  return (0);\n}\n",
  "headers": {},
  "numeric": false,
  "extra": []
 },
 "tab_mult": {
  "level": 3,
  "kind": "program",
  "files": "tab_mult.c",
  "allowed": [
   "write"
  ],
  "subject": "Assignment name  : tab_mult\nExpected files   : tab_mult.c\nAllowed functions: write\n--------------------------------------------------------------------------------\n\nWrite a program that displays a number's multiplication table.\n\nThe parameter will always be a strictly positive number that fits in an int,\nand said number times 9 will also fit in an int.\n\nIf there are no parameters, the program displays \\n.\n\nExamples:\n\n$>./tab_mult 9\n1 x 9 = 9\n2 x 9 = 18\n3 x 9 = 27\n4 x 9 = 36\n5 x 9 = 45\n6 x 9 = 54\n7 x 9 = 63\n8 x 9 = 72\n9 x 9 = 81\n$>./tab_mult 19\n1 x 19 = 19\n2 x 19 = 38\n3 x 19 = 57\n4 x 19 = 76\n5 x 19 = 95\n6 x 19 = 114\n7 x 19 = 133\n8 x 19 = 152\n9 x 19 = 171\n$>\n$>./tab_mult | cat -e\n$\n$>\n",
  "solution": "#include <unistd.h>\n\nvoid\tput_str(char *str)\n{\n\tint\ti;\n\n\ti = 0;\n\twhile (str[i] != '\\0')\n\t{\n\t\twrite(1, &str[i], 1);\n\t\ti++;\n\t}\n}\n\nint\tft_atoi(char *str)\n{\n\tint\tresult;\n\tint\ti;\n\n\ti = 0;\n\tif (str[i] == '-')\n\t\treturn (0);\n\tresult = 0;\n\twhile (str[i] >= '0' && str[i] <= '9')\n\t{\n\t\tresult = result * 10 + (str[i] - '0');\n\t\ti++;\n\t}\n\treturn (result);\n}\n\nvoid\tput_nbr(int n)\n{\n\tchar\t*decimal;\n\n\tdecimal = \"0123456789\";\n\tif (n > 9)\n\t{\n\t\tput_nbr(n / 10);\n\t\tput_nbr(n % 10);\n\t}\n\telse if (n < 10)\n\t\twrite(1, &decimal[n], 1);\n}\n\nvoid\ttab_mult(int mult)\n{\n\tint\ti;\n\n\ti = 1;\n\twhile (i < 10 && mult != -mult)\n\t{\n\t\tput_nbr(i);\n\t\tput_str(\" x \");\n\t\tput_nbr(mult);\n\t\tput_str(\" = \");\n\t\tput_nbr(i * mult);\n\t\tput_str(\"\\n\");\n\t\ti++;\n\t}\n}\n\nint\tmain(int argc, char **argv)\n{\n\tif (argc == 2)\n\t\ttab_mult(ft_atoi(argv[1]));\n\telse\n\t\twrite(1, \"\\n\", 1);\n\treturn (0);\n}\n",
  "headers": {},
  "numeric": true,
  "extra": [
   [
    "9"
   ],
   [
    "1"
   ],
   [
    "19"
   ]
  ]
 },
 "flood_fill": {
  "level": 4,
  "kind": "function",
  "files": "*.c, *.h",
  "allowed": [],
  "subject": "Assignment name  : flood_fill\nExpected files   : *.c, *.h\nAllowed functions: -\n--------------------------------------------------------------------------------\n\nWrite a function that takes a char ** as a 2-dimensional array of char, a\nt_point as the dimensions of this array and a t_point as the starting point.\n\nStarting from the given 'begin' t_point, this function fills an entire zone\nby replacing characters inside with the character 'F'. A zone is an group of\nthe same character delimitated horizontally and vertically by other characters\nor the array boundry.\n\nThe flood_fill function won't fill diagonally.\n\nThe flood_fill function will be prototyped like this:\n  void  flood_fill(char **tab, t_point size, t_point begin);\n\nThe t_point structure is prototyped like this:\n\n  typedef struct  s_point\n  {\n    int           x;\n    int           y;\n  }               t_point;\n\nExample:\n\n$> cat test.c\n#include <stdlib.h>\n#include <stdio.h>\n#include \"flood_fill.h\"\n\nchar** make_area(char** zone, t_point size)\n{\n\tchar** new;\n\n\tnew = malloc(sizeof(char*) * size.y);\n\tfor (int i = 0; i < size.y; ++i)\n\t{\n\t\tnew[i] = malloc(size.x + 1);\n\t\tfor (int j = 0; j < size.x; ++j)\n\t\t\tnew[i][j] = zone[i][j];\n\t\tnew[i][size.x] = '\\0';\n\t}\n\n\treturn new;\n}\n\nint main(void)\n{\n\tt_point size = {8, 5};\n\tchar *zone[] = {\n\t\t\"11111111\",\n\t\t\"10001001\",\n\t\t\"10010001\",\n\t\t\"10110001\",\n\t\t\"11100001\",\n\t};\n\n\tchar**  area = make_area(zone, size);\n\tfor (int i = 0; i < size.y; ++i)\n\t\tprintf(\"%s\\n\", area[i]);\n\tprintf(\"\\n\");\n\n\tt_point begin = {7, 4};\n\tflood_fill(area, size, begin);\n\tfor (int i = 0; i < size.y; ++i)\n\t\tprintf(\"%s\\n\", area[i]);\n\treturn (0);\n}\n\n$> gcc flood_fill.c test.c -o test; ./test\n11111111\n10001001\n10010001\n10110001\n11100001\n\nFFFFFFFF\nF000F00F\nF00F000F\nF0FF000F\nFFF0000F\n$>\n",
  "solution": "#include \"flood_fill.h\"\n\nvoid\tfill(char **area, t_point size, t_point vec, char to_fill)\n{\n\tif (vec.y < 0 || vec.y >= size.y || vec.x < 0 || vec.x >= size.x || \\\n\t\tarea[vec.y][vec.x] != to_fill)\n\t\treturn ;\n\tarea[vec.y][vec.x] = 'F';\n\tfill(area, size, (t_point){vec.x - 1, vec.y}, to_fill);\n\tfill(area, size, (t_point){vec.x + 1, vec.y}, to_fill);\n\tfill(area, size, (t_point){vec.x, vec.y - 1}, to_fill);\n\tfill(area, size, (t_point){vec.x, vec.y + 1}, to_fill);\n}\n\nvoid\tflood_fill(char **tab, t_point size, t_point begin)\n{\n\tfill(tab, size, begin, tab[begin.y][begin.x]);\n}\n/*\nchar\t**make_area(char **zone, t_point size)\n{\n\tchar\t**new;\n\n\tnew = malloc(sizeof(char *) * size.y);\n\tfor\t(int i = 0; i < size.y; ++i)\n\t{\n\t\tnew[i] = malloc(size.x + 1);\n\t\tfor (int j = 0; j < size.x; ++j)\n\t\t\tnew[i][j] = zone[i][j];\n\t\tnew[i][size.x] = '\\0';\n\t}\n\treturn (new);\n}\n\nint main(void)\n{\n\tt_point\tsize = {8, 5};\n\tchar\t*zone[] = {\n\t\t\"11111111\",\n\t\t\"10001001\",\n\t\t\"10010001\",\n\t\t\"10110001\",\n\t\t\"11100001\",\n\t};\n\n\tchar\t**area = make_area(zone, size);\n\tfor (int i = 0; i < size.y; ++i)\n\t\tprintf(\"%s\\n\", area[i]);\n\tprintf(\"\\n\");\n\tt_point\tbegin = {7, 4};\n\tfill(area, size, begin, 'f');\n\tfor (int i = 0; i < size.y; ++i)\n\t\tprintf(\"%s\\n\", area[i]);\n\treturn (0);\n}\n */\n",
  "headers": {
   "flood_fill.h": "#ifndef FLOOD_FILL_H\n# define FLOOD_FILL_H\n\n# include <stdlib.h>\n# include <stdio.h>\n\ntypedef struct s_point\n{\n  int           x;\n  int           y;\n}           t_point;\n\nvoid\tfill(char **area, t_point size, t_point vec, char to_fill);\nvoid\tflood_fill(char **tab, t_point size, t_point begin);\n\n#endif\n"
  },
  "driver": "#include \"flood_fill.h\"\n\nstatic char\t**make_area(char **zone, t_point size)\n{\n\tchar\t**area;\n\tint\t\ty;\n\tint\t\tx;\n\n\tarea = malloc(sizeof(char *) * size.y);\n\ty = 0;\n\twhile (y < size.y)\n\t{\n\t\tarea[y] = malloc(size.x + 1);\n\t\tx = 0;\n\t\twhile (x < size.x)\n\t\t{\n\t\t\tarea[y][x] = zone[y][x];\n\t\t\tx++;\n\t\t}\n\t\tarea[y][size.x] = '\\0';\n\t\ty++;\n\t}\n\treturn (area);\n}\n\nint\tmain(void)\n{\n\tt_point\tsize;\n\tt_point\tbegin;\n\tchar\t**area;\n\tint\t\ty;\n\tchar\t*zone[] = {\"11111111\", \"10001001\", \"10010001\", \"10110001\", \"11100001\"};\n\n\tsize.x = 8;\n\tsize.y = 5;\n\tbegin.x = 7;\n\tbegin.y = 4;\n\tarea = make_area(zone, size);\n\tflood_fill(area, size, begin);\n\ty = 0;\n\twhile (y < size.y)\n\t\tprintf(\"%s\\n\", area[y++]);\n\tbegin.x = 2;\n\tbegin.y = 1;\n\tflood_fill(area, size, begin);\n\ty = 0;\n\twhile (y < size.y)\n\t\tprintf(\"%s\\n\", area[y++]);\n\treturn (0);\n}\n"
 },
 "fprime": {
  "level": 4,
  "kind": "program",
  "files": "fprime.c",
  "allowed": [
   "printf",
   "atoi"
  ],
  "subject": "Assignment name  : fprime\nExpected files   : fprime.c\nAllowed functions: printf, atoi\n--------------------------------------------------------------------------------\n\nWrite a program that takes a positive int and displays its prime factors on the\nstandard output, followed by a newline.\n\nFactors must be displayed in ascending order and separated by '*', so that\nthe expression in the output gives the right result.\n\nIf the number of parameters is not 1, simply display a newline.\n\nThe input, when there is one, will be valid.\n\nExamples:\n\n$> ./fprime 225225 | cat -e\n3*3*5*5*7*11*13$\n$> ./fprime 8333325 | cat -e\n3*3*5*5*7*11*13*37$\n$> ./fprime 9539 | cat -e\n9539$\n$> ./fprime 804577 | cat -e\n804577$\n$> ./fprime 42 | cat -e\n2*3*7$\n$> ./fprime 1 | cat -e\n1$\n$> ./fprime | cat -e\n$\n$> ./fprime 42 21 | cat -e\n$\n",
  "solution": "#include <stdlib.h>\n#include <stdio.h>\n\nvoid\tfprime(int nbr)\n{\n\tint\tdiv;\n\n\tdiv = 1;\n\tif (nbr < 0)\n\t\treturn ;\n\tif (nbr == 1)\n\t\tprintf(\"1\");\n\twhile (nbr > div++)\n\t{\n\t\tif (nbr % div == 0)\n\t\t{\n\t\t\tprintf(\"%d\", div);\n\t\t\tif (nbr == div)\n\t\t\t\tbreak ;\n\t\t\tprintf(\"*\");\n\t\t\tnbr /= div;\n\t\t\tdiv = 1;\n\t\t}\n\t}\n}\n\nint\tmain(int argc, char **argv)\n{\n\tif (argc == 2)\n\t\tfprime(atoi(argv[1]));\n\tprintf(\"\\n\");\n\treturn (0);\n}\n",
  "headers": {},
  "numeric": true,
  "extra": [
   [
    "225225"
   ],
   [
    "8333325"
   ],
   [
    "9539"
   ],
   [
    "804577"
   ],
   [
    "42"
   ],
   [
    "1"
   ]
  ]
 },
 "ft_itoa": {
  "level": 4,
  "kind": "function",
  "files": "ft_itoa.c",
  "allowed": [
   "malloc"
  ],
  "subject": "Assignment name  : ft_itoa\nExpected files   : ft_itoa.c\nAllowed functions: malloc\n--------------------------------------------------------------------------------\n\nWrite a function that takes an int and converts it to a null-terminated string.\nThe function returns the result in a char array that you must allocate.\n\nYour function must be declared as follows:\n\nchar\t*ft_itoa(int nbr);\n",
  "solution": "#include <stdlib.h>\n\nint\tlen_int(long nbr)\n{\n\tint\tlen;\n\n\tlen = 0;\n\tif (nbr <= 0)\n\t\tlen++;\n\twhile (nbr)\n\t{\n\t\tnbr /= 10;\n\t\tlen++;\n\t}\n\treturn (len);\n}\n\nchar\t*ft_itoa(int nbr)\n{\n\tlong\tn;\n\tint\t\tlen;\n\tint\t\tneg;\n\tchar\t*result;\n\n\tn = nbr;\n\tlen = len_int(n);\n\tresult = malloc((len + 1) * sizeof(char));\n\tif (result == NULL)\n\t\treturn (NULL);\n\tresult[len] = '\\0';\n\tneg = 0;\n\tif (n < 0)\n\t{\n\t\tneg = 1;\n\t\tn = -n;\n\t}\n\tif (n == 0)\n\t\tresult[0] = '0';\n\twhile (n)\n\t{\n\t\tresult[--len] = n % 10 + '0';\n\t\tn /= 10;\n\t}\n\tif (neg)\n\t\tresult[0] = '-';\n\treturn (result);\n}\n\n/* #include <stdio.h>\n\nint\tmain(void)\n{\n\tprintf(\"%s\\n\", ft_itoa(-98765));\n\tprintf(\"%s\\n\", ft_itoa(0));\n\tprintf(\"%s\\n\", ft_itoa(-2147483648));\n\treturn (0);\n}\n */\n",
  "headers": {},
  "driver": "int\tmain(void)\n{\n\tchar\t*r;\n\n\tr = ft_itoa(0);\n\tprintf(\"%s\\n\", r);\n\tfree(r);\n\tr = ft_itoa(42);\n\tprintf(\"%s\\n\", r);\n\tfree(r);\n\tr = ft_itoa(-42);\n\tprintf(\"%s\\n\", r);\n\tfree(r);\n\tr = ft_itoa(2147483647);\n\tprintf(\"%s\\n\", r);\n\tfree(r);\n\tr = ft_itoa(-2147483648);\n\tprintf(\"%s\\n\", r);\n\tfree(r);\n\treturn (0);\n}\n"
 },
 "ft_list_foreach": {
  "level": 4,
  "kind": "function",
  "files": "ft_list_foreach.c, ft_list.h",
  "allowed": [],
  "subject": "Assignment name  : ft_list_foreach\nExpected files   : ft_list_foreach.c, ft_list.h\nAllowed functions:\n--------------------------------------------------------------------------------\n\nWrite a function that takes a list and a function pointer, and applies this\nfunction to each element of the list.\n\nIt must be declared as follows:\n\nvoid    ft_list_foreach(t_list *begin_list, void (*f)(void *));\n\nThe function pointed to by f will be used as follows:\n\n(*f)(list_ptr->data);\n\nYou must use the following structure, and turn it in as a file called\nft_list.h:\n\ntypedef struct    s_list\n{\n    struct s_list *next;\n    void          *data;\n}                 t_list;\n",
  "solution": "#include \"ft_list.h\"\n\nvoid ft_list_foreach(t_list *begin_list, void (*f)(void *)) {\n  while (begin_list) {\n    (*f)(begin_list->data);\n    begin_list = begin_list->next;\n  }\n}\n",
  "headers": {
   "ft_list.h": "#ifndef FT_LIST_H\n#define FT_LIST_H\n\ntypedef struct s_list {\n  struct s_list *next;\n  void *data;\n} t_list;\n\n#endif\n"
  },
  "driver": "#include \"ft_list.h\"\n\nstatic void\tshow(void *data)\n{\n\tprintf(\"%s\\n\", (char *)data);\n}\n\nint\tmain(void)\n{\n\tt_list\ta;\n\tt_list\tb;\n\tt_list\tc;\n\n\ta.data = \"one\";\n\tb.data = \"two\";\n\tc.data = \"three\";\n\ta.next = &b;\n\tb.next = &c;\n\tc.next = NULL;\n\tft_list_foreach(&a, show);\n\tft_list_foreach(NULL, show);\n\treturn (0);\n}\n"
 },
 "ft_list_remove_if": {
  "level": 4,
  "kind": "function",
  "files": "ft_list_remove_if.c",
  "allowed": [
   "free"
  ],
  "subject": "Assignment name  : ft_list_remove_if\nExpected files   : ft_list_remove_if.c\nAllowed functions: free\n--------------------------------------------------------------------------------\n\nWrite a function called ft_list_remove_if that removes from the\npassed list any element the data of which is \"equal\" to the reference data.\n\nIt will be declared as follows :\n\nvoid ft_list_remove_if(t_list **begin_list, void *data_ref, int (*cmp)());\n\ncmp takes two void* and returns 0 when both parameters are equal.\n\nYou have to use the ft_list.h file, which will contain:\n\n$>cat ft_list.h\ntypedef struct      s_list\n{\n    struct s_list   *next;\n    void            *data;\n}                   t_list;\n$>\n",
  "solution": "#include \"ft_list.h\"\n#include <stdlib.h>\n\nvoid ft_list_remove_if(t_list **begin_list, void *data_ref, int (*cmp)()) {\n  t_list *current;\n  t_list *prev;\n  t_list *tmp;\n\n  prev = 0;\n  current = *begin_list;\n  while (current) {\n    if (cmp(current->data, data_ref) == 0) {\n      tmp = current->next;\n      if (prev)\n        prev->next = tmp;\n      else\n        *begin_list = tmp;\n      free(current);\n      current = tmp;\n    } else {\n      prev = current;\n      current = current->next;\n    }\n  }\n}\n",
  "headers": {
   "ft_list.h": "#ifndef FT_LIST_H\n#define FT_LIST_H\n\ntypedef struct s_list {\n  struct s_list *next;\n  void *data;\n} t_list;\n\n#endif\n"
  },
  "driver": "#include \"ft_list.h\"\n\nstatic t_list\t*node(void *data, t_list *next)\n{\n\tt_list\t*n;\n\n\tn = malloc(sizeof(t_list));\n\tn->data = data;\n\tn->next = next;\n\treturn (n);\n}\n\nstatic int\tsame(void *a, void *b)\n{\n\treturn (strcmp(a, b));\n}\n\nint\tmain(void)\n{\n\tt_list\t*list;\n\tt_list\t*p;\n\n\tlist = node(\"a\", node(\"b\", node(\"a\", node(\"c\", node(\"a\", NULL)))));\n\tft_list_remove_if(&list, \"a\", same);\n\tp = list;\n\twhile (p)\n\t{\n\t\tprintf(\"%s\\n\", (char *)p->data);\n\t\tp = p->next;\n\t}\n\tft_list_remove_if(&list, \"b\", same);\n\tft_list_remove_if(&list, \"c\", same);\n\tprintf(\"%d\\n\", list == NULL);\n\treturn (0);\n}\n"
 },
 "ft_split": {
  "level": 4,
  "kind": "function",
  "files": "ft_split.c",
  "allowed": [
   "malloc"
  ],
  "subject": "Assignment name  : ft_split\nExpected files   : ft_split.c\nAllowed functions: malloc\n--------------------------------------------------------------------------------\n\nWrite a function that takes a string, splits it into words, and returns them as\na NULL-terminated array of strings.\n\nA \"word\" is defined as a part of a string delimited either by spaces/tabs/new\nlines, or by the start/end of the string.\n\nYour function must be declared as follows:\n\nchar    **ft_split(char *str);\n",
  "solution": "#include <stdlib.h>\n\nint\tis_sep(char c)\n{\n\treturn (c == ' ' || c == '\\t' || c == '\\n');\n}\n\nint\tcount_words(char *str)\n{\n\tint\tcount;\n\tint\ti;\n\n\tcount = 0;\n\ti = 0;\n\twhile (str[i])\n\t{\n\t\twhile (str[i] && is_sep(str[i]))\n\t\t\ti++;\n\t\tif (str[i] && !is_sep(str[i]))\n\t\t{\n\t\t\tcount++;\n\t\t\twhile (str[i] && !is_sep(str[i]))\n\t\t\t\ti++;\n\t\t}\n\t}\n\treturn (count);\n}\n\nchar\t*word_dup(char *str, int start, int end)\n{\n\tchar\t*word;\n\tint\t\ti;\n\n\tword = (char *)malloc(sizeof(char) * (end - start + 1));\n\ti = 0;\n\twhile (start < end)\n\t\tword[i++] = str[start++];\n\tword[i] = '\\0';\n\treturn (word);\n}\n\nchar\t**ft_split(char *str)\n{\n\tchar\t**split;\n\tint\t\ti;\n\tint\t\tj;\n\tint\t\tstart;\n\n\tsplit = (char **)malloc(sizeof(char *) * (count_words(str) + 1));\n\ti = 0;\n\tj = 0;\n\twhile (str[i])\n\t{\n\t\twhile (str[i] && is_sep(str[i]))\n\t\t\ti++;\n\t\tstart = i;\n\t\twhile (str[i] && !is_sep(str[i]))\n\t\t\ti++;\n\t\tif (i > start)\n\t\t\tsplit[j++] = word_dup(str, start, i);\n\t}\n\tsplit[j] = NULL;\n\treturn (split);\n}\n",
  "headers": {},
  "driver": "int\tmain(void)\n{\n\tchar\t**w;\n\tint\t\tk;\n\n\tw = ft_split(\"  hello   world\\tagain\\n\");\n\tk = 0;\n\twhile (w[k])\n\tprintf(\"[%s]\\n\", w[k++]);\n\tw = ft_split(\"\");\n\tprintf(\"%d\\n\", w[0] == NULL);\n\tw = ft_split(\"one\");\n\tprintf(\"[%s] %d\\n\", w[0], w[1] == NULL);\n\treturn (0);\n}\n"
 },
 "rev_wstr": {
  "level": 4,
  "kind": "program",
  "files": "rev_wstr.c",
  "allowed": [
   "write",
   "malloc",
   "free"
  ],
  "subject": "Assignment name  : rev_wstr\nExpected files   : rev_wstr.c\nAllowed functions: write, malloc, free\n--------------------------------------------------------------------------------\n\nWrite a program that takes a string as a parameter, and prints its words in\nreverse order.\n\nA \"word\" is a part of the string bounded by spaces and/or tabs, or the\nbegin/end of the string.\n\nIf the number of parameters is different from 1, the program will display\n'\\n'.\n\nIn the parameters that are going to be tested, there won't be any \"additional\"\nspaces (meaning that there won't be additionnal spaces at the beginning or at\nthe end of the string, and words will always be separated by exactly one space).\n\nExamples:\n\n$> ./rev_wstr \"You hate people! But I love gatherings. Isn't it ironic?\" | cat -e\nironic? it Isn't gatherings. love I But people! hate You$\n$>./rev_wstr \"abcdefghijklm\"\nabcdefghijklm\n$> ./rev_wstr \"Wingardium Leviosa\" | cat -e\nLeviosa Wingardium$\n$> ./rev_wstr | cat -e\n$\n$>\n",
  "solution": "#include <unistd.h>\n\nint main(int argc, char **argv) {\n  int i;\n  int end;\n  int j;\n\n  if (argc == 2) {\n    i = 0;\n    while (argv[1][i])\n      i++;\n    i--;\n    while (i >= 0) {\n      while (i >= 0 && (argv[1][i] == ' ' || argv[1][i] == '\\t'))\n        i--;\n      end = i;\n      while (i >= 0 && argv[1][i] != ' ' && argv[1][i] != '\\t')\n        i--;\n      j = i + 1;\n      while (j <= end)\n        write(1, &argv[1][j++], 1);\n      if (i >= 0 && end >= 0)\n        write(1, \" \", 1);\n    }\n  }\n  write(1, \"\\n\", 1);\n  return (0);\n}\n",
  "headers": {},
  "numeric": false,
  "extra": [
   [
    "le temps du mepris precede celui de l'indifference"
   ],
   [
    "a"
   ]
  ]
 },
 "rostring": {
  "level": 4,
  "kind": "program",
  "files": "rostring.c",
  "allowed": [
   "write",
   "malloc",
   "free"
  ],
  "subject": "Assignment name  : rostring\nExpected files   : rostring.c\nAllowed functions: write, malloc, free\n--------------------------------------------------------------------------------\n\nWrite a program that takes a string and displays this string after rotating it\none word to the left.\n\nThus, the first word becomes the last, and others stay in the same order.\n\nA \"word\" is defined as a part of a string delimited either by spaces/tabs, or\nby the start/end of the string.\n\nWords will be separated by only one space in the output.\n\nIf there's less than one argument, the program displays \\n.\n\nExample:\n\n$>./rostring \"abc   \" | cat -e\nabc$\n$>\n$>./rostring \"Que la      lumiere soit et la lumiere fut\"\nla lumiere soit et la lumiere fut Que\n$>\n$>./rostring \"     AkjhZ zLKIJz , 23y\"\nzLKIJz , 23y AkjhZ\n$>\n$>./rostring \"first\" \"2\" \"11000000\"\nfirst\n$>\n$>./rostring | cat -e\n$\n$>\n",
  "solution": "#include <unistd.h>\n\nint print_words(char *s, int start) {\n  int i;\n  int first;\n\n  i = start;\n  first = 1;\n  while (s[i]) {\n    while (s[i] == ' ' || s[i] == '\\t')\n      i++;\n    if (s[i] && !first)\n      write(1, \" \", 1);\n    while (s[i] && s[i] != ' ' && s[i] != '\\t') {\n      write(1, &s[i], 1);\n      first = 0;\n      i++;\n    }\n  }\n  return (!first);\n}\n\nvoid write_word(char *s, int start, int end) {\n  while (start < end)\n    write(1, &s[start++], 1);\n}\n\nint main(int argc, char **argv) {\n  int i;\n  int w1s;\n\n  if (argc >= 2) {\n    i = 0;\n    while (argv[1][i] == ' ' || argv[1][i] == '\\t')\n      i++;\n    w1s = i;\n    while (argv[1][i] && argv[1][i] != ' ' && argv[1][i] != '\\t')\n      i++;\n    if (print_words(argv[1], i))\n      write(1, \" \", 1);\n    write_word(argv[1], w1s, i);\n  }\n  write(1, \"\\n\", 1);\n  return (0);\n}\n",
  "headers": {},
  "numeric": false,
  "extra": [
   [
    "  AkjhZ zLKIJz , 23y "
   ],
   [
    "first"
   ]
  ]
 },
 "sort_int_tab": {
  "level": 4,
  "kind": "function",
  "files": "sort_int_tab.c",
  "allowed": [],
  "subject": "Assignment name  : sort_int_tab\nExpected files   : sort_int_tab.c\nAllowed functions:\n--------------------------------------------------------------------------------\n\nWrite the following function:\n\nvoid sort_int_tab(int *tab, unsigned int size);\n\nIt must sort (in-place) the 'tab' int array, that contains exactly 'size'\nmembers, in ascending order.\n\nDoubles must be preserved.\n\nInput is always coherent.\n",
  "solution": "void\tswap(int *a, int *b)\n{\n\tint\ttemp;\n\n\ttemp = *a;\n\t*a = *b;\n\t*b = temp;\n}\n\nvoid\tsort_int_tab(int *tab, unsigned int size)\n{\n\tint\ti;\n\n\ti = 0;\n\twhile (i < (int)size - 1)\n\t{\n\t\tif (tab[i] > tab[i + 1])\n\t\t{\n\t\t\tswap(&tab[i], &tab[i + 1]);\n\t\t\ti = 0;\n\t\t}\n\t\telse\n\t\t\ti++;\n\t}\n}\n",
  "headers": {},
  "driver": "int\tmain(void)\n{\n\tint\t\t\t\ta[] = {5, 3, -1, 3, 0};\n\tint\t\t\t\tb[] = {7};\n\tunsigned int\tk;\n\n\tsort_int_tab(a, 5);\n\tk = 0;\n\twhile (k < 5)\n\tprintf(\"%d \", a[k++]);\n\tprintf(\"\\n\");\n\tsort_int_tab(b, 1);\n\tprintf(\"%d\\n\", b[0]);\n\tsort_int_tab(a, 0);\n\tprintf(\"%d\\n\", a[0]);\n\treturn (0);\n}\n"
 },
 "sort_list": {
  "level": 4,
  "kind": "function",
  "files": "sort_list.c",
  "allowed": [],
  "subject": "Assignment name  : sort_list\nExpected files   : sort_list.c\nAllowed functions:\n--------------------------------------------------------------------------------\n\nWrite the following functions:\n\nt_list\t*sort_list(t_list* lst, int (*cmp)(int, int));\n\nThis function must sort the list given as a parameter, using the function\npointer cmp to select the order to apply, and returns a pointer to the\nfirst element of the sorted list.\n\nDuplications must remain.\n\nInputs will always be consistent.\n\nYou must use the type t_list described in the file list.h\nthat is provided to you. You must include that file\n(#include \"list.h\"), but you must not turn it in. We will use our own\nto compile your assignment.\n\nFunctions passed as cmp will always return a value different from\n0 if a and b are in the right order, 0 otherwise.\n\nFor example, the following function used as cmp will sort the list\nin ascending order:\n\nint ascending(int a, int b)\n{\n\treturn (a <= b);\n}\n",
  "solution": "#include \"list.h\"\n\nt_list *sort_list(t_list *lst, int (*cmp)(int, int)) {\n  t_list *node;\n  int tmp;\n  int swapped;\n\n  swapped = 1;\n  while (swapped) {\n    swapped = 0;\n    node = lst;\n    while (node && node->next) {\n      if (!cmp(node->data, node->next->data)) {\n        tmp = node->data;\n        node->data = node->next->data;\n        node->next->data = tmp;\n        swapped = 1;\n      }\n      node = node->next;\n    }\n  }\n  return (lst);\n}\n",
  "headers": {
   "list.h": "#ifndef LIST_H\n#define LIST_H\n\ntypedef struct s_list {\n  struct s_list *next;\n  int data;\n} t_list;\n\n#endif\n"
  },
  "driver": "#include \"list.h\"\n\nstatic int\tascending(int a, int b)\n{\n\treturn (a <= b);\n}\n\nint\tmain(void)\n{\n\tt_list\ta;\n\tt_list\tb;\n\tt_list\tc;\n\tt_list\td;\n\tt_list\t*p;\n\n\ta.data = 3;\n\tb.data = 1;\n\tc.data = 4;\n\td.data = 2;\n\ta.next = &b;\n\tb.next = &c;\n\tc.next = &d;\n\td.next = NULL;\n\tp = sort_list(&a, ascending);\n\twhile (p)\n\t{\n\t\tprintf(\"%d \", p->data);\n\t\tp = p->next;\n\t}\n\tprintf(\"\\n\");\n\treturn (0);\n}\n"
 }
};

// the command lines in a subject's examples: $> ./name "a b" c | cat -e
export function exampleCases(subject, name) {
  const out = [];
  const re = new RegExp(`^\\$>\\s*\\./${name}\\b(.*)$`, "gm");
  for (const m of subject.matchAll(re)) {
    let rest = m[1];
    const catE = /\|\s*cat\s+-e\s*$/.test(rest);
    rest = rest.replace(/\|.*$/, "");
    const argv = shellWords(rest);
    if (argv) out.push({ argv, catE });
  }
  return out;
}

// splits a command line like a shell: "double" quotes (with \" \\ \$ escapes),
// 'single' quotes, bare words, and pieces glued together like pre"mid"post
export function shellWords(s) {
  const words = [];
  let cur = null, i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c)) { if (cur !== null) { words.push(cur); cur = null; } i++; continue; }
    cur = cur || "";
    if (c === "'") {
      const end = s.indexOf("'", i + 1);
      if (end < 0) return null;
      cur += s.slice(i + 1, end);
      i = end + 1;
    } else if (c === '"') {
      let j = i + 1;
      for (; j < s.length && s[j] !== '"'; j++) cur += s[j] === "\\" && '"\\$`'.includes(s[j + 1]) ? s[++j] : s[j];
      if (j >= s.length) return null;
      i = j + 1;
    } else { cur += c === "\\" && i + 1 < s.length ? s[++i] : c; i++; }
  }
  if (cur !== null) words.push(cur);
  return words;
}

// every command line a program is graded on, without duplicates
export function casesOf(name) {
  const e = EXAM02[name];
  if (e.kind !== "program") return [];
  const seen = new Set(), out = [];
  const add = (argv, catE = true) => { const k = JSON.stringify(argv); if (!seen.has(k)) { seen.add(k); out.push({ argv, catE }); } };
  for (const c of exampleCases(e.subject, name)) add(c.argv, c.catE);
  for (const argv of e.extra) add(argv);
  for (const argv of e.numeric ? [[]] : [[], [""], ["a", "b", "c"], ["  Hello, World 42!  "]]) add(argv);
  return out;
}
