// The ft_printf (subject v12.1) and get_next_line (subject v14.3) packs,
// split the way the author's passed projects are: one exercise per file,
// with the header and the Makefile as exercises of their own. Same solution
// format as exercises.js.

// a test driver: optional helper code, then a main; `defines` acts like cc -D
const T = (name, body, pre = "", extra = {}) => ({
  name, ...extra,
  code: `${pre ? pre.trim() + "\n\n" : ""}int\tmain(void)\n{\n${body.trim().split("\n").map((l) => "\t" + l.trim()).join("\n")}\n\treturn (0);\n}\n`,
});
const c = (s) => JSON.stringify(s); // a JS string as a C string literal
const P = (call, fmt, ...args) => `__expect_printf(${call}, ${c(fmt)}${args.map((a) => ", " + a).join("")});`;

export const PACK_RULES = {
  libft: { libft: true, staticHelpers: true, noGlobals: true, helperAllowed: ["malloc", "free", "write"] },
  ft_printf: { libft: true, staticHelpers: false, noGlobals: false, helperAllowed: ["malloc", "free", "write"] },
  get_next_line: { libft: false, staticHelpers: false, noGlobals: true, helperAllowed: ["read", "malloc", "free"] },
  push_swap: { libft: true, staticHelpers: false, noGlobals: true, helperAllowed: ["read", "write", "malloc", "free", "exit"] },
};

export const PACK_PARTS = { pf: "ft_printf", gnl: "get_next_line", gnlb: "Bonus · many files" };

// lets the prototype checks read t_gnl without the student's header
export const GNL_PRELUDE = "typedef struct s_gnl { char *buffer; char *line; size_t start; size_t end; size_t length; size_t capacity; int fd; struct s_gnl *next; } t_gnl;\n";

const pf = (proto, allowed, ex) => ({ part: "pf", pack: "ft_printf", proto, allowed, ex });
const gnl = (proto, allowed, ex = "get_next_line_utils") => ({ part: "gnl", pack: "get_next_line", proto, allowed, ex, prelude: GNL_PRELUDE });

export const CATALOG_MORE = {
  ft_print_char: pf("int ft_print_char(char c);", ["write"], "ft_print_chars"),
  ft_print_string: pf("int ft_print_string(const char *str);", [], "ft_print_chars"),
  ft_print_number: pf("int ft_print_number(int number);", [], "ft_print_numbers"),
  ft_print_unsigned: pf("int ft_print_unsigned(unsigned int number);", [], "ft_print_numbers"),
  ft_print_hex: pf("int ft_print_hex(unsigned long long number, char format);", [], "ft_print_hex"),
  ft_print_pointer: pf("int ft_print_pointer(void *pointer);", [], "ft_print_hex"),
  ft_printf: pf("int ft_printf(const char *format, ...);", ["malloc", "free", "write"], "ft_printf"),
  gnl_clear: gnl("char *gnl_clear(t_gnl *state);", ["free"]),
  gnl_fill: gnl("int gnl_fill(int fd, t_gnl *state);", ["read", "malloc", "free"]),
  gnl_grow: gnl("int gnl_grow(t_gnl *state, size_t extra);", ["malloc", "free"]),
  gnl_append: gnl("int gnl_append(t_gnl *state);", []),
  gnl_result: gnl("char *gnl_result(t_gnl *state);", ["free"]),
  get_next_line: gnl("char *get_next_line(int fd);", ["read", "malloc", "free"], "get_next_line"),
};

export const ORDERS = {
  ft_printf: ["ft_printf.h", "ft_print_chars", "ft_print_numbers", "ft_print_hex", "ft_printf", "ft_printf:Makefile"],
  get_next_line: ["get_next_line.h", "get_next_line_utils", "get_next_line", "get_next_line_bonus.h", "get_next_line_bonus"],
};

/* ---------------- tests ---------------- */

// reads a whole file line by line and checks each line, then the final NULL
function gnlFile(name, content, lines, bs, extra = {}) {
  let body = `int\t\tfd;\nchar\t*l;\n\n__mkfile("t.txt", ${c(content)});\nfd = open("t.txt", O_RDONLY);\n`;
  lines.forEach((ln, k) => { body += `l = get_next_line(fd);\n__expect_str(l, ${c(ln)}, "line ${k + 1}");\nfree(l);\n`; });
  body += `__expect_ptr(get_next_line(fd), 0, "after the last line");\nclose(fd);`;
  return T(`${name} (BUFFER_SIZE=${bs})`, body, "", { defines: { BUFFER_SIZE: String(bs) }, ...extra });
}

// prints like printf with the given format and arguments, and returns the same count
const H = (s) => s.split("\n").map((l) => l.trim()).join("\n");
const GNL_EMPTY = `static void\tempty(t_gnl *s)
{
	s->buffer = NULL;
	s->line = NULL;
	s->start = 0;
	s->end = 0;
	s->length = 0;
	s->capacity = 0;
}`;
const UT = (name, body, extra = {}) => T(name, body, `#include "get_next_line.h"\n\n${GNL_EMPTY}`, extra);

