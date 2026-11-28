// Extra libft tests in the spirit of the community testers students run
// before an evaluation (Tripouille's libftTester among them): the same kinds
// of checks, written here with our own inputs. They add exact allocation
// sizes (what the moulinette's malloc checks see), values outside the char
// range, size_t overflows, SIZE_MAX lengths and the usual atoi traps.
// Shown in the Tests pane with a "tester" tag.

const T = (name, body, pre = "") => ({
  name, group: "tester",
  code: `${pre ? pre.trim() + "\n\n" : ""}int\tmain(void)\n{\n${body.trim().split("\n").map((l) => "\t" + l.trim()).join("\n")}\n\treturn (0);\n}\n`,
});
const R = String.raw;
const FREE_TAB = "static void\tfree_tab(char **t)\n{\n\tint\ti;\n\n\ti = 0;\n\twhile (t[i])\n\t\tfree(t[i++]);\n\tfree(t);\n}";
const COUNT = "static int\tg_calls;\n\nstatic void\tcount(void *p)\n{\n\t(void)p;\n\tg_calls++;\n}";

const outside = (fn, values) => T("outside the char range and the neighbours: 0", values.map((v) => `__expect_bool(${fn}(${v}), 0, "${fn}(${v.replace(/'/g, "")})");`).join("\n"));
const same = (fn, values) => T("anything else comes back unchanged", values.map((v) => `__expect_int(${fn}(${v}), ${v}, "${fn}(${v.replace(/'/g, "")})");`).join("\n"));

const c = (x) => JSON.stringify(x);
const P = (call, fmt, ...args) => `__expect_printf(${call}, ${c(fmt)}${args.map((a) => ", " + a).join("")});`;
const PF = (name, lines) => T(name, lines.join("\n"));
// reads a file line by line at one BUFFER_SIZE, then expects the final NULL
function gnlFile(name, content, lines, bs) {
  let body = `int\t\tfd;\nchar\t*l;\n\n__mkfile("t.txt", ${c(content)});\nfd = open("t.txt", O_RDONLY);\n`;
  lines.forEach((ln, k) => { body += `l = get_next_line(fd);\n__expect_str(l, ${c(ln)}, "line ${k + 1}");\nfree(l);\n`; });
  body += `__expect_ptr(get_next_line(fd), 0, "after the last line");\nclose(fd);`;
  return { ...T(`${name} (BUFFER_SIZE=${bs})`, body), defines: { BUFFER_SIZE: String(bs) } };
}
const long = "x".repeat(300), ten = "0123456789";

