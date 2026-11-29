// One exercise per libft function (subject v19.3), ordered from easy to hard.
//
// Each `solution` is a Norm-style reference implementation with hidden blocks:
//   //[[ purpose        starts a block (what this step achieves)
//   //?? pseudo-step    plain-language description of the step, no C
//   ...code...          the block's code; {{x}} marks a blank for reveal step 3
//   //]]                ends the block
// Blocks must hold complete statements, so the starter still compiles after
// any subset of them is filled in. See blocks.js for how they are expanded.

import { EX_MORE, ORDERS, PACK_PARTS } from "./packs.js";
import { EX_PS, ORDER_PS, PS_PARTS } from "./pushswap-pack.js";

export const PARTS = { files: "Project files", 1: "Part 1 · libc", 2: "Part 2 · additional", 3: "Bonus · lists", ...PACK_PARTS, ...PS_PARTS };

export const ORDER = [
  "ft_isalpha", "ft_isdigit", "ft_isalnum", "ft_isascii", "ft_isprint", "ft_toupper", "ft_tolower",
  "ft_strlen", "ft_memset", "ft_bzero", "ft_memcpy", "ft_memmove", "ft_memchr", "ft_memcmp",
  "ft_strchr", "ft_strrchr", "ft_strncmp", "ft_strlcpy", "ft_strlcat", "ft_strnstr", "ft_atoi",
  "ft_calloc", "ft_strdup",
  "ft_putchar_fd", "ft_putstr_fd", "ft_putendl_fd", "ft_putnbr_fd", "ft_substr", "ft_strjoin",
  "ft_strtrim", "ft_strmapi", "ft_striteri", "ft_itoa", "ft_split",
  "ft_lstnew", "ft_lstadd_front", "ft_lstsize", "ft_lstlast", "ft_lstadd_back", "ft_lstdelone",
  "ft_lstclear", "ft_lstiter", "ft_lstmap",
];