export const TESTS_MORE = {
  ft_print_chars: [
    T("ft_print_char prints one character and returns 1", [P("ft_print_char('A')", "A"), P("ft_print_char('\\n')", "\n")].join("\n")),
    T("ft_print_string prints a string and returns its length", P('ft_print_string("hello")', "hello")),
    T("NULL prints (null)", P("ft_print_string(NULL)", "(null)")),
    T("an empty string prints nothing", P('ft_print_string("")', "")),
  ],
  ft_print_numbers: [
    T("zero, positive, negative", [P("ft_print_number(0)", "%d", "0"), P("ft_print_number(42)", "%d", "42"), P("ft_print_number(-42)", "%d", "-42")].join("\n")),
    T("INT_MIN and INT_MAX", [P("ft_print_number(INT_MIN)", "%d", "INT_MIN"), P("ft_print_number(INT_MAX)", "%d", "INT_MAX")].join("\n")),
    T("unsigned: 0 and UINT_MAX", [P("ft_print_unsigned(0)", "%u", "0"), P("ft_print_unsigned(4294967295U)", "%u", "4294967295U")].join("\n")),
  ],
  ft_print_hex: [
    T("lower-case hex", [P("ft_print_hex(255, 'x')", "%x", "255"), P("ft_print_hex(0, 'x')", "%x", "0"), P("ft_print_hex(4294967295U, 'x')", "%x", "4294967295U")].join("\n")),
    T("upper-case hex", P("ft_print_hex(3054, 'X')", "%X", "3054")),
    T("a pointer prints 0x and its address", `int\tx;\n\n${P("ft_print_pointer(&x)", "%p", "&x")}`),
    T("a NULL pointer", P("ft_print_pointer(NULL)", "%p", "NULL")),
  ],
  ft_printf: [
    T("plain text and %%", [P('ft_printf("hello, 42!")', "hello, 42!"), P('ft_printf("100%%")', "100%%")].join("\n")),
    T("%c and %s", [P('ft_printf("[%c] [%s]", \'z\', "abc")', "[%c] [%s]", "'z'", '"abc"'), P('ft_printf("%s", NULL)', "%s", "NULL")].join("\n")),
    T("%d and %i", [P('ft_printf("%d %i %d", 0, -42, INT_MIN)', "%d %i %d", "0", "-42", "INT_MIN"), P('ft_printf("%d", INT_MAX)', "%d", "INT_MAX")].join("\n")),
    T("%u, %x and %X", [P('ft_printf("%u %x %X", -1, 255, 255)', "%u %x %X", "-1", "255", "255"), P('ft_printf("%x", 0)', "%x", "0")].join("\n")),
    T("%p", `int\tx;\n\n${P('ft_printf("%p", &x)', "%p", "&x")}\n${P('ft_printf("%p", NULL)', "%p", "NULL")}`),
    T("all conversions in one format", P('ft_printf("%c%s%d%i%u%x%X%%", \'a\', "b", 1, 2, 3, 10, 11)', "%c%s%d%i%u%x%X%%", "'a'", '"b"', "1", "2", "3", "10", "11")),
  ],
  get_next_line_utils: [
    UT("gnl_clear frees everything and returns NULL", H(`t_gnl\ts;

      s.buffer = malloc(4);
      s.line = malloc(4);
      s.start = 1;
      s.end = 2;
      s.length = 3;
      s.capacity = 4;
      __expect_ptr(gnl_clear(&s), 0, "gnl_clear(&s)");
      __expect_ptr(s.buffer, 0, "s.buffer after");
      __expect_ptr(s.line, 0, "s.line after");
      __expect_int(s.start + s.end + s.length + s.capacity, 0, "start + end + length + capacity after");`)),
    UT("gnl_fill reads BUFFER_SIZE bytes, then 0 at the end (BUFFER_SIZE=3)", H(`t_gnl\ts;
      int\t\tfd;

      empty(&s);
      __mkfile("t.txt", "hello");
      fd = open("t.txt", O_RDONLY);
      __expect_int(gnl_fill(fd, &s), 1, "first gnl_fill");
      __expect_int(s.end, 3, "s.end after reading hel");
      __expect_int(s.buffer[0], 'h', "s.buffer[0]");
      __expect_int(gnl_fill(fd, &s), 1, "second gnl_fill");
      __expect_int(s.end, 2, "s.end after reading lo");
      __expect_int(gnl_fill(fd, &s), 0, "gnl_fill at the end of the file");
      __expect_ptr(s.buffer, 0, "s.buffer at the end");
      close(fd);`), { defines: { BUFFER_SIZE: "3" } }),
    UT("gnl_grow makes room and keeps the bytes", H(`t_gnl\ts;

      empty(&s);
      __expect_int(gnl_grow(&s, 5), 1, "gnl_grow(&s, 5) on an empty line");
      __expect_int(s.capacity >= 6, 1, "capacity is at least 6");
      s.line[0] = 'a';
      s.line[1] = 'b';
      s.length = 2;
      __expect_int(gnl_grow(&s, 10), 1, "gnl_grow(&s, 10)");
      __expect_int(s.capacity >= 13, 1, "capacity is at least 13");
      __expect_int(s.line[0] == 'a' && s.line[1] == 'b', 1, "the line still starts with ab");
      free(s.line);`)),
    UT("gnl_grow returns 0 when malloc fails", H(`t_gnl\ts;

      empty(&s);
      __fail_malloc_after(1);
      __expect_int(gnl_grow(&s, 5), 0, "gnl_grow with malloc failing");
      __expect_fail_hit("gnl_grow");`)),
    UT("gnl_append takes bytes up to the newline", H(`t_gnl\ts;

      empty(&s);
      s.buffer = strdup("ab\\ncd");
      s.end = 5;
      __expect_int(gnl_append(&s), 1, "gnl_append stops after the newline");
      __expect_str(s.line, "ab\\n", "s.line");
      __expect_int(s.start, 3, "s.start");
      __expect_int(gnl_append(&s), 0, "gnl_append without a newline");
      __expect_str(s.line, "ab\\ncd", "s.line");
      free(s.buffer);
      free(s.line);`)),
    UT("gnl_result hands over the line", H(`t_gnl\ts;
      char\t*line;

      empty(&s);
      s.line = strdup("x\\n");
      s.length = 2;
      s.capacity = 3;
      s.buffer = malloc(4);
      s.start = 4;
      s.end = 4;
      line = gnl_result(&s);
      __expect_str(line, "x\\n", "the returned line");
      __expect_ptr(s.line, 0, "s.line after");
      __expect_int(s.length, 0, "s.length after");
      __expect_ptr(s.buffer, 0, "s.buffer, freed once used up");
      free(line);`)),
  ],
  get_next_line: [
    gnlFile("two lines", "ab\ncd\n", ["ab\n", "cd\n"], 42),
    gnlFile("last line without a newline", "one\ntwo", ["one\n", "two"], 42),
    gnlFile("empty file", "", [], 42),
    gnlFile("one byte at a time", "hello\nworld\n", ["hello\n", "world\n"], 1),
    gnlFile("line longer than the buffer", "abcdefghij\nk\n", ["abcdefghij\n", "k\n"], 3),
    gnlFile("empty lines", "\n\nx\n", ["\n", "\n", "x\n"], 2),
    gnlFile("buffer bigger than the file", "a\nb", ["a\n", "b"], 9999),
    T("reads standard input (BUFFER_SIZE=4)", `char\t*l;\n\n__set_stdin("in1\\nin2");\nl = get_next_line(0);\n__expect_str(l, "in1\\n", "line 1 of stdin");\nfree(l);\nl = get_next_line(0);\n__expect_str(l, "in2", "line 2 of stdin");\nfree(l);\n__expect_ptr(get_next_line(0), 0, "end of stdin");`, "", { defines: { BUFFER_SIZE: "4" } }),
    T("bad file descriptors give NULL (BUFFER_SIZE=42)", `__expect_ptr(get_next_line(-1), 0, "get_next_line(-1)");\n__expect_ptr(get_next_line(42), 0, "get_next_line(42), never opened");`, "", { defines: { BUFFER_SIZE: "42" } }),
    T("malloc failing gives NULL without leaks (BUFFER_SIZE=42)", `int\tfd;\n\n__mkfile("t.txt", "ab\\ncd\\n");\nfd = open("t.txt", O_RDONLY);\n__fail_malloc_after(1);\n__expect_ptr(get_next_line(fd), 0, "get_next_line with malloc failing");\n__expect_fail_hit("get_next_line");\nclose(fd);`, "", { defines: { BUFFER_SIZE: "42" } }),
  ],
  get_next_line_bonus: [
    gnlFile("one file still works", "ab\ncd", ["ab\n", "cd"], 42),
    T("two files at once (BUFFER_SIZE=42)", `int\t\ta;\nint\t\tb;\nchar\t*l;\n\n__mkfile("a.txt", "a1\\na2\\n");\n__mkfile("b.txt", "b1\\nb2\\n");\na = open("a.txt", O_RDONLY);\nb = open("b.txt", O_RDONLY);\nl = get_next_line(a);\n__expect_str(l, "a1\\n", "first line of a");\nfree(l);\nl = get_next_line(b);\n__expect_str(l, "b1\\n", "first line of b");\nfree(l);\nl = get_next_line(a);\n__expect_str(l, "a2\\n", "second line of a");\nfree(l);\nl = get_next_line(b);\n__expect_str(l, "b2\\n", "second line of b");\nfree(l);\n__expect_ptr(get_next_line(a), 0, "end of a");\n__expect_ptr(get_next_line(b), 0, "end of b");\nclose(a);\nclose(b);`, "", { defines: { BUFFER_SIZE: "42" } }),
    T("three files in turns, one byte at a time (BUFFER_SIZE=1)", `int\t\tfd[3];\nint\t\tk;\nchar\t*l;\n\n__mkfile("a.txt", "A\\n");\n__mkfile("b.txt", "B\\n");\n__mkfile("c.txt", "C\\n");\nfd[0] = open("a.txt", O_RDONLY);\nfd[1] = open("b.txt", O_RDONLY);\nfd[2] = open("c.txt", O_RDONLY);\nk = 0;\nwhile (k < 3)\n{\nl = get_next_line(fd[k]);\n__expect_int(l != NULL && l[0] == 'A' + k, 1, "a line from each file");\nfree(l);\nk++;\n}\nk = 0;\nwhile (k < 3)\n{\n__expect_ptr(get_next_line(fd[k]), 0, "then the end of each file");\nclose(fd[k]);\nk++;\n}`, "", { defines: { BUFFER_SIZE: "1" } }),
  ],
};

