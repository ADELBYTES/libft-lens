/* ************************************************************************** */
/*                                                                            */
/*                                                        :::      ::::::::   */
/*   setup.c                                            :+:      :+:    :+:   */
/*                                                    +:+ +:+         +:+     */
/*   By: lens <lens@student.42.fr>                  +#+  +:+       +#+        */
/*                                                +#+#+#+#+#+   +#+           */
/*   Created: 2026/11/29 12:00:00 by lens              #+#    #+#             */
/*   Updated: 2026/11/29 12:00:00 by lens             ###   ########.fr       */
/*                                                                            */
/* ************************************************************************** */

#include "push_swap.h"

void	init_ps(t_ps *ps)
{
	int	i;

	ps->a.v = NULL;
	ps->b.v = NULL;
	ps->n = 0;
	ps->strategy = -1;
	ps->used = S_ADAPTIVE;
	ps->bench = 0;
	ps->mistakes = 0;
	ps->len = 0;
	i = 0;
	while (i < 11)
		ps->counts[i++] = 0;
}

static void	set_stack(t_stack *s, int cap, int size)
{
	s->cap = cap;
	s->top = 0;
	s->size = size;
}

static int	drop(int *sorted)
{
	free(sorted);
	return (0);
}

/* where value sits among the sorted numbers: its rank, from 0 to n - 1 */
static int	rank_of(int *sorted, int n, int value)
{
	int	lo;
	int	hi;
	int	mid;

	lo = 0;
	hi = n - 1;
	while (lo < hi)
	{
		mid = (lo + hi) / 2;
		if (sorted[mid] < value)
			lo = mid + 1;
		else
			hi = mid;
	}
	return (lo);
}

/* a holds the ranks (same order, same moves); sorting also counts the
** disorder's mistakes, and two equal neighbours mean a duplicate */
int	init_stacks(t_ps *ps, int *nums, int n)
{
	int	*sorted;
	int	i;

	sorted = malloc(sizeof(int) * n * 2);
	ps->a.v = malloc(sizeof(int) * n);
	ps->b.v = malloc(sizeof(int) * n);
	if (!sorted || !ps->a.v || !ps->b.v)
		return (drop(sorted));
	i = -1;
	while (++i < n)
		sorted[i] = nums[i];
	msort(sorted, sorted + n, n, &ps->mistakes);
	if (has_twins(sorted, n))
		return (drop(sorted));
	i = -1;
	while (++i < n)
		ps->a.v[i] = rank_of(sorted, n, nums[i]);
	set_stack(&ps->a, n, n);
	set_stack(&ps->b, n, 0);
	ps->n = n;
	free(sorted);
	return (1);
}
