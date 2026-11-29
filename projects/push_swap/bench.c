/* ************************************************************************** */
/*                                                                            */
/*                                                        :::      ::::::::   */
/*   bench.c                                            :+:      :+:    :+:   */
/*                                                    +:+ +:+         +:+     */
/*   By: lens <lens@student.42.fr>                  +#+  +:+       +#+        */
/*                                                +#+#+#+#+#+   +#+           */
/*   Created: 2026/11/29 12:00:00 by lens              #+#    #+#             */
/*   Updated: 2026/11/29 12:00:00 by lens             ###   ########.fr       */
/*                                                                            */
/* ************************************************************************** */

#include "push_swap.h"

static void	put_str(char *s)
{
	int	len;

	len = 0;
	while (s[len])
		len++;
	write(2, s, len);
}

static void	put_nbr(long n)
{
	char	c;

	if (n >= 10)
		put_nbr(n / 10);
	c = '0' + n % 10;
	write(2, &c, 1);
}

/* the disorder in hundredths of a percent, shown as 12.34% */
static void	put_disorder(t_ps *ps)
{
	long	pairs;
	long	hundredths;

	pairs = (long)ps->n * (ps->n - 1) / 2;
	hundredths = 0;
	if (pairs > 0)
		hundredths = (ps->mistakes * 10000 + pairs / 2) / pairs;
	put_str("[bench] disorder: ");
	put_nbr(hundredths / 100);
	put_str(".");
	if (hundredths % 100 < 10)
		put_str("0");
	put_nbr(hundredths % 100);
	put_str("%\n[bench] strategy: ");
	if (ps->strategy == S_ADAPTIVE)
		put_str("adaptive, chose ");
}

static char	*strategy_name(int s)
{
	if (s == S_SIMPLE)
		return ("simple (selection sort), O(n^2)");
	if (s == S_MEDIUM)
		return ("medium (chunk sort), O(n*sqrt(n))");
	return ("complex (binary radix sort), O(n log n)");
}

/* --bench, on the standard error, after the operations */
void	print_bench(t_ps *ps)
{
	char	*names;
	long	total;
	int		op;

	put_disorder(ps);
	put_str(strategy_name(ps->used));
	names = "sa sb ss pa pb ra rb rr rrarrbrrr";
	total = 0;
	op = -1;
	while (++op < 11)
		total += ps->counts[op];
	put_str("\n[bench] total_ops: ");
	put_nbr(total);
	put_str("\n[bench]");
	op = -1;
	while (++op < 11)
	{
		write(2, " ", 1);
		write(2, names + op * 3, 2 + (op >= RRA));
		put_str(": ");
		put_nbr(ps->counts[op]);
	}
	put_str("\n");
}