/* ---------------- exercises ---------------- */

export const EX_MORE = {
  "ft_printf.h": {
    kind: "header",
    file: "ft_printf.h",
    part: "files",
    goal: "Write ft_printf's header: an include guard, stdarg.h, and the prototypes of ft_printf and its helpers.",
    concepts: ["include guard", "prototypes", "stdarg.h"],
    hints: ["Your helpers live in several .c files but call each other. How does one file learn that a function in another file exists?", "Every .c file of the project includes this header, so put one prototype per helper in it, plus stdarg.h for the variadic tools, inside an include guard."],
    solution: String.raw`#ifndef FT_PRINTF_H
# define FT_PRINTF_H

//[[ the variadic tools
//?? va_list, va_start, va_arg and va_end come from stdarg.h.
# include <stdarg.h>
//]]

//[[ the prototypes
//?? ft_printf itself, then one helper per kind of output: a character, a string, a signed number, an unsigned number, a hex number and a pointer.
int	ft_printf(const char *format, ...);
int	ft_print_char(char c);
int	ft_print_string(const char *str);
int	ft_print_number(int number);
int	ft_print_unsigned(unsigned int number);
int	ft_print_hex(unsigned long long number, char format);
int	ft_print_pointer(void *pointer);
//]]

#endif`,
  },
  "ft_print_chars": {
    file: "ft_print_chars.c",
    part: "pf",
    fns: ["ft_print_char", "ft_print_string"],
    goal: "Print one character, and a whole string, and return how many characters were written. A NULL string prints (null), like printf.",
    concepts: ["write", "return counts", "NULL"],
    hints: ["ft_printf must return how many characters it printed. If every helper returns its own count, what is left for ft_printf to do?", "Printing one character always prints 1, or fails with -1 when write fails. A string is its characters one by one; printf prints the six characters (null) for a NULL string."],
    solution: String.raw`#include "ft_printf.h"
#include <unistd.h>

int	ft_print_char(char c)
{
	//[[ write one byte and count it
	//?? Write the character to the standard output. If write fails, report -1; otherwise 1 character was printed.
	if (write(1, {{&c}}, 1) != 1)
		return (-1);
	return (1);
	//]]
}

int	ft_print_string(const char *str)
{
	int	count;
	int	printed;

	//[[ NULL prints (null)
	//?? printf prints the six characters (null) for a NULL string, so print that instead.
	if (!str)
		str = {{"(null)"}};
	//]]
	//[[ print each character, counting
	//?? Print the characters one by one. If one fails, report -1. Otherwise return how many were printed.
	count = 0;
	while (str[count])
	{
		printed = {{ft_print_char(str[count])}};
		if (printed < 0)
			return (-1);
		count++;
	}
	return (count);
	//]]
}`,
  },
  "ft_print_numbers": {
    file: "ft_print_numbers.c",
    part: "pf",
    fns: ["ft_print_number", "ft_print_unsigned"],
    goal: "Print an int in decimal (%d, %i) and an unsigned int (%u), returning how many characters were written. INT_MIN must work.",
    concepts: ["recursion", "INT_MIN", "return counts"],
    hints: ["To print 42 you need '4' before '2'. Which call could print everything except the last digit?", "Calling a helper with n / 10 prints the higher digits first; adding up what each call returns gives the total. Switch to a long first, because -INT_MIN does not fit in an int. The unsigned case is the same without a sign."],
    solution: String.raw`#include "ft_printf.h"

static int	ft_print_positive(unsigned long number)
{
	int	count;
	int	printed;

	//[[ print the higher digits first
	//?? If the number has more than one digit, print number / 10 first (the function calls itself) and count what it printed.
	count = 0;
	if (number >= 10)
	{
		printed = ft_print_positive({{number / 10}});
		if (printed < 0)
			return (-1);
		count += printed;
	}
	//]]
	//[[ print the last digit
	//?? Print the last digit as a character and return the total count.
	printed = ft_print_char({{(number % 10) + '0'}});
	if (printed < 0)
		return (-1);
	return (count + printed);
	//]]
}

int	ft_print_number(int number)
{
	long	value;
	int		count;
	int		printed;

	//[[ a long, so INT_MIN can turn positive
	//?? Copy the int into a long. -2147483648 has no positive int, but it fits in a long.
	value = {{number}};
	count = 0;
	//]]
	//[[ print the sign
	//?? If the value is negative, print '-', count it, and continue with the positive value.
	if (value < 0)
	{
		printed = ft_print_char('-');
		if (printed < 0)
			return (-1);
		count += printed;
		value = {{-value}};
	}
	//]]
	//[[ print the digits
	//?? Print the positive value with the helper above and add its count.
	printed = {{ft_print_positive(value)}};
	if (printed < 0)
		return (-1);
	return (count + printed);
	//]]
}

int	ft_print_unsigned(unsigned int number)
{
	//[[ same digits, no sign
	//?? An unsigned number never has a sign: the helper prints it directly.
	return ({{ft_print_positive(number)}});
	//]]
}`,
  },
  "ft_print_hex": {
    file: "ft_print_hex.c",
    part: "pf",
    fns: ["ft_print_hex", "ft_print_pointer"],
    goal: "Print a number in hexadecimal, lower or upper case (%x, %X), and a pointer as 0x followed by its address (%p). A NULL pointer prints (nil).",
    concepts: ["base 16", "addresses", "recursion"],
    hints: ["Decimal divides by 10 and uses the digits 0 to 9. What changes for base 16, and where do the letters come from?", "Keep a string of the 16 digits, lower or upper case, and pick digit number % 16 after printing number / 16. An address is just a number: print 0x, then the address in lower-case hex."],
    solution: String.raw`#include "ft_printf.h"

int	ft_print_hex(unsigned long long number, char format)
{
	char	*base;
	int		count;
	int		printed;

	//[[ pick the digits
	//?? Upper-case X uses the digits 0 to 9 then A to F; lower-case x uses a to f.
	if (format == {{'X'}})
		base = "0123456789ABCDEF";
	else
		base = "0123456789abcdef";
	//]]
	//[[ print the higher digits first
	//?? If the number has more than one hex digit, print number / 16 first.
	count = 0;
	if (number >= 16)
	{
		printed = ft_print_hex({{number / 16}}, format);
		if (printed < 0)
			return (-1);
		count += printed;
	}
	//]]
	//[[ print the last digit
	//?? Print the digit for number % 16 and return the total.
	printed = ft_print_char({{base[number % 16]}});
	if (printed < 0)
		return (-1);
	return (count + printed);
	//]]
}

int	ft_print_pointer(void *pointer)
{
	int	count;
	int	printed;

	//[[ NULL prints (nil)
	//?? On Linux, printf prints (nil) for a NULL pointer.
	if (!pointer)
		return (ft_print_string({{"(nil)"}}));
	//]]
	//[[ prefix, then the address in hex
	//?? Print 0x, then the address as a lower-case hex number, and return both counts added.
	count = ft_print_string("0x");
	if (count < 0)
		return (-1);
	printed = ft_print_hex({{(unsigned long)pointer}}, 'x');
	if (printed < 0)
		return (-1);
	return (count + printed);
	//]]
}`,
  },
  "ft_printf": {
    file: "ft_printf.c",
    part: "pf",
    fns: ["ft_printf"],
    goal: "Recode printf for the conversions c s p d i u x X %, returning the number of characters printed.",
    concepts: ["va_list", "variadic functions", "dispatch"],
    hints: ["Watch the ... row in the memory view as ft_printf runs. What does each va_arg take, and how does it know which argument is next?", "va_start points a va_list at the first extra argument, and each va_arg takes the next one with the type you name. Walk the format: print normal characters, and after % pick the helper for that letter. Pass the address of your va_list to a helper so it shares your position in the arguments."],
    solution: String.raw`#include "ft_printf.h"

static int	ft_print_format(char format, va_list *args)
{
	//[[ one conversion
	//?? Look at the letter after %. Take the next argument with the type that letter needs and print it with the matching helper. %% prints a percent sign.
	if (format == 'c')
		return (ft_print_char({{va_arg(*args, int)}}));
	if (format == 's')
		return (ft_print_string(va_arg(*args, char *)));
	if (format == 'p')
		return (ft_print_pointer(va_arg(*args, void *)));
	if (format == 'd' || format == 'i')
		return (ft_print_number(va_arg(*args, int)));
	if (format == 'u')
		return (ft_print_unsigned(va_arg(*args, unsigned int)));
	if (format == 'x' || format == 'X')
		return (ft_print_hex(va_arg(*args, unsigned int), format));
	if (format == '%')
		return (ft_print_char('%'));
	return (0);
	//]]
}

int	ft_printf(const char *format, ...)
{
	va_list	args;
	int		count;
	int		printed;

	//[[ no format, no output
	//?? A NULL format is an error: return -1.
	if (!format)
		return (-1);
	//]]
	//[[ start reading the ... arguments
	//?? Open the list of extra arguments, which starts after format, and set both counters to 0.
	{{va_start(args, format)}};
	count = 0;
	printed = 0;
	//]]
	//[[ walk the format
	//?? Plain characters are printed as they are. A % with a letter after it is one conversion. Stop early if a write fails.
	while (*format && printed >= 0)
	{
		if (*format == '%' && format[1])
			printed = ft_print_format({{*(++format)}}, &args);
		else
			printed = ft_print_char(*format);
		if (printed >= 0)
			count += printed;
		format++;
	}
	//]]
	//[[ close and report
	//?? Close the argument list. If a write failed, return -1; otherwise the number of characters printed.
	va_end(args);
	if (printed < 0)
		return (-1);
	return ({{count}});
	//]]
}`,
  },
  "ft_printf:Makefile": {
    kind: "make",
    file: "Makefile",
    part: "files",
    comment: "#",
    goal: "Write the Makefile that builds libftprintf.a: the rules $(NAME), all, clean, fclean and re, compiling with cc -Wall -Wextra -Werror, without relinking.",
    concepts: ["make", "rules", "relinking"],
    hints: ["Run make twice in your head. Why should the second run do nothing, and what must the library depend on for that to happen?", "Make the library depend on the object files, and each object on its .c file. Then make only rebuilds what changed. The Output panel shows what your make would run."],
    solution: String.raw`//[[ the name and the tools
//?? The library is libftprintf.a. Compile with cc and the three warning flags, build the archive with ar rcs, and remove files with rm -f.
NAME = libftprintf.a

CC = cc
CFLAGS = {{-Wall -Wextra -Werror}}
AR = ar rcs
RM = rm -f
//]]

//[[ the sources and their objects
//?? List every .c file by name, then derive the object names by swapping .c for .o.
SRCS = ft_printf.c ft_print_chars.c ft_print_numbers.c ft_print_hex.c
OBJS = {{$(SRCS:.c=.o)}}
//]]

//[[ the default rule and the library
//?? all builds the library. The library depends on every object, so it is only rebuilt when one of them changed.
all: $(NAME)

$(NAME): {{$(OBJS)}}
	$(AR) $(NAME) $(OBJS)
//]]

//[[ compiling one object
//?? Each .o is made from its .c (and the header) with the compiler and the flags.
%.o: %.c ft_printf.h
	$(CC) $(CFLAGS) -c {{$<}} -o $@
//]]

//[[ cleaning up
//?? clean removes the objects, fclean also removes the library, re does fclean then all. List these rule names in .PHONY.
clean:
	$(RM) $(OBJS)

fclean: clean
	$(RM) $(NAME)

re: {{fclean all}}

.PHONY: all clean fclean re
//]]`,
  },
  "get_next_line.h": {
    kind: "header",
    file: "get_next_line.h",
    part: "files",
    goal: "Write get_next_line's header: an include guard, a default BUFFER_SIZE, the state kept between calls, and the prototypes.",
    concepts: ["include guard", "BUFFER_SIZE", "struct"],
    hints: ["The subject compiles your code with -D BUFFER_SIZE=n, but sometimes without it. How can the header give a default only when none was given?", "Check whether BUFFER_SIZE is defined and define it as 42 only if it is not. Then describe the state one call leaves for the next: the read buffer with its start and end, and the line being built with its length and capacity."],
    solution: String.raw`#ifndef GET_NEXT_LINE_H
# define GET_NEXT_LINE_H

//[[ the system headers it needs
//?? size_t comes from stddef.h, read from unistd.h.
# include <stddef.h>
# include <unistd.h>
//]]

//[[ a default BUFFER_SIZE
//?? If the compiler was not given -D BUFFER_SIZE=n, use 42.
# ifndef BUFFER_SIZE
#  define BUFFER_SIZE {{42}}
# endif
//]]

//[[ the state kept between calls
//?? One struct holds the read buffer with its start and end, and the line being built with its length and capacity.
typedef struct s_gnl
{
	char	*buffer;
	char	*line;
	size_t	start;
	size_t	end;
	size_t	length;
	{{size_t	capacity;}}
}	t_gnl;
//]]

//[[ the prototypes
//?? get_next_line, then the five helpers that work on the state.
char	*get_next_line(int fd);
char	*gnl_clear(t_gnl *state);
int		gnl_fill(int fd, t_gnl *state);
int		gnl_grow(t_gnl *state, size_t extra);
int		gnl_append(t_gnl *state);
char	*gnl_result(t_gnl *state);
//]]

#endif`,
  },
  "get_next_line_utils": {
    file: "get_next_line_utils.c",
    part: "gnl",
    fns: ["gnl_clear", "gnl_fill", "gnl_grow", "gnl_append", "gnl_result"],
    goal: "The five helpers that work on the state: free it all, refill the read buffer, grow the line, append buffer bytes to the line, and hand the finished line over.",
    concepts: ["struct state", "growing a buffer", "read()"],
    hints: ["Step through gnl_append in the memory view. Which bytes move from the buffer to the line, and when does it stop?", "Each helper does one job on the state. Growing allocates a bigger line and copies the old bytes over; appending takes bytes until just after a newline; handing over gives the line away and forgets it."],
    solution: String.raw`#include "get_next_line.h"
#include <stdlib.h>
#include <unistd.h>

char	*gnl_clear(t_gnl *state)
{
	//[[ free and forget everything
	//?? Free the buffer and the line, set both pointers to NULL and every counter to 0, and return NULL so callers can return it directly.
	free(state->buffer);
	free(state->line);
	{{state->buffer = NULL;}}
	state->line = NULL;
	state->start = 0;
	state->end = 0;
	state->length = 0;
	state->capacity = 0;
	return (NULL);
	//]]
}

int	gnl_fill(int fd, t_gnl *state)
{
	ssize_t	bytes;

	//[[ refuse a bad BUFFER_SIZE
	//?? A BUFFER_SIZE of 0 or less can never be read into.
	if (BUFFER_SIZE <= 0)
		return (-1);
	//]]
	//[[ a buffer, made once
	//?? Allocate BUFFER_SIZE bytes the first time; if that fails, report -1.
	if (!state->buffer)
		state->buffer = {{malloc((size_t)BUFFER_SIZE)}};
	if (!state->buffer)
		return (-1);
	//]]
	//[[ read, and let go at the end
	//?? Read up to BUFFER_SIZE bytes. On 0 (end of the file) or -1 (an error), free the buffer and pass that number on.
	bytes = {{read(fd, state->buffer, BUFFER_SIZE)}};
	if (bytes <= 0)
	{
		free(state->buffer);
		state->buffer = NULL;
		return ((int)bytes);
	}
	//]]
	//[[ mark what was read
	//?? The new bytes run from 0 to the count read. Report 1.
	state->start = 0;
	state->end = {{(size_t)bytes}};
	return (1);
	//]]
}

int	gnl_grow(t_gnl *state, size_t extra)
{
	char	*grown;
	size_t	capacity;
	size_t	i;

	//[[ refuse a size that overflows
	//?? If length + extra + 1 would not fit in a size_t, give up.
	if (extra > (size_t)-1 - state->length - 1)
		return (0);
	//]]
	//[[ enough room already?
	//?? The line needs length + extra + 1 bytes. If capacity already covers that, there is nothing to do.
	capacity = {{state->length + extra + 1}};
	if (state->capacity >= capacity)
		return (1);
	//]]
	//[[ double when that is bigger
	//?? Growing to twice the old capacity keeps the number of copies small.
	if (state->capacity <= (size_t)-1 / 2 && {{state->capacity * 2 > capacity}})
		capacity = state->capacity * 2;
	//]]
	//[[ allocate and copy what you have
	//?? Allocate the new capacity, copy the bytes already in the line, free the old line and keep the new one.
	grown = malloc(capacity);
	if (!grown)
		return (0);
	i = 0;
	while (i < state->length)
	{
		{{grown[i] = state->line[i];}}
		i++;
	}
	free(state->line);
	state->line = grown;
	state->capacity = capacity;
	return (1);
	//]]
}

int	gnl_append(t_gnl *state)
{
	size_t	amount;
	size_t	i;

	//[[ how much to take
	//?? Count bytes from start towards end, stopping just after a newline.
	amount = 0;
	while (state->start + amount < state->end)
	{
		amount++;
		if (state->buffer[state->start + amount - 1] == '\n')
			{{break ;}}
	}
	//]]
	//[[ make room
	//?? Make sure the line can hold that many more bytes plus a terminator.
	if (!{{gnl_grow(state, amount)}})
		return (-1);
	//]]
	//[[ copy them and terminate
	//?? Copy those bytes to the end of the line, move start past them and terminate the line.
	i = 0;
	while (i < amount)
		state->line[state->length++] = state->buffer[state->start + i++];
	{{state->start += amount;}}
	state->line[state->length] = '\0';
	//]]
	//[[ did a line end?
	//?? If the last byte copied is a newline, the line is complete: 1. Otherwise 0.
	if (state->line[state->length - 1] == {{'\n'}})
		return (1);
	return (0);
	//]]
}

char	*gnl_result(t_gnl *state)
{
	char	*line;

	//[[ hand over the line
	//?? Give the line to the caller and forget it: the state no longer owns it.
	line = state->line;
	{{state->line = NULL;}}
	state->length = 0;
	state->capacity = 0;
	//]]
	//[[ drop a used-up buffer
	//?? If every byte of the buffer was used, free it and reset its positions.
	if (state->start == state->end)
	{
		{{free(state->buffer);}}
		state->buffer = NULL;
		state->start = 0;
		state->end = 0;
	}
	//]]
	return (line);
}`,
  },
  "get_next_line": {
    file: "get_next_line.c",
    part: "gnl",
    fns: ["get_next_line"],
    goal: "Return the next line read from fd (newline included), or NULL at the end or on error. A static state keeps the unread bytes between calls.",
    concepts: ["static", "read()", "BUFFER_SIZE"],
    hints: ["Step through two calls and watch the static memory box. What is still there when the second call starts, and why is that needed?", "read() hands you BUFFER_SIZE bytes at a time, which can stop in the middle of a line or include the next one. Loop: refill the buffer when it is used up, append its bytes to the line, and return as soon as a newline went in or the file ended."],
    solution: String.raw`#include "get_next_line.h"
#include <unistd.h>

char	*get_next_line(int fd)
{
	static t_gnl	state;
	int				status;

	//[[ reject impossible requests
	//?? A negative fd or a BUFFER_SIZE of 0 or less can never give a line: clean up the state.
	if (fd < 0 || BUFFER_SIZE <= 0)
		return ({{gnl_clear(&state)}});
	//]]
	//[[ read and append until a line is complete
	//?? Loop: when the buffer is used up, refill it (an error clears everything; at the end of the file, return what is left). Then append buffer bytes to the line; once a newline went in, return the line.
	while (1)
	{
		if (state.start == state.end)
		{
			status = {{gnl_fill(fd, &state)}};
			if (status < 0)
				return (gnl_clear(&state));
			if (status == 0)
				return (gnl_result(&state));
		}
		status = gnl_append(&state);
		if (status < 0)
			return (gnl_clear(&state));
		if (status > 0)
			return (gnl_result(&state));
	}
	//]]
}`,
  },
  "get_next_line_bonus.h": {
    kind: "header",
    file: "get_next_line_bonus.h",
    part: "gnlb",
    goal: "The bonus header: the same as get_next_line.h, but each state also remembers its fd and the next state, so several files can be read at once.",
    concepts: ["linked list", "include guard"],
    hints: ["One static state remembers one file. What would you need to remember several files at once?", "Give the state two more fields, its fd and a pointer to the next state, and keep a list of states: one per open file."],
    solution: String.raw`#ifndef GET_NEXT_LINE_BONUS_H
# define GET_NEXT_LINE_BONUS_H

//[[ the system headers it needs
//?? size_t comes from stddef.h, read from unistd.h.
# include <stddef.h>
# include <unistd.h>
//]]

//[[ a default BUFFER_SIZE
//?? If the compiler was not given -D BUFFER_SIZE=n, use 42.
# ifndef BUFFER_SIZE
#  define BUFFER_SIZE {{42}}
# endif
//]]

//[[ the state kept between calls
//?? One struct holds the read buffer with its start and end, and the line being built with its length and capacity. For several files at once, each state also knows its fd and the next state.
typedef struct s_gnl
{
	char			*buffer;
	char			*line;
	size_t			start;
	size_t			end;
	size_t			length;
	{{size_t			capacity;}}
	int				fd;
	struct s_gnl	*next;
}	t_gnl;
//]]

//[[ the prototypes
//?? get_next_line, then the five helpers that work on the state.
char	*get_next_line(int fd);
char	*gnl_clear(t_gnl *state);
int		gnl_fill(int fd, t_gnl *state);
int		gnl_grow(t_gnl *state, size_t extra);
int		gnl_append(t_gnl *state);
char	*gnl_result(t_gnl *state);
//]]

#endif`,
  },
  "get_next_line_bonus": {
    file: "get_next_line_bonus.c",
    part: "gnlb",
    fns: ["get_next_line"],
    headerAlias: {"get_next_line.h": "get_next_line_bonus.h"},
    goal: "Read several files at once: one state per fd, kept in a static linked list. Your utils are reused as get_next_line_utils_bonus.c.",
    concepts: ["linked list", "static", "many fds"],
    hints: ["Read a line from file a, then from file b, then from a again. What must survive for a while b is being read?", "Keep a static list of states, one per fd. Find the state of this fd (or add one), run the mandatory loop on it, and remove the state when its file is finished."],
    solution: String.raw`#include "get_next_line_bonus.h"
#include <stdlib.h>

static t_gnl	**gnl_find(t_gnl **states, int fd)
{
	//[[ find the state of this fd
	//?? Walk the list of states until one has this fd.
	while (*states && {{(*states)->fd != fd}})
		states = &(*states)->next;
	//]]
	//[[ or add a fresh one
	//?? At the end of the list, allocate a new state with everything empty and this fd.
	if (!*states)
	{
		*states = malloc(sizeof(t_gnl));
		if (!*states)
			return (NULL);
		(*states)->buffer = NULL;
		(*states)->line = NULL;
		(*states)->start = 0;
		(*states)->end = 0;
		(*states)->length = 0;
		(*states)->capacity = 0;
		{{(*states)->fd = fd;}}
		(*states)->next = NULL;
	}
	//]]
	return (states);
}

static void	gnl_remove(t_gnl **slot)
{
	t_gnl	*state;

	//[[ unlink and free one state
	//?? Point the slot past this state, free what it holds, then the state itself.
	state = *slot;
	*slot = {{state->next}};
	gnl_clear(state);
	free(state);
	//]]
}

static char	*gnl_read(int fd, t_gnl *state)
{
	int	status;

	//[[ the mandatory loop, for one state
	//?? The same loop as the mandatory get_next_line, working on the state of this fd.
	while (1)
	{
		if (state->start == state->end)
		{
			status = {{gnl_fill(fd, state)}};
			if (status < 0)
				return (gnl_clear(state));
			if (status == 0)
				return (gnl_result(state));
		}
		status = gnl_append(state);
		if (status < 0)
			return (gnl_clear(state));
		if (status > 0)
			return (gnl_result(state));
	}
	//]]
}

char	*get_next_line(int fd)
{
	static t_gnl	*states;
	t_gnl			**slot;
	char			*line;

	//[[ reject impossible requests
	//?? A negative fd or a BUFFER_SIZE of 0 or less can never give a line.
	if (fd < 0 || BUFFER_SIZE <= 0)
		return (NULL);
	//]]
	//[[ the state for this fd
	//?? Find or create the state for fd; give up if that fails.
	slot = {{gnl_find(&states, fd)}};
	if (!slot)
		return (NULL);
	//]]
	//[[ read a line, drop finished states
	//?? Read the next line for this fd. If its buffer is gone (end of the file or an error), remove the state from the list.
	line = gnl_read(fd, *slot);
	if (!(*slot)->buffer)
		{{gnl_remove(slot)}};
	return (line);
	//]]
}`,
  },
};
