/* ************************************************************************** */
/*                                                                            */
/*                                                        :::      ::::::::   */
/*   parse.c                                            :+:      :+:    :+:   */
/*                                                    +:+ +:+         +:+     */
/*   By: lens <lens@student.42.fr>                  +#+  +:+       +#+        */
/*                                                +#+#+#+#+#+   +#+           */
/*   Created: 2026/11/29 12:00:00 by lens              #+#    #+#             */
/*   Updated: 2026/11/29 12:00:00 by lens             ###   ########.fr       */
/*                                                                            */
/* ************************************************************************** */

#include "push_swap.h"

/* counts the words of every argument: room for all the numbers */
int	count_words(int argc, char **argv)
{
	int	count;
	int	i;
	int	j;

	count = 0;
	i = 1;
	while (i < argc)
	{
		j = 0;
		while (argv[i][j])
		{
			if (!is_space(argv[i][j]) && (j == 0 || is_space(argv[i][j - 1])))
				count++;
			j++;
		}
		i++;
	}
	return (count);
}

/* 1 for a flag, 0 for anything else, -1 for a second strategy selector */
static int	take_flag(t_ps *ps, char *s)
{
	int	pick;

	if (same(s, "--bench"))
	{
		ps->bench = 1;
		return (1);
	}
	pick = -1;
	if (same(s, "--simple"))
		pick = S_SIMPLE;
	else if (same(s, "--medium"))
		pick = S_MEDIUM;
	else if (same(s, "--complex"))
		pick = S_COMPLEX;
	else if (same(s, "--adaptive"))
		pick = S_ADAPTIVE;
	if (pick < 0)
		return (0);
	if (ps->strategy >= 0)
		return (-1);
	ps->strategy = pick;
	return (1);
}

/* the numbers of one argument, "3 2 1" or "3"; an empty one is an error */
static int	read_words(char *s, int *nums, int *n)
{
	int	len;
	int	found;

	found = 0;
	while (*s)
	{
		while (*s && is_space(*s))
			s++;
		len = 0;
		while (s[len] && !is_space(s[len]))
			len++;
		if (len && !read_number(s, len, &nums[*n]))
			return (0);
		if (len)
			(*n)++;
		found += len;
		s += len;
	}
	return (found > 0);
}

/* fills nums and returns how many there are, or -1 on an error */
int	parse_args(t_ps *ps, int argc, char **argv, int *nums)
{
	int	n;
	int	i;
	int	flag;

	n = 0;
	i = 1;
	while (i < argc)
	{
		flag = take_flag(ps, argv[i]);
		if (flag < 0)
			return (-1);
		if (!flag && !read_words(argv[i], nums, &n))
			return (-1);
		i++;
	}
	if (ps->strategy < 0)
		ps->strategy = S_ADAPTIVE;
	return (n);
}