export const TESTER_EXTRA = {
  ft_printf: [
    PF("%c: a zero byte, digits and several in a row", [P("ft_printf(\"%c\", '0')", "%c", "'0'"), P("ft_printf(\"[%c]\", 0)", "[%c]", "0"), P("ft_printf(\"%c%c%c\", 'a', '\\t', 'b')", "%c%c%c", "'a'", "'\\t'", "'b'")]),
    PF("%s: empty, spaces, NULL among others", [P("ft_printf(\"%s\", \"\")", "%s", "\"\""), P("ft_printf(\" %s \", \" - \")", " %s ", "\" - \""), P("ft_printf(\"%s%s%s\", \"a\", (char *)0, \"b\")", "%s%s%s", "\"a\"", "(char *)0", "\"b\"")]),
    // (addresses above 2^53 are out of the interpreter's reach, so no ULONG_MAX pointer)
    PF("%p: NULL, small and large addresses", [P("ft_printf(\"%p\", (void *)0)", "%p", "(void *)0"), P("ft_printf(\"%p\", (void *)1)", "%p", "(void *)1"), P("ft_printf(\"%p %p\", (void *)2147483647, (void *)LONG_MIN)", "%p %p", "(void *)2147483647", "(void *)LONG_MIN")]),
    PF("%d and %i: -1, round numbers, both limits", [P("ft_printf(\"%d %i\", -1, -1)", "%d %i", "-1", "-1"), P("ft_printf(\"%d %d %d\", 10, 100, -100)", "%d %d %d", "10", "100", "-100"), P("ft_printf(\"%i%i\", INT_MIN, INT_MAX)", "%i%i", "INT_MIN", "INT_MAX")]),
    PF("%u, %x, %X: zero, -1, powers of 16, INT_MIN", [P("ft_printf(\"%u %u\", 0, -1)", "%u %u", "0", "-1"), P("ft_printf(\"%x %x %x\", 0, 16, 4096)", "%x %x %x", "0", "16", "4096"), P("ft_printf(\"%X %x\", -1, INT_MIN)", "%X %x", "-1", "INT_MIN")]),
    PF("%% next to conversions", [P("ft_printf(\"%%%%\")", "%%%%"), P("ft_printf(\"%d%%\", 42)", "%d%%", "42"), P("ft_printf(\"%%c%%s%%d\")", "%%c%%s%%d")]),
  ],
  get_next_line: [
    gnlFile("only newlines", "\n\n\n", ["\n", "\n", "\n"], 1),
    gnlFile("only newlines", "\n\n\n", ["\n", "\n", "\n"], 42),
    gnlFile("a line exactly BUFFER_SIZE long", ten + "\n" + ten, [ten + "\n", ten], 10),
    gnlFile("lines one byte shorter and longer than BUFFER_SIZE", "012345678\n0123456789A\n", ["012345678\n", "0123456789A\n"], 10),
    gnlFile("a long line without a newline", long, [long], 7),
    gnlFile("empty lines between full ones", "a\n\nb\n\n", ["a\n", "\n", "b\n", "\n"], 3),
    gnlFile("a buffer much bigger than the file", "one\ntwo\n", ["one\n", "two\n"], 100000),
  ],
  get_next_line_bonus: [
    { ...T("one file ends while the others go on (BUFFER_SIZE=2)", `int\t\ta;\nint\t\tb;\nchar\t*l;\n\n__mkfile("a.txt", "a\\n");\n__mkfile("b.txt", "b1\\nb2\\nb3");\na = open("a.txt", O_RDONLY);\nb = open("b.txt", O_RDONLY);\nl = get_next_line(a);\n__expect_str(l, "a\\n", "a");\nfree(l);\n__expect_ptr(get_next_line(a), 0, "a is finished");\nl = get_next_line(b);\n__expect_str(l, "b1\\n", "b1");\nfree(l);\n__expect_ptr(get_next_line(-1), 0, "a bad fd in between");\nl = get_next_line(b);\n__expect_str(l, "b2\\n", "b2");\nfree(l);\nl = get_next_line(b);\n__expect_str(l, "b3", "b3");\nfree(l);\n__expect_ptr(get_next_line(b), 0, "b is finished");\nclose(a);\nclose(b);`), defines: { BUFFER_SIZE: "2" } },
  ],

  ft_isalpha: [outside("ft_isalpha", ["-1", "'@'", "'['", "'`'", "'{'", "256 + 'a'", "1000"])],
  ft_isdigit: [outside("ft_isdigit", ["-1", "'/'", "':'", "256 + '5'", "0"])],
  ft_isalnum: [outside("ft_isalnum", ["-1", "'/'", "':'", "'@'", "'['", "'`'", "'{'", "300"])],
  ft_isascii: [T("128 and above, and negatives: 0", R`__expect_bool(ft_isascii(128), 0, "ft_isascii(128)");
    __expect_bool(ft_isascii(255), 0, "ft_isascii(255)");
    __expect_bool(ft_isascii(-1), 0, "ft_isascii(-1)");
    __expect_bool(ft_isascii(0), 1, "ft_isascii(0)");
    __expect_bool(ft_isascii(127), 1, "ft_isascii(127)");`)],
  ft_isprint: [T("control characters and above 126: 0", R`__expect_bool(ft_isprint(31), 0, "ft_isprint(31)");
    __expect_bool(ft_isprint(127), 0, "ft_isprint(127)");
    __expect_bool(ft_isprint(-1), 0, "ft_isprint(-1)");
    __expect_bool(ft_isprint(160), 0, "ft_isprint(160)");
    __expect_bool(ft_isprint(' '), 1, "ft_isprint(space)");`)],
  ft_toupper: [same("ft_toupper", ["'@'", "'['", "'A'", "'0'", "-1", "256 + 'a'"])],
  ft_tolower: [same("ft_tolower", ["'`'", "'{'", "'a'", "'9'", "-1", "256 + 'A'"])],
  ft_strlen: [T("a long string", R`char	b[301];

    memset(b, 'x', 300);
    b[300] = '\0';
    __expect_int(ft_strlen(b), 300, "a 300-character string");`)],
  ft_memset: [T("a negative c keeps its low byte", R`unsigned char	b[3];

    b[2] = 7;
    ft_memset(b, -1, 2);
    __expect_int(b[0], 255, "b[0] after ft_memset(b, -1, 2)");
    __expect_int(b[1], 255, "b[1]");
    __expect_int(b[2], 7, "b[2], untouched");`)],
  ft_bzero: [T("n = 0 changes nothing", R`char	b[3] = "ab";

    ft_bzero(b, 0);
    __expect_mem(b, "ab", 3, "after ft_bzero(b, 0)");`)],
  ft_memcpy: [T("copies zero bytes inside the data, returns dst", R`char	s[5] = {'a', '\0', 'b', '\0', 'c'};
    char	d[5] = "----";

    __expect_ptr(ft_memcpy(d, s, 5), d, "return value");
    __expect_mem(d, s, 5, "all five bytes, zeros included");
    __expect_ptr(ft_memcpy(d, s, 0), d, "n = 0 returns dst");`)],
  ft_memmove: [T("overlap by one byte, both ways, and onto itself", R`char	b[7] = "abcdef";

    ft_memmove(b + 1, b, 5);
    __expect_mem(b, "aabcde", 7, "dst one byte after src");
    ft_memmove(b, b + 1, 5);
    __expect_mem(b, "abcdee", 7, "dst one byte before src");
    __expect_ptr(ft_memmove(b, b, 6), b, "dst == src returns dst");
    __expect_mem(b, "abcdee", 7, "dst == src changes nothing");`)],
  ft_memchr: [T("compares as unsigned char, stops at n", R`unsigned char	s[4] = {'x', 200, 'y', 0};

    __expect_ptr(ft_memchr(s, 200, 4), s + 1, "200");
    __expect_ptr(ft_memchr(s, -56, 4), s + 1, "-56 is the same byte as 200");
    __expect_ptr(ft_memchr(s, 'y' + 256, 4), s + 2, "'y' + 256");
    __expect_ptr(ft_memchr(s, 'x', 0), 0, "n = 0");`)],
  ft_memcmp: [T("unsigned bytes, n = 0", R`unsigned char	a[2] = {200, 0};
    unsigned char	b[2] = {100, 0};

    __expect_sign(ft_memcmp(a, b, 2), 1, "200 against 100");
    __expect_sign(ft_memcmp(b, a, 2), -1, "100 against 200");
    __expect_int(ft_memcmp(a, b, 0), 0, "n = 0");`)],
  ft_strchr: [T("c beyond 255, the first character, an empty string", R`char	*s;
    char	*e;

    s = "banana";
    e = "";
    __expect_ptr(ft_strchr(s, 'b'), s, "first character");
    __expect_ptr(ft_strchr(s, 'n' + 256), s + 2, "'n' + 256 finds 'n'");
    __expect_ptr(ft_strchr(e, '\0'), e, "the terminator of an empty string");`)],
  ft_strrchr: [T("c beyond 255 and the terminator", R`char	*s;

    s = "banana";
    __expect_ptr(ft_strrchr(s, 'a' + 256), s + 5, "'a' + 256 finds the last 'a'");
    __expect_ptr(ft_strrchr(s, '\0'), s + 6, "the terminator");
    __expect_ptr(ft_strrchr(s, 'z'), 0, "missing character");`)],
  ft_strncmp: [T("n past both ends, unsigned characters", R`__expect_int(ft_strncmp("abc", "abc", 100), 0, "n = 100 on equal strings");
    __expect_sign(ft_strncmp("abc\200", "abc", 5), 1, "a character above 127");
    __expect_sign(ft_strncmp("ab", "abc", 3), -1, "a shorter string");`)],
  ft_strlcpy: [T("empty source, size 1, long source", R`char	d[4] = "xyz";

    __expect_int(ft_strlcpy(d, "", 4), 0, "empty source returns 0");
    __expect_str(d, "", "dst after an empty source");
    __expect_int(ft_strlcpy(d, "hello", 1), 5, "size 1 returns the source length");
    __expect_str(d, "", "size 1 leaves only the terminator");
    __expect_int(ft_strlcpy(d, "hello world", 4), 11, "long source");
    __expect_str(d, "hel", "long source, cut");`)],
  ft_strlcat: [T("no room, empty dst, empty src", R`char	d[10] = "abc";
    char	e[5] = "";

    __expect_int(ft_strlcat(d, "xyz", 4), 6, "size = length of dst + 1");
    __expect_str(d, "abc", "nothing appended");
    __expect_int(ft_strlcat(d, "", 10), 3, "empty source");
    __expect_int(ft_strlcat(e, "hello", 1), 5, "empty dst, size 1");
    __expect_str(e, "", "still empty");
    __expect_int(ft_strlcat(d, "defghijk", 10), 11, "fills to size - 1");
    __expect_str(d, "abcdefghi", "cut at size - 1");`)],
  ft_strnstr: [T("SIZE_MAX, a longer needle, a partial match", R`char	*h;
    char	*e;

    h = "aaab";
    e = "";
    __expect_ptr(ft_strnstr(h, "aab", SIZE_MAX), h + 1, "len = SIZE_MAX, partial match first");
    __expect_ptr(ft_strnstr(h, "aaabc", 10), 0, "needle longer than haystack");
    __expect_ptr(ft_strnstr(h, "b", 0), 0, "len = 0");
    __expect_ptr(ft_strnstr(e, "", 0), e, "empty in empty, len = 0");
    __expect_ptr(ft_strnstr(h, "", 2), h, "empty needle");`)],
  ft_atoi: [T("every whitespace, two signs, letters", R`__expect_int(ft_atoi("\t\n\v\f\r 42"), 42, "all six whitespace characters");
    __expect_int(ft_atoi("--5"), 0, "--5");
    __expect_int(ft_atoi("+-5"), 0, "+-5");
    __expect_int(ft_atoi("-+5"), 0, "-+5");
    __expect_int(ft_atoi("+ 5"), 0, "space after the sign");
    __expect_int(ft_atoi("12ab34"), 12, "stops at a letter");
    __expect_int(ft_atoi("ab12"), 0, "starts with a letter");
    __expect_int(ft_atoi("  -0"), 0, "-0");
    __expect_int(ft_atoi("+2147483647"), 2147483647, "+INT_MAX");`)],
  ft_calloc: [T("exact size, and size_t overflows", R`void	*p;

    p = ft_calloc(5, 4);
    __expect_alloc(p, 20, "ft_calloc(5, 4)");
    free(p);
    __expect_ptr(ft_calloc((size_t)-5, 2), 0, "(size_t)-5 times 2 overflows");
    __expect_ptr(ft_calloc(2, (size_t)-5), 0, "2 times (size_t)-5 overflows");
    __expect_ptr(ft_calloc(SIZE_MAX, SIZE_MAX), 0, "SIZE_MAX times SIZE_MAX");`)],
  ft_strdup: [T("allocates exactly length + 1", R`char	*s;

    s = ft_strdup("forty-two");
    __expect_alloc(s, 10, "ft_strdup(\"forty-two\")");
    free(s);
    s = ft_strdup("");
    __expect_alloc(s, 1, "ft_strdup(\"\")");
    free(s);`)],
  ft_substr: [T("allocates exactly what it returns", R`char	*s;

    s = ft_substr("lens", 1, 2);
    __expect_str(s, "en", "ft_substr(\"lens\", 1, 2)");
    __expect_alloc(s, 3, "its block");
    free(s);
    s = ft_substr("lens", 2, 100);
    __expect_alloc(s, 3, "len clamped to what is left");
    free(s);
    s = ft_substr("lens", 3, 0);
    __expect_alloc(s, 1, "len = 0");
    free(s);
    s = ft_substr("lens", 400, 2);
    __expect_alloc(s, 1, "start past the end");
    free(s);`)],
  ft_strjoin: [T("exact size, empty sides", R`char	*s;

    s = ft_strjoin("abc", "de");
    __expect_alloc(s, 6, "ft_strjoin(\"abc\", \"de\")");
    free(s);
    s = ft_strjoin("", "de");
    __expect_str(s, "de", "empty first string");
    free(s);
    s = ft_strjoin("abc", "");
    __expect_str(s, "abc", "empty second string");
    free(s);
    s = ft_strjoin("", "");
    __expect_alloc(s, 1, "both empty");
    free(s);`)],
  ft_strtrim: [T("exact size, empty set, inner characters stay", R`char	*s;

    s = ft_strtrim("..a.b..", ".");
    __expect_str(s, "a.b", "inner characters stay");
    __expect_alloc(s, 4, "its block");
    free(s);
    s = ft_strtrim("  ab  ", "");
    __expect_str(s, "  ab  ", "empty set");
    free(s);
    s = ft_strtrim("", "xy");
    __expect_alloc(s, 1, "empty string");
    free(s);
    s = ft_strtrim("yxyx", "xy");
    __expect_alloc(s, 1, "everything trimmed");
    free(s);`)],
  ft_split: [T("exact sizes, '\\0' as separator, separators at both ends", R`char	**w;

    w = ft_split("--ab---c-", '-');
    __expect_alloc(w, 3 * sizeof(char *), "the array: two words and NULL");
    __expect_alloc(w[0], 3, "\"ab\"");
    __expect_alloc(w[1], 2, "\"c\"");
    __expect_ptr(w[2], 0, "w[2]");
    free_tab(w);
    w = ft_split("one two", '\0');
    __expect_str(w[0], "one two", "'\\0' as separator gives the whole string");
    __expect_ptr(w[1], 0, "then NULL");
    free_tab(w);`, FREE_TAB)],
  ft_itoa: [T("allocates exactly the digits, the sign and the terminator", R`char	*s;

    s = ft_itoa(-2147483648);
    __expect_alloc(s, 12, "ft_itoa(INT_MIN)");
    free(s);
    s = ft_itoa(0);
    __expect_alloc(s, 2, "ft_itoa(0)");
    free(s);
    s = ft_itoa(-1);
    __expect_alloc(s, 3, "ft_itoa(-1)");
    free(s);
    s = ft_itoa(1000);
    __expect_str(s, "1000", "ft_itoa(1000)");
    __expect_alloc(s, 5, "its block");
    free(s);`)],
  ft_strmapi: [T("exact size, empty string", R`char	*s;

    s = ft_strmapi("abc", up);
    __expect_alloc(s, 4, "ft_strmapi(\"abc\", f)");
    free(s);
    s = ft_strmapi("", up);
    __expect_str(s, "", "empty string");
    __expect_alloc(s, 1, "its block");
    free(s);`, "static char\tup(unsigned int i, char c)\n{\n\t(void)i;\n\treturn (c - 32);\n}")],
  ft_striteri: [T("an empty string calls nothing", R`char	s[1] = "";

    ft_striteri(s, touch);
    __expect_int(g_calls, 0, "calls on an empty string");`, "static int\tg_calls;\n\nstatic void\ttouch(unsigned int i, char *c)\n{\n\t(void)i;\n\t(void)c;\n\tg_calls++;\n}")],
  ft_putstr_fd: [T("an empty string writes nothing", R`ft_putstr_fd("", 1);
    __expect_out("", "output");`)],
  ft_putendl_fd: [T("an empty string writes only the newline", R`ft_putendl_fd("", 1);
    __expect_out("\n", "output");`)],
  ft_putnbr_fd: [T("zero, -1, INT_MAX, a round number", R`ft_putnbr_fd(0, 1);
    __expect_out("0", "0");
    ft_putnbr_fd(-1, 1);
    __expect_out("-1", "-1");
    ft_putnbr_fd(2147483647, 1);
    __expect_out("2147483647", "INT_MAX");
    ft_putnbr_fd(1000000, 1);
    __expect_out("1000000", "1000000");`)],
  ft_lstnew: [T("allocates exactly one node, NULL content allowed", R`t_list	*n;

    n = ft_lstnew(0);
    __expect_alloc(n, sizeof(t_list), "the node");
    __expect_ptr(n->content, 0, "NULL content");
    __expect_ptr(n->next, 0, "next");
    free(n);`)],
  ft_lstadd_front: [T("onto an empty list, then in order", R`t_list	*head;
    t_list	a;
    t_list	b;

    head = 0;
    a.next = 0;
    b.next = 0;
    ft_lstadd_front(&head, &a);
    __expect_ptr(head, &a, "first node on an empty list");
    ft_lstadd_front(&head, &b);
    __expect_ptr(head, &b, "new head");
    __expect_ptr(head->next, &a, "old head follows");`)],
  ft_lstsize: [T("one node and NULL", R`t_list	a;

    a.next = 0;
    __expect_int(ft_lstsize(&a), 1, "one node");
    __expect_int(ft_lstsize(0), 0, "NULL");`)],
  ft_lstlast: [T("NULL and a single node", R`t_list	a;

    a.next = 0;
    __expect_ptr(ft_lstlast(0), 0, "ft_lstlast(NULL)");
    __expect_ptr(ft_lstlast(&a), &a, "a single node");`)],
  ft_lstadd_back: [T("three appends keep their order", R`t_list	*head;
    t_list	a;
    t_list	b;
    t_list	c;

    head = 0;
    a.next = 0;
    b.next = 0;
    c.next = 0;
    ft_lstadd_back(&head, &a);
    ft_lstadd_back(&head, &b);
    ft_lstadd_back(&head, &c);
    __expect_ptr(head, &a, "head");
    __expect_ptr(a.next, &b, "second");
    __expect_ptr(b.next, &c, "third");
    __expect_ptr(c.next, 0, "end");`)],
  ft_lstdelone: [T("calls del once, on the content", R`t_list	*n;

    n = malloc(sizeof(t_list));
    n->content = 0;
    n->next = 0;
    ft_lstdelone(n, count);
    __expect_int(g_calls, 1, "del calls");`, COUNT)],
  ft_lstclear: [T("calls del on every node, and handles an empty list", R`t_list	*head;
    t_list	*n;
    int		i;

    head = 0;
    ft_lstclear(&head, count);
    __expect_int(g_calls, 0, "an empty list calls nothing");
    i = 0;
    while (i < 3)
    {
    n = malloc(sizeof(t_list));
    n->content = 0;
    n->next = head;
    head = n;
    i++;
    }
    ft_lstclear(&head, count);
    __expect_int(g_calls, 3, "del calls for three nodes");
    __expect_ptr(head, 0, "head");`, COUNT)],
  ft_lstiter: [T("NULL list, and one call per node", R`t_list	a;
    t_list	b;

    a.next = &b;
    b.next = 0;
    ft_lstiter(0, count);
    __expect_int(g_calls, 0, "NULL list");
    ft_lstiter(&a, count);
    __expect_int(g_calls, 2, "two nodes");`, COUNT)],
  ft_lstmap: [T("each new node is exactly one t_list, an empty list maps to NULL", R`t_list	a;
    t_list	b;
    t_list	*r;

    a.content = "x";
    a.next = &b;
    b.content = "y";
    b.next = 0;
    r = ft_lstmap(&a, same, keep);
    __expect_alloc(r, sizeof(t_list), "first new node");
    __expect_alloc(r->next, sizeof(t_list), "second new node");
    __expect_ptr(r->content, a.content, "f's result is the content");
    free(r->next);
    free(r);
    __expect_ptr(ft_lstmap(0, same, keep), 0, "empty list");`, "static void\t*same(void *p)\n{\n\treturn (p);\n}\n\nstatic void\tkeep(void *p)\n{\n\t(void)p;\n}")],
};