export const EX = {
  "libft.h": {
    kind: "header",
    file: "libft.h",
    part: "files",
    goal: "Write the header every libft file includes: an include guard, the system headers, the t_list type and the prototypes of all 43 functions.",
    concepts: ["include guard", "prototypes", "typedef"],
    hints: ["What would go wrong if two of your files included the same header and it defined a type? How could a header notice that it was already included?", "Wrap the whole file in an include guard: check that a name is not defined yet, define it, and close the check at the very end. Inside, write each prototype from the subject on its own line, aligned with tabs."],
    solution: String.raw`#ifndef LIBFT_H
# define LIBFT_H

//[[ the system headers it needs
//?? size_t comes from stddef.h, malloc and free from stdlib.h, write from unistd.h.
# include <stddef.h>
# include <stdlib.h>
# include <unistd.h>
//]]

//[[ the list node type
//?? A node holds a pointer to its content and a pointer to the next node. Name the struct s_list and the type t_list.
typedef struct s_list
{
	void			*content;
	{{struct s_list	*next;}}
}	t_list;
//]]

//[[ Part 1 prototypes
//?? One line per function of Part 1, copied from the subject: from ft_isalpha to ft_strdup.
int				ft_isalpha(int c);
int				ft_isdigit(int c);
int				ft_isalnum(int c);
int				ft_isascii(int c);
int				ft_isprint(int c);
size_t			ft_strlen(const char *s);
void			*ft_memset(void *s, int c, size_t n);
void			ft_bzero(void *s, size_t n);
void			*ft_memcpy(void *dst, const void *src, size_t n);
void			*ft_memmove(void *dst, const void *src, size_t len);
size_t			ft_strlcpy(char *dst, const char *src, size_t dstsize);
size_t			ft_strlcat(char *dst, const char *src, size_t dstsize);
int				ft_toupper(int c);
int				ft_tolower(int c);
char			*ft_strchr(const char *s, int c);
char			*ft_strrchr(const char *s, int c);
int				ft_strncmp(const char *s1, const char *s2, size_t n);
void			*ft_memchr(const void *s, int c, size_t n);
int				ft_memcmp(const void *s1, const void *s2, size_t n);
char			*ft_strnstr(const char *big, const char *little, size_t len);
int				ft_atoi(const char *nptr);
void			*ft_calloc(size_t nmemb, size_t size);
char			*ft_strdup(const char *s);
//]]
//[[ Part 2 prototypes
//?? One line per function of Part 2: from ft_substr to ft_putnbr_fd.
char			*ft_substr(char const *s, unsigned int start, size_t len);
char			*ft_strjoin(char const *s1, char const *s2);
char			*ft_strtrim(char const *s1, char const *set);
char			**ft_split(char const *s, char c);
char			*ft_itoa(int n);
char			*ft_strmapi(char const *s, char (*f)(unsigned int, char));
void			ft_striteri(char *s, void (*f)(unsigned int, char *));
void			ft_putchar_fd(char c, int fd);
void			ft_putstr_fd(char *s, int fd);
void			ft_putendl_fd(char *s, int fd);
void			ft_putnbr_fd(int n, int fd);
//]]
//[[ bonus prototypes
//?? One line per list function: from ft_lstnew to ft_lstmap.
t_list			*ft_lstnew(void *content);
void			ft_lstadd_front(t_list **lst, t_list *new);
unsigned int	ft_lstsize(t_list *lst);
t_list			*ft_lstlast(t_list *lst);
void			ft_lstadd_back(t_list **lst, t_list *new);
void			ft_lstdelone(t_list *lst, void (*del)(void *));
void			ft_lstclear(t_list **lst, void (*del)(void *));
void			ft_lstiter(t_list *lst, void (*f)(void *));
t_list			*ft_lstmap(t_list *lst, void *(*f)(void *),
					void (*del)(void *));
//]]

#endif`,
  },
  "libft:Makefile": {
    kind: "make",
    file: "Makefile",
    part: "files",
    comment: "#",
    goal: "Write the Makefile that builds libft.a: the rules $(NAME), all, clean, fclean and re, compiling with cc -Wall -Wextra -Werror, without relinking.",
    concepts: ["make", "rules", "relinking"],
    hints: ["Run make twice in your head. Why should the second run do nothing, and what must the library depend on for that to happen?", "Make the library depend on the object files, and each object on its .c file. Then make only rebuilds what changed, and a second make does nothing. The Output panel shows what your make would run."],
    solution: String.raw`//[[ the name and the tools
//?? The library is libft.a. Compile with cc and the three warning flags, build the archive with ar rcs, and remove files with rm -f.
NAME = libft.a

CC = cc
CFLAGS = {{-Wall -Wextra -Werror}}
AR = ar
ARFLAGS = rcs
RM = rm -f
//]]

//[[ the sources and their objects
//?? List every .c file by name, then derive the object names by swapping .c for .o.
SRCS = ft_isalpha.c ft_isdigit.c ft_isalnum.c ft_isascii.c ft_isprint.c \
	ft_strlen.c ft_memset.c ft_bzero.c ft_memcpy.c ft_memmove.c \
	ft_strlcpy.c ft_strlcat.c ft_toupper.c ft_tolower.c ft_strchr.c \
	ft_strrchr.c ft_strncmp.c ft_memchr.c ft_memcmp.c ft_strnstr.c \
	ft_atoi.c ft_calloc.c ft_strdup.c ft_substr.c ft_strjoin.c \
	ft_strtrim.c ft_split.c ft_itoa.c ft_strmapi.c ft_striteri.c \
	ft_putchar_fd.c ft_putstr_fd.c ft_putendl_fd.c ft_putnbr_fd.c \
	ft_lstnew.c ft_lstadd_front.c ft_lstsize.c ft_lstlast.c \
	ft_lstadd_back.c ft_lstdelone.c ft_lstclear.c ft_lstiter.c ft_lstmap.c

OBJS = {{$(SRCS:.c=.o)}}
//]]

//[[ the default rule and the library
//?? all builds the library. The library depends on every object, so it is only rebuilt when one of them changed, and ar puts them together.
all: $(NAME)

$(NAME): {{$(OBJS)}}
	$(AR) $(ARFLAGS) $(NAME) $(OBJS)
//]]

//[[ compiling one object
//?? Each .o is made from its .c (and the header) with the compiler and the flags.
%.o: %.c libft.h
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
  ft_isalpha: {
    goal: "Return 1 if c is a letter (a to z or A to Z), otherwise 0.",
    concepts: ["chars are numbers", "ranges"],
    hints: [
      "Look at an ASCII table. Where do the lowercase letters start and end? And the uppercase ones?",
      "Characters are just numbers. 'a' to 'z' are consecutive, and so are 'A' to 'Z'. The characters between 'Z' and 'a' are not letters.",
    ],
    solution: String.raw`int	ft_isalpha(int c)
{
	//[[ test both letter ranges
	//?? The answer is 1 when c is between 'A' and 'Z' or between 'a' and 'z', otherwise 0. A comparison already gives 1 or 0, so return it directly.
	return ((c >= {{'A'}} && c <= 'Z') || (c >= 'a' && c <= {{'z'}}));
	//]]
}`,
  },
  ft_isdigit: {
    goal: "Return 1 if c is a decimal digit character ('0' to '9'), otherwise 0.",
    concepts: ["chars are numbers"],
    hints: [
      "Is the character '7' the same as the number 7? Check both in an ASCII table.",
      "Digit characters are consecutive codes starting at '0'. Compare c with the characters, not with 0 and 9.",
    ],
    solution: String.raw`int	ft_isdigit(int c)
{
	//[[ test the digit range
	//?? Return 1 when c is between the characters '0' and '9', otherwise 0.
	return (c >= {{'0'}} && c <= {{'9'}});
	//]]
}`,
  },
  ft_isalnum: {
    goal: "Return 1 if c is a letter or a digit, otherwise 0.",
    concepts: ["reuse your functions"],
    hints: [
      "You already wrote two functions that answer half of this question each. Which ones?",
      "Reusing your own libft functions is allowed and encouraged. The memory pane shows each call as its own frame.",
    ],
    solution: String.raw`#include "libft.h"

int	ft_isalnum(int c)
{
	//[[ combine the two tests
	//?? Return 1 when c is a letter or a digit, using the two functions you already wrote.
	return ({{ft_isalpha(c)}} || ft_isdigit(c));
	//]]
}`,
  },
  ft_isascii: {
    goal: "Return 1 if c fits in the 7-bit ASCII table (0 to 127), otherwise 0.",
    concepts: ["ranges", "negative values"],
    hints: [
      "What are the smallest and the largest ASCII codes? What should happen for -1 or 128?",
      "ASCII covers exactly the codes 0 to 127. Anything outside, negative values included, is not ASCII.",
    ],
    solution: String.raw`int	ft_isascii(int c)
{
	//[[ test the ASCII range
	//?? Return 1 when c is between 0 and 127 included, otherwise 0.
	return (c >= 0 && c <= {{127}});
	//]]
}`,
  },
  ft_isprint: {
    goal: "Return 1 if c is a printable character, space included (32 to 126), otherwise 0.",
    concepts: ["ranges"],
    hints: [
      "Which is the first character that shows something on screen, and which is the last one before DEL?",
      "Printable characters start at the space (32) and end at '~' (126). Control characters and DEL (127) are not printable.",
    ],
    solution: String.raw`int	ft_isprint(int c)
{
	//[[ test the printable range
	//?? Return 1 when c is between the space (32) and '~' (126), otherwise 0.
	return (c >= {{32}} && c <= {{126}});
	//]]
}`,
  },
  ft_toupper: {
    goal: "If c is a lowercase letter, return the uppercase version. Return any other value unchanged.",
    concepts: ["chars are numbers", "offsets"],
    hints: [
      "How far apart are 'a' and 'A' in the ASCII table? Is the distance the same for 'z' and 'Z'?",
      "Each lowercase letter sits exactly 32 codes after its uppercase version, so converting is a subtraction. Only letters may change.",
    ],
    solution: String.raw`int	ft_toupper(int c)
{
	//[[ shift lowercase letters only
	//?? If c is a lowercase letter, move it back by the distance between 'a' and 'A'. Every other value comes back unchanged.
	if (c >= 'a' && c <= 'z')
		return (c - ({{'a' - 'A'}}));
	return (c);
	//]]
}`,
  },
  ft_tolower: {
    goal: "If c is an uppercase letter, return the lowercase version. Return any other value unchanged.",
    concepts: ["chars are numbers", "offsets"],
    hints: [
      "This is the mirror of ft_toupper. Which direction does the shift go now?",
      "Uppercase letters sit 32 codes before their lowercase versions. Characters like '[' must not change.",
    ],
    solution: String.raw`int	ft_tolower(int c)
{
	//[[ shift uppercase letters only
	//?? If c is an uppercase letter, move it forward by the distance between 'a' and 'A'. Every other value comes back unchanged.
	if (c >= 'A' && c <= 'Z')
		return (c + ({{'a' - 'A'}}));
	return (c);
	//]]
}`,
  },
  ft_strlen: {
    goal: "Count the characters of a string, not counting the terminating '\\0'.",
    concepts: ["'\\0'", "indexes"],
    hints: [
      "In the memory pane, what is stored in the last cell of every string?",
      "C strings have no stored length. The only way to know where one ends is the '\\0' byte, so you count until you reach it.",
    ],
    solution: String.raw`#include "libft.h"

size_t	ft_strlen(const char *s)
{
	size_t	length;

	//[[ count until the terminator
	//?? Start a counter at 0 and move it forward while the character at that position is not '\0'.
	length = 0;
	while (s[length] != {{'\0'}})
		length++;
	//]]
	//[[ return the count
	//?? The counter now equals the number of characters before the terminator.
	return ({{length}});
	//]]
}`,
  },
  ft_memset: {
    goal: "Fill the first n bytes at s with the byte value c, then return s.",
    concepts: ["void *", "bytes"],
    hints: [
      "What happens when you try to index a void pointer? What size would each step be?",
      "void * has no element size. To touch single bytes, look at the memory through a pointer to unsigned char.",
    ],
    solution: String.raw`#include "libft.h"

void	*ft_memset(void *s, int c, size_t n)
{
	unsigned char	*bytes;
	size_t			i;

	//[[ view the memory as bytes
	//?? Make bytes hold the same address as s, but as a pointer to unsigned char.
	bytes = {{(unsigned char *)}}s;
	//]]
	//[[ write n bytes
	//?? Starting at 0, set each of the first n bytes to c converted to unsigned char.
	i = 0;
	while (i < {{n}})
	{
		bytes[i] = (unsigned char)c;
		i++;
	}
	//]]
	//[[ give back the start
	//?? Return the original pointer, not where you stopped.
	return ({{s}});
	//]]
}`,
  },
  ft_bzero: {
    goal: "Set the first n bytes at s to zero.",
    concepts: ["void *", "bytes"],
    hints: [
      "How is this different from ft_memset? Could one of them do the other's job?",
      "Zeroing is filling with the value 0. You can write the loop again or reuse ft_memset.",
    ],
    solution: String.raw`#include "libft.h"

void	ft_bzero(void *s, size_t n)
{
	//[[ zero n bytes
	//?? Fill the first n bytes of s with the value 0. You already wrote a function that fills memory.
	ft_memset(s, {{0}}, n);
	//]]
}`,
  },
  ft_memcpy: {
    goal: "Copy n bytes from src to dst (they do not overlap) and return dst.",
    concepts: ["void *", "bytes", "const"],
    hints: [
      "src is const. What does that promise, and what type should your byte pointer to it have?",
      "memcpy copies byte by byte from the front. It does not have to handle overlap: that is memmove's job.",
    ],
    solution: String.raw`#include "libft.h"

void	*ft_memcpy(void *dst, const void *src, size_t n)
{
	unsigned char		*d;
	const unsigned char	*s;
	size_t				i;

	//[[ view both as bytes
	//?? Make byte pointers to dst and to src. Keep the const on the source.
	d = (unsigned char *)dst;
	s = {{(const unsigned char *)}}src;
	//]]
	//[[ copy n bytes forward
	//?? Copy byte 0, then byte 1, up to byte n - 1.
	i = 0;
	while (i < n)
	{
		d[i] = {{s[i]}};
		i++;
	}
	//]]
	//[[ give back dst
	//?? Return dst, the start of the destination.
	return ({{dst}});
	//]]
}`,
  },
  ft_memmove: {
    goal: "Copy len bytes from src to dst even when the two areas overlap, then return dst.",
    concepts: ["overlap", "copy direction"],
    hints: [
      "Run the overlap test and step to the third copy. Which byte did you read, and when was it last written?",
      "When dst starts after src in the same buffer, copying from the front overwrites source bytes before you read them. Copying from the back avoids that.",
    ],
    solution: String.raw`#include "libft.h"

static int	ft_must_copy_backwards(const unsigned char *dst,
		const unsigned char *src, size_t n)
{
	size_t	i;

	//[[ is dst inside src?
	//?? Look at every position after the first byte of src. If dst is one of them, the two areas overlap with dst after src, and a forward copy would destroy bytes before reading them.
	i = 1;
	while (i < n)
	{
		if (dst == {{src + i}})
			return (1);
		i++;
	}
	return (0);
	//]]
}

void	*ft_memmove(void *dst, const void *src, size_t n)
{
	unsigned char		*d;
	const unsigned char	*s;
	size_t				i;

	//[[ same place, or nothing to move
	//?? If dst and src are the same address, or n is 0, there is nothing to do.
	if (dst == src || {{n == 0}})
		return (dst);
	//]]
	//[[ view both as bytes
	//?? Make byte pointers to dst and to src. Keep the const on the source.
	d = {{(unsigned char *)}}dst;
	s = (const unsigned char *)src;
	//]]
	//[[ no danger: copy forwards
	//?? When dst is not inside src, a front-to-back copy is safe, and you already wrote one.
	if (!ft_must_copy_backwards(d, s, n))
		return ({{ft_memcpy(dst, src, n)}});
	//]]
	//[[ copy from the back
	//?? Otherwise start at the last byte and walk down to the first, so no byte is overwritten before it is read.
	i = n;
	while (i > 0)
	{
		{{i--;}}
		d[i] = s[i];
	}
	//]]
	//[[ give back dst
	//?? Return dst, the start of the destination.
	return ({{dst}});
	//]]
}`,
  },
  ft_memchr: {
    goal: "Find the first byte equal to c (as unsigned char) in the first n bytes of s. Return its address, or NULL.",
    concepts: ["bytes", "returning pointers"],
    hints: [
      "Unlike strchr, memchr does not stop at '\\0'. What tells it when to stop?",
      "Compare bytes as unsigned char on both sides. The answer is an address inside s, so you return s plus an offset.",
    ],
    solution: String.raw`#include "libft.h"

void	*ft_memchr(const void *s, int c, size_t n)
{
	const unsigned char	*bytes;
	size_t				i;

	//[[ view the memory as bytes
	//?? Look at s as unsigned bytes.
	bytes = {{(const unsigned char *)}}s;
	//]]
	//[[ scan n bytes
	//?? Look at each of the first n bytes. When one equals c as an unsigned char, return its address.
	i = 0;
	while (i < n)
	{
		if (bytes[i] == {{(unsigned char)c}})
			return ((void *)(bytes + i));
		i++;
	}
	//]]
	//[[ not found
	//?? After n bytes without a match, the answer is NULL.
	return ({{NULL}});
	//]]
}`,
  },
  ft_memcmp: {
    goal: "Compare the first n bytes of s1 and s2. Return 0 if equal, otherwise the difference of the first differing bytes.",
    concepts: ["bytes", "unsigned char"],
    hints: [
      "Does memcmp care about '\\0'? What if the buffers contain zero bytes in the middle?",
      "Compare byte by byte as unsigned char. The sign of the result comes from the first pair that differs.",
    ],
    solution: String.raw`#include "libft.h"

int	ft_memcmp(const void *s1, const void *s2, size_t n)
{
	const unsigned char	*first;
	const unsigned char	*second;
	size_t				i;

	//[[ view both as bytes
	//?? Compare the buffers as unsigned bytes, so 200 counts as bigger than 100.
	first = {{(const unsigned char *)}}s1;
	second = (const unsigned char *)s2;
	//]]
	//[[ find the first difference
	//?? Walk the n bytes. At the first pair that differs, return the first byte minus the second.
	i = 0;
	while (i < n)
	{
		if (first[i] != second[i])
			return ({{first[i] - second[i]}});
		i++;
	}
	//]]
	//[[ all equal
	//?? If no pair differed, the buffers are equal: return 0.
	return ({{0}});
	//]]
}`,
  },
  ft_strchr: {
    goal: "Return a pointer to the first c in s, or NULL. Searching for '\\0' finds the terminator.",
    concepts: ["'\\0'", "returning pointers", "const"],
    hints: [
      "What should ft_strchr(\"abc\", '\\0') return? Where is that byte?",
      "The terminator is part of the string for strchr. Stop at the first match or at the end, then decide.",
    ],
    solution: String.raw`#include "libft.h"

char	*ft_strchr(const char *s, int c)
{
	//[[ walk to a match
	//?? Walk s until its end. When a character equals c (both seen as unsigned char), return its address.
	while (*s != '\0')
	{
		if ((unsigned char)*s == (unsigned char)c)
			return ({{(char *)s}});
		s++;
	}
	//]]
	//[[ the terminator counts too
	//?? If c is '\0', the answer is the terminator you stopped on. Otherwise c is not in the string.
	if ((unsigned char)c == '\0')
		return ((char *)s);
	return ({{NULL}});
	//]]
}`,
  },
  ft_strrchr: {
    goal: "Return a pointer to the last c in s, or NULL. Searching for '\\0' finds the terminator.",
    concepts: ["'\\0'", "returning pointers"],
    hints: [
      "If you walk the whole string once, how can you remember the latest match you saw?",
      "Keep a pointer to the last match and update it each time you see c. The terminator is a special case.",
    ],
    solution: String.raw`#include "libft.h"

char	*ft_strrchr(const char *s, int c)
{
	const char	*last;

	//[[ remember the latest match
	//?? Walk the whole string, terminator included. Each time the character equals c, remember its address. Stop after the terminator.
	last = NULL;
	while (1)
	{
		if ((unsigned char)*s == (unsigned char)c)
			{{last = s;}}
		if (*s == '\0')
			break ;
		s++;
	}
	//]]
	//[[ return the last match
	//?? The last remembered address is the answer, or NULL if c never appeared.
	return ({{(char *)last}});
	//]]
}`,
  },
  ft_strncmp: {
    goal: "Compare at most n characters of s1 and s2. Return 0, a negative or a positive value, like strncmp.",
    concepts: ["unsigned char", "stopping conditions"],
    hints: [
      "There are three reasons to stop comparing. What are they?",
      "Stop after n characters, at a difference, or at the end of a string. Compare the differing bytes as unsigned char.",
    ],
    solution: String.raw`#include "libft.h"

int	ft_strncmp(const char *s1, const char *s2, size_t n)
{
	const unsigned char	*first;
	const unsigned char	*second;
	size_t				i;

	//[[ view both as bytes
	//?? Compare as unsigned bytes, so characters above 127 count as big.
	first = {{(const unsigned char *)}}s1;
	second = (const unsigned char *)s2;
	//]]
	//[[ skip the equal prefix
	//?? Move forward while you are under n, s1 has not ended, and both characters are equal.
	i = 0;
	while (i < n && first[i] != '\0' && {{first[i] == second[i]}})
		i++;
	//]]
	//[[ compare where you stopped
	//?? If you used up all n characters, the strings are equal. Otherwise subtract the two bytes.
	if (i == n)
		return ({{0}});
	return (first[i] - second[i]);
	//]]
}`,
  },
  ft_strlcpy: {
    goal: "Copy src into dst using at most size bytes, always '\\0'-terminated when size > 0. Return the length of src.",
    concepts: ["buffer size", "'\\0'", "truncation"],
    hints: [
      "With size = 4, how many real characters fit, given that one byte must hold '\\0'?",
      "strlcpy copies up to size - 1 characters and always terminates. It returns the length it tried to create, which is strlen(src).",
    ],
    solution: String.raw`#include "libft.h"

size_t	ft_strlcpy(char *dst, const char *src, size_t dstsize)
{
	size_t	i;
	size_t	src_len;

	//[[ measure src
	//?? The answer is always the length of src, so measure it first.
	src_len = {{ft_strlen(src)}};
	//]]
	//[[ no room at all
	//?? If dstsize is 0, nothing may be written, not even a terminator.
	if (dstsize == 0)
		return ({{src_len}});
	//]]
	//[[ copy while there is room
	//?? Copy characters until src ends or only one byte of room is left, then write the terminator.
	i = 0;
	while (src[i] != '\0' && i < {{dstsize - 1}})
	{
		dst[i] = src[i];
		i++;
	}
	dst[i] = '\0';
	//]]
	//[[ return the full length of src
	//?? Return the length of src, even when the copy was cut short.
	return ({{src_len}});
	//]]
}`,
  },
  ft_strlcat: {
    goal: "Append src to dst using at most size bytes in total. Return the length of the string it tried to create.",
    concepts: ["buffer size", "truncation"],
    hints: [
      "What should happen when size is not even big enough to hold dst as it is now?",
      "The return value is the initial length of dst plus the length of src, unless size is too small, then it is size plus the length of src.",
    ],
    solution: String.raw`#include "libft.h"

size_t	ft_strlcat(char *dst, const char *src, size_t dstsize)
{
	size_t	dst_len;
	size_t	src_len;
	size_t	i;

	//[[ measure dst, within dstsize
	//?? Count the characters of dst, but never look further than dstsize bytes. Measure src too.
	dst_len = 0;
	while ({{dst_len < dstsize}} && dst[dst_len] != '\0')
		dst_len++;
	src_len = ft_strlen(src);
	//]]
	//[[ no room at all
	//?? If dst fills the whole size (no terminator in it), nothing can be appended: return dstsize plus the length of src.
	if (dst_len == dstsize)
		return ({{dstsize + src_len}});
	//]]
	//[[ append while there is room
	//?? Copy characters of src after dst while the total stays under dstsize - 1, then terminate.
	i = 0;
	while (src[i] != '\0' && {{dst_len + i + 1}} < dstsize)
	{
		dst[dst_len + i] = src[i];
		i++;
	}
	dst[dst_len + i] = '\0';
	//]]
	//[[ the length it tried to make
	//?? Return the length of dst plus the length of src.
	return ({{dst_len + src_len}});
	//]]
}`,
  },
  ft_strnstr: {
    goal: "Find the first little inside big, looking at no more than len characters. Return its start, or NULL.",
    concepts: ["nested loops", "bounds"],
    hints: [
      "If little is empty, what should you return? And which characters of big are you allowed to look at?",
      "Try each start position in big. From there, match little character by character, without going past len.",
    ],
    solution: String.raw`#include "libft.h"

char	*ft_strnstr(const char *haystack, const char *needle, size_t len)
{
	size_t	i;
	size_t	j;

	//[[ an empty needle matches at once
	//?? If needle is empty, return haystack.
	if (*needle == {{'\0'}})
		return ((char *)haystack);
	//]]
	//[[ try every start position
	//?? For each position i under len, count how many characters of needle match there without passing len. A full match means you found it.
	i = 0;
	while (i < len && haystack[i] != '\0')
	{
		j = 0;
		while (j < {{len - i}} && haystack[i + j] != '\0'
			&& haystack[i + j] == needle[j])
			j++;
		if (needle[j] == '\0')
			return ((char *)(haystack + i));
		i++;
	}
	//]]
	//[[ not found
	//?? No position matched: return NULL.
	return ({{NULL}});
	//]]
}`,
  },
  ft_atoi: {
    goal: "Convert the start of a string to an int: skip whitespace, read one optional sign, then digits.",
    concepts: ["parsing", "overflow"],
    hints: [
      "Which characters count as whitespace for atoi? What happens with \"--5\" or \"+-5\"?",
      "Build the number by multiplying by 10 and adding each digit. Use a wider type, so INT_MIN does not overflow on the way.",
    ],
    solution: String.raw`#include "libft.h"
#include <limits.h>

static int	ft_isspace(int c)
{
	//[[ which characters are spaces
	//?? A space, or any character from '\t' to '\r'.
	return (c == ' ' || (c >= '\t' && c <= {{'\r'}}));
	//]]
}

static long	ft_read_number(const char *str, int sign)
{
	long	number;
	int		digit;

	//[[ build the number digit by digit
	//?? While the character is a digit, multiply the number by 10 and add the digit. If the next step would pass LONG_MAX, stop the way the real atoi does.
	number = 0;
	while (*str >= '0' && *str <= '9')
	{
		digit = *str - '0';
		if (number > LONG_MAX / 10
			|| (number == LONG_MAX / 10 && digit > LONG_MAX % 10))
		{
			if (sign == -1)
				return (0);
			return (-1);
		}
		number = {{number * 10 + digit}};
		str++;
	}
	//]]
	//[[ apply the sign
	//?? Return the number with its sign.
	return (number * {{sign}});
	//]]
}

int	ft_atoi(const char *str)
{
	int	sign;

	//[[ skip whitespace
	//?? Move past every whitespace character at the start.
	while (ft_isspace((unsigned char)*str))
		str++;
	//]]
	//[[ read one optional sign
	//?? If the character is '-' or '+', remember the sign and move past it. Only one sign is allowed.
	sign = 1;
	if (*str == '+' || *str == '-')
	{
		if (*str == '-')
			{{sign = -1;}}
		str++;
	}
	//]]
	//[[ read the digits
	//?? Read the digits with the sign, and return the result as an int.
	return ((int){{ft_read_number(str, sign)}});
	//]]
}`,
  },
  ft_calloc: {
    goal: "Allocate nmemb * size bytes set to zero. If either is 0, return a unique pointer that free() accepts.",
    concepts: ["malloc", "overflow"],
    hints: [
      "What happens to nmemb * size when both are huge? What should calloc do then?",
      "Check for multiplication overflow before allocating. Then allocate and zero every byte, for example with your ft_bzero.",
    ],
    solution: String.raw`#include "libft.h"

void	*ft_calloc(size_t nmemb, size_t size)
{
	void	*memory;
	size_t	total;

	//[[ refuse sizes that overflow
	//?? If nmemb is not 0 and size is larger than the biggest size_t divided by nmemb, the product would overflow: return NULL.
	if (nmemb != 0 && size > {{(size_t)-1 / nmemb}})
		return (NULL);
	//]]
	//[[ compute the size
	//?? Multiply the two. A size of 0 still gets one byte, so the pointer can be freed.
	total = {{nmemb * size}};
	if (total == 0)
		total = 1;
	//]]
	//[[ allocate and zero
	//?? Ask malloc for total bytes, check the result, then set every byte to 0 with a function you already wrote.
	memory = malloc(total);
	if (memory == NULL)
		return (NULL);
	{{ft_bzero(memory, total)}};
	return (memory);
	//]]
}`,
  },
  ft_strdup: {
    goal: "Return a new malloc'd copy of s, or NULL if the allocation fails.",
    concepts: ["malloc", "'\\0'"],
    hints: [
      "Count the cells of a string literal in the memory pane. How many bytes does \"42!\" really occupy?",
      "strlen counts the characters before the terminator. The copy needs one extra byte to hold '\\0', and malloc gives exactly what you ask for.",
    ],
    solution: String.raw`#include "libft.h"

char	*ft_strdup(const char *s)
{
	char	*copy;
	size_t	length;

	//[[ allocate room for the copy
	//?? Ask malloc for the length of s plus one byte for the terminator, and check the result.
	length = ft_strlen(s);
	copy = malloc({{length + 1}});
	if (copy == NULL)
		return (NULL);
	//]]
	//[[ copy, terminator included
	//?? Copy length + 1 bytes so the terminator comes along, and return the copy.
	ft_memcpy(copy, s, {{length + 1}});
	return (copy);
	//]]
}`,
  },
  ft_putchar_fd: {
    goal: "Write the character c to the file descriptor fd.",
    concepts: ["write", "addresses"],
    hints: [
      "write() wants an address and a byte count. Where is c stored, and how do you get its address?",
      "A parameter is a variable on the stack, so &c is a valid address of one byte.",
    ],
    solution: String.raw`#include "libft.h"

void	ft_putchar_fd(char c, int fd)
{
	//[[ write one byte
	//?? Ask write to send 1 byte, taken from the address of c, to fd.
	write(fd, {{&c}}, {{1}});
	//]]
}`,
  },
  ft_putstr_fd: {
    goal: "Write the string s to the file descriptor fd.",
    concepts: ["write", "NULL checks"],
    hints: [
      "Do you need a loop, or can a single write do it? What do you need to know first?",
      "write can send many bytes at once if you know how many. Guard against a NULL s.",
    ],
    solution: String.raw`#include "libft.h"

void	ft_putstr_fd(char *s, int fd)
{
	//[[ nothing to print
	//?? If s is NULL, stop.
	if (!s)
		return ;
	//]]
	//[[ write the whole string
	//?? Send all the characters of s with one write call.
	write(fd, s, {{ft_strlen(s)}});
	//]]
}`,
  },
  ft_putendl_fd: {
    goal: "Write the string s to fd, followed by a newline.",
    concepts: ["reuse your functions"],
    hints: [
      "Which two of your functions together do exactly this?",
      "Printing the string and printing one newline character are both solved already.",
    ],
    solution: String.raw`#include "libft.h"

void	ft_putendl_fd(char *s, int fd)
{
	//[[ nothing to print
	//?? If s is NULL there is nothing to print.
	if (!s)
		return ;
	//]]
	//[[ string, then newline
	//?? Print s, then a newline, with two functions you already wrote.
	ft_putstr_fd(s, fd);
	ft_putchar_fd({{'\n'}}, fd);
	//]]
}`,
  },
  ft_putnbr_fd: {
    goal: "Write the integer n in decimal to fd. INT_MIN must work.",
    concepts: ["recursion", "overflow"],
    hints: [
      "To print 42 you must print '4' before '2'. How can a function print the higher digits first?",
      "Calling yourself with n / 10 prints everything but the last digit. -INT_MIN does not fit in an int, so switch to a long first.",
    ],
    solution: String.raw`#include "libft.h"

void	ft_putnbr_fd(int n, int fd)
{
	long	number;

	//[[ print the sign
	//?? Copy n into a long, so -2147483648 can become positive. If it is negative, print '-' and continue with its positive value.
	number = n;
	if (n < 0)
	{
		ft_putchar_fd('-', fd);
		number = {{-number}};
	}
	//]]
	//[[ print the higher digits first
	//?? If there is more than one digit, print the number divided by 10 first.
	if (number >= 10)
		ft_putnbr_fd({{number / 10}}, fd);
	//]]
	//[[ print the last digit
	//?? Print the last digit as a character.
	ft_putchar_fd({{number % 10 + '0'}}, fd);
	//]]
}`,
  },
  ft_substr: {
    goal: "Return a new string with at most len characters of s, starting at index start.",
    concepts: ["malloc", "bounds"],
    hints: [
      "What should ft_substr(\"hi\", 5, 3) return? And ft_substr(\"hello\", 3, 100)?",
      "Clamp first: a start past the end gives an empty string, and len cannot go past what is left. Then allocate exactly len + 1 bytes.",
    ],
    solution: String.raw`#include "libft.h"

char	*ft_substr(char const *s, unsigned int start, size_t len)
{
	char	*substring;
	size_t	source_len;

	//[[ refuse NULL
	//?? Without a string there is nothing to work on: return NULL.
	if (!s)
		return (NULL);
	//]]
	//[[ clamp start and len
	//?? If start is at or past the end, the result is an empty string. Otherwise len cannot exceed what is left after start.
	source_len = ft_strlen(s);
	if (start >= source_len)
		return ({{ft_strdup("")}});
	if (len > source_len - start)
		len = source_len - start;
	//]]
	//[[ allocate len + 1 bytes
	//?? Ask malloc for len characters plus the terminator, and check the result.
	substring = malloc({{len + 1}});
	if (!substring)
		return (NULL);
	//]]
	//[[ copy and terminate
	//?? Copy len characters starting at s + start, then write '\0'.
	ft_memcpy(substring, {{s + start}}, len);
	substring[len] = '\0';
	return (substring);
	//]]
}`,
  },
  ft_strjoin: {
    goal: "Return a new string made of s1 followed by s2.",
    concepts: ["malloc", "reuse your functions"],
    hints: [
      "How many bytes does the result need in total?",
      "Measure both strings, allocate both lengths plus one, copy s1, copy s2 right after it, then terminate.",
    ],
    solution: String.raw`#include "libft.h"

char	*ft_strjoin(char const *s1, char const *s2)
{
	char	*joined;
	size_t	len1;
	size_t	len2;

	//[[ refuse NULL
	//?? If either string is missing, there is nothing to join.
	if (!s1 || !s2)
		return (NULL);
	//]]
	//[[ allocate for both strings
	//?? Measure s1 and s2, then allocate their total length plus one byte.
	len1 = ft_strlen(s1);
	len2 = ft_strlen(s2);
	joined = malloc({{len1 + len2 + 1}});
	if (!joined)
		return (NULL);
	//]]
	//[[ copy both, then terminate
	//?? Copy s1 at the start, s2 right after it, and put '\0' at the very end.
	ft_memcpy(joined, s1, len1);
	ft_memcpy({{joined + len1}}, s2, len2);
	joined[len1 + len2] = '\0';
	return (joined);
	//]]
}`,
  },
  ft_strtrim: {
    goal: "Return a copy of s1 without the characters of set at its start and its end.",
    concepts: ["two ends", "reuse your functions"],
    hints: [
      "Which characters are removed from \"xxhixx\" with set \"x\"? Do any in the middle get removed?",
      "Find the first character that is not in set, and the last one. ft_strchr tells you whether a character is in set, and ft_substr copies the middle.",
    ],
    solution: String.raw`#include "libft.h"

static int	in_set(char c, const char *set)
{
	size_t	i;

	//[[ is c in the set?
	//?? Walk set. If one of its characters equals c, the answer is 1. Otherwise 0.
	i = 0;
	while (set[i])
	{
		if ({{set[i] == c}})
			return (1);
		i++;
	}
	return (0);
	//]]
}

char	*ft_strtrim(char const *s1, char const *set)
{
	char	*trimmed;
	size_t	start;
	size_t	end;

	//[[ refuse NULL
	//?? Without a string or a set there is nothing to trim.
	if (!s1 || !set)
		return (NULL);
	//]]
	//[[ skip set characters at the front
	//?? Move start forward while the character there is in set.
	start = 0;
	while (s1[start] && {{in_set(s1[start], set)}})
		start++;
	//]]
	//[[ skip set characters at the back
	//?? Start end at the length of s1 and move it back while the character before it is in set.
	end = ft_strlen(s1);
	while (end > start && in_set({{s1[end - 1]}}, set))
		end--;
	//]]
	//[[ copy what is left
	//?? Allocate the characters between start and end plus a terminator, copy them and terminate.
	trimmed = malloc({{end - start + 1}});
	if (!trimmed)
		return (NULL);
	ft_memcpy(trimmed, s1 + start, end - start);
	trimmed[end - start] = '\0';
	return (trimmed);
	//]]
}`,
  },
  ft_strmapi: {
    goal: "Return a new string where each character is f(index, character) of s.",
    concepts: ["function pointers", "malloc"],
    hints: [
      "f is a variable that holds a function. How do you call it, and what do you give it?",
      "Calling f looks like calling any function: f(i, s[i]). Allocate the result first, the same length as s.",
    ],
    solution: String.raw`#include "libft.h"

char	*ft_strmapi(char const *s, char (*f)(unsigned int, char))
{
	char			*mapped;
	unsigned int	i;

	//[[ refuse NULL
	//?? Without a string or a function there is nothing to map.
	if (!s || !f)
		return (NULL);
	//]]
	//[[ allocate the result
	//?? Allocate as many bytes as s needs, terminator included.
	mapped = malloc({{ft_strlen(s) + 1}});
	if (!mapped)
		return (NULL);
	//]]
	//[[ apply f to every character
	//?? For each index, store f(index, character) in the result, then terminate it and return it.
	i = 0;
	while (s[i])
	{
		mapped[i] = {{f(i, s[i])}};
		i++;
	}
	mapped[i] = '\0';
	return (mapped);
	//]]
}`,
  },
  ft_striteri: {
    goal: "Call f(index, address of character) on each character of s, so f can change it in place.",
    concepts: ["function pointers", "addresses"],
    hints: [
      "f receives a char *. Whose address must it get so that changes stay in s?",
      "Pass the address of each character in s, &s[i], so f can write through it.",
    ],
    solution: String.raw`#include "libft.h"

void	ft_striteri(char *s, void (*f)(unsigned int, char *))
{
	unsigned int	i;

	//[[ refuse NULL
	//?? Without a string or a function there is nothing to do.
	if (!s || !f)
		return ;
	//]]
	//[[ call f on each character's address
	//?? Walk s. For each index, call f with the index and the address of that character.
	i = 0;
	while (s[i])
	{
		f(i, {{&s[i]}});
		i++;
	}
	//]]
}`,
  },
  ft_itoa: {
    goal: "Return a new string with the decimal form of n. Negative numbers and INT_MIN must work.",
    concepts: ["malloc", "digits", "overflow"],
    hints: [
      "How many characters does -120 need, terminator included? How can you count digits without printing?",
      "Count digits by dividing by 10 until zero, plus one for a minus sign (or for 0 itself). Fill the string from the right.",
    ],
    solution: String.raw`#include "libft.h"

static size_t	number_length(long number)
{
	size_t	length;

	//[[ count the characters
	//?? Start at 1 for the first digit. A negative number needs one more for '-'. Then add one for each division by 10 until fewer than 10 is left.
	length = 1;
	if (number < 0)
	{
		length++;
		number = -number;
	}
	while (number >= 10)
	{
		{{number /= 10;}}
		length++;
	}
	return (length);
	//]]
}

char	*ft_itoa(int n)
{
	char	*result;
	size_t	length;
	long	number;

	//[[ measure and allocate
	//?? Copy n into a long, count its characters, allocate one more for the terminator and put the terminator at the end.
	number = n;
	length = number_length(number);
	result = malloc({{length + 1}});
	if (!result)
		return (NULL);
	result[length] = '\0';
	//]]
	//[[ handle zero and the sign
	//?? Write '0' in the first cell, which is the whole answer for 0. A negative number gets '-' there instead and continues as positive.
	result[0] = '0';
	if (number < 0)
	{
		result[0] = '-';
		number = {{-number}};
	}
	//]]
	//[[ write digits from the right
	//?? While the number is not 0, write its last digit at the end and divide it by 10.
	while (number > 0)
	{
		length--;
		result[length] = (char)({{number % 10 + '0'}});
		number /= 10;
	}
	//]]
	return (result);
}`,
  },
  ft_split: {
    goal: "Split s at every c into a NULL-terminated array of new strings. Free everything if any malloc fails.",
    concepts: ["char **", "malloc", "cleanup"],
    hints: [
      "For \"  ab cd e\" and ' ', how many words are there? How do you know where each one starts?",
      "Count words first to size the outer array, then copy each word into its own block. If one allocation fails, free the words you already made and the array.",
    ],
    solution: String.raw`#include "libft.h"

static size_t	word_count(const char *s, char c)
{
	size_t	count;

	//[[ count the words
	//?? Walk s. Skip separators; if a character is left, that starts a new word; then skip the rest of the word.
	count = 0;
	while (*s)
	{
		while (*s == c)
			s++;
		if (*s)
			{{count++;}}
		while (*s && *s != c)
			s++;
	}
	return (count);
	//]]
}

static char	*copy_word(const char *s, size_t len)
{
	char	*word;

	//[[ copy one word
	//?? Allocate len + 1 bytes, copy the len characters and terminate.
	word = malloc({{len + 1}});
	if (!word)
		return (NULL);
	ft_memcpy(word, s, len);
	word[len] = '\0';
	return (word);
	//]]
}

static char	**free_words(char **words, size_t count)
{
	//[[ undo on failure
	//?? Free the count words already made, then the array itself, and return NULL.
	while (count > 0)
	{
		count--;
		free(words[count]);
	}
	{{free(words)}};
	return (NULL);
	//]]
}

static char	**fill_words(char **words, const char *s, char c)
{
	size_t	index;
	size_t	len;

	//[[ cut out each word
	//?? Skip separators. At a word, measure it, copy it into its own string (cleaning up if that fails), and move past it.
	index = 0;
	while (*s)
	{
		while (*s == c)
			s++;
		if (!*s)
			break ;
		len = 0;
		while (s[len] && s[len] != c)
			len++;
		words[index] = {{copy_word(s, len)}};
		if (!words[index])
			return (free_words(words, index));
		index++;
		s += len;
	}
	//]]
	//[[ end the array
	//?? Put NULL after the last word and return the array.
	words[index] = {{NULL}};
	return (words);
	//]]
}

char	**ft_split(char const *s, char c)
{
	char	**words;

	//[[ refuse NULL
	//?? Without a string there is nothing to work on: return NULL.
	if (!s)
		return (NULL);
	//]]
	//[[ allocate the outer array
	//?? Allocate one pointer per word plus one for the final NULL, and check the result.
	words = malloc(sizeof(char *) * ({{word_count(s, c) + 1}}));
	if (!words)
		return (NULL);
	//]]
	//[[ fill it
	//?? Fill the array with the words and return it.
	return ({{fill_words(words, s, c)}});
	//]]
}`,
  },
  ft_lstnew: {
    goal: "Allocate a new node whose content is the given pointer and whose next is NULL.",
    concepts: ["structs", "malloc", "->"],
    hints: [
      "In the memory pane, how many bytes does one t_list take? How many does a pointer take?",
      "sizeof(t_list *) is the size of an address. You need room for the whole struct: content and next.",
    ],
    solution: String.raw`#include "libft.h"

t_list	*ft_lstnew(void *content)
{
	t_list	*node;

	//[[ allocate one node
	//?? Ask malloc for the size of one t_list, not of a pointer to it, and check the result.
	node = malloc(sizeof({{t_list}}));
	if (!node)
		return (NULL);
	//]]
	//[[ fill both fields
	//?? Store content in the node, and mark it as the last node.
	node->content = {{content}};
	node->next = {{NULL}};
	//]]
	return (node);
}`,
  },
  ft_lstadd_front: {
    goal: "Put the node new at the start of the list *lst.",
    concepts: ["pointer to pointer", "linked lists"],
    hints: [
      "Why does this function get t_list ** and not t_list *? Whose variable must change?",
      "The caller's head pointer has to change, so you receive its address. Link new to the old head, then make the head point at new.",
    ],
    solution: String.raw`#include "libft.h"

void	ft_lstadd_front(t_list **lst, t_list *new)
{
	//[[ guard against NULL
	//?? If lst or new is NULL, do nothing.
	if (!lst || !new)
		return ;
	//]]
	//[[ link, then move the head
	//?? Make new point to the current first node, then make the caller's head point to new.
	new->next = {{*lst}};
	*lst = {{new}};
	//]]
}`,
  },
  ft_lstsize: {
    goal: "Count the nodes in a list.",
    concepts: ["linked lists", "traversal"],
    hints: [
      "How do you move from one node to the next, and how do you know you reached the end?",
      "Follow next until it is NULL, counting each node on the way. An empty list (NULL) has size 0.",
    ],
    solution: String.raw`#include "libft.h"

unsigned int	ft_lstsize(t_list *lst)
{
	unsigned int	size;

	//[[ walk and count
	//?? While there is a node, count it and move to the next one.
	size = 0;
	while (lst)
	{
		size++;
		lst = {{lst->next}};
	}
	//]]
	//[[ return the count
	//?? Return how many nodes you counted.
	return ({{size}});
	//]]
}`,
  },
  ft_lstlast: {
    goal: "Return the last node of a list, or NULL for an empty list.",
    concepts: ["linked lists", "traversal"],
    hints: [
      "What is special about the last node's next field?",
      "Walk while the current node has a next node. Stop on the node whose next is NULL.",
    ],
    solution: String.raw`#include "libft.h"

t_list	*ft_lstlast(t_list *lst)
{
	//[[ an empty list has no last node
	//?? If lst is NULL, return NULL.
	if (!lst)
		return (NULL);
	//]]
	//[[ walk to the end
	//?? Move to the next node while there is one, then return where you stopped.
	while ({{lst->next}})
		lst = lst->next;
	return (lst);
	//]]
}`,
  },
  ft_lstadd_back: {
    goal: "Add the node new at the end of the list *lst.",
    concepts: ["pointer to pointer", "linked lists"],
    hints: [
      "What must happen when the list is empty? Whose pointer changes then?",
      "An empty list gets new as its head. Otherwise find the last node (ft_lstlast) and link new after it.",
    ],
    solution: String.raw`#include "libft.h"

void	ft_lstadd_back(t_list **lst, t_list *new)
{
	t_list	*last;

	//[[ guard against NULL
	//?? If lst or new is NULL, do nothing.
	if (!lst || !new)
		return ;
	//]]
	//[[ empty list
	//?? If the list is empty, new becomes the head.
	if (!*lst)
	{
		{{*lst = new;}}
		return ;
	}
	//]]
	//[[ link after the last node
	//?? Find the last node and make its next point to new.
	last = {{ft_lstlast(*lst)}};
	last->next = new;
	//]]
}`,
  },
  ft_lstdelone: {
    goal: "Free one node: its content with del, then the node. Do not touch the next node.",
    concepts: ["free", "function pointers"],
    hints: [
      "Two blocks of memory belong to this node. Which ones, and who knows how to free the content?",
      "del frees the content, because only the caller knows what it is. Then free the node itself, never node->next.",
    ],
    solution: String.raw`#include "libft.h"

void	ft_lstdelone(t_list *lst, void (*del)(void *))
{
	//[[ guard against NULL
	//?? If lst or del is NULL, do nothing.
	if (!lst || !del)
		return ;
	//]]
	//[[ free content, then the node
	//?? Call del on the content, then free the node.
	del({{lst->content}});
	free({{lst}});
	//]]
}`,
  },
  ft_lstclear: {
    goal: "Free every node of *lst (contents with del) and set *lst to NULL.",
    concepts: ["free", "use after free"],
    hints: [
      "After you free a node, can you still read its next field? Step through and watch the memory pane.",
      "Save the next pointer before freeing the current node. Finally the caller's head must be NULL.",
    ],
    solution: String.raw`#include "libft.h"

void	ft_lstclear(t_list **lst, void (*del)(void *))
{
	t_list	*next;

	//[[ guard against NULL
	//?? If lst or del is NULL, do nothing.
	if (!lst || !del)
		return ;
	//]]
	//[[ free node by node
	//?? While there is a node: remember its next, delete it with ft_lstdelone, then continue from the remembered next.
	while (*lst)
	{
		next = {{(*lst)->next}};
		ft_lstdelone(*lst, del);
		*lst = {{next}};
	}
	//]]
}`,
  },
  ft_lstiter: {
    goal: "Call f on the content of every node.",
    concepts: ["function pointers", "traversal"],
    hints: [
      "Does f get the node or the content?",
      "Walk the list like in ft_lstsize, calling f with each node's content.",
    ],
    solution: String.raw`#include "libft.h"

void	ft_lstiter(t_list *lst, void (*f)(void *))
{
	//[[ guard against NULL
	//?? If f is NULL, do nothing.
	if (!f)
		return ;
	//]]
	//[[ apply f to each content
	//?? For each node, call f on its content, then move to the next node.
	while (lst)
	{
		f({{lst->content}});
		lst = lst->next;
	}
	//]]
}`,
  },
  ft_lstmap: {
    goal: "Build a new list whose contents are f(content) of each node. On any failure free the new list and return NULL.",
    concepts: ["linked lists", "malloc", "cleanup"],
    hints: [
      "If the third ft_lstnew fails, which memory have you already allocated that must be released?",
      "Each step makes new content and a new node. If the node cannot be made, delete that content and clear the whole new list.",
    ],
    solution: String.raw`#include "libft.h"

t_list	*ft_lstmap(t_list *lst, void *(*f)(void *), void (*del)(void *))
{
	t_list	*new_list;
	t_list	*new_node;
	void	*new_content;

	//[[ refuse a missing f or del
	//?? Without f or del there is nothing to do.
	if (!f || !del)
		return (NULL);
	//]]
	//[[ map node by node, cleaning up on failure
	//?? For each node: compute new content with f and wrap it in a new node. If that fails, delete the content, clear the new list and return NULL. Otherwise append the node.
	new_list = NULL;
	while (lst)
	{
		new_content = {{f(lst->content)}};
		new_node = ft_lstnew(new_content);
		if (!new_node)
		{
			del(new_content);
			ft_lstclear({{&new_list}}, del);
			return (NULL);
		}
		ft_lstadd_back(&new_list, new_node);
		lst = lst->next;
	}
	//]]
	return (new_list);
}`,
  },
};

Object.assign(EX, EX_MORE, EX_PS);

// the projects, each with its own rail of exercises
export const PACKS = {
  libft: { title: "libft", subject: "v19.3", order: ["libft.h", "libft:Makefile", ...ORDER] },
  ft_printf: { title: "ft_printf", subject: "v12.1", order: ORDERS.ft_printf },
  get_next_line: { title: "get_next_line", subject: "v14.3", order: ORDERS.get_next_line },
  push_swap: { title: "push_swap", subject: "v1.2", order: ORDER_PS },
};
export const ALL = Object.values(PACKS).flatMap((p) => p.order);
