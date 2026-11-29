/* ************************************************************************** */
/*                                                                            */
/*                                                        :::      ::::::::   */
/*   strategies.c                                       :+:      :+:    :+:   */
/*                                                    +:+ +:+         +:+     */
/*   By: lens <lens@student.42.fr>                  +#+  +:+       +#+        */
/*                                                +#+#+#+#+#+   +#+           */
/*   Created: 2026/11/29 12:00:00 by lens              #+#    #+#             */
/*   Updated: 2026/11/29 12:00:00 by lens             ###   ########.fr       */
/*                                                                            */
/* ************************************************************************** */

#include "push_swap.h"

/* simple, O(n^2): the smallest goes to b by the shorter rotation, the last
** three are sorted in place, then b comes back in order */
void	sort_simple(t_ps *ps)
{
	while (ps->a.size > 3)
	{
		bring_top(ps, 0, index_of(&ps->a, 0));
		do_op(ps, PB);
	}
	sort_three(ps);
	while (ps->b.size)
		do_op(ps, PA);
}

/* complex, O(n log n): the ranks, least significant bit first: ones stay
** in a, zeros go to b and come back on top, one pass per bit */
void	sort_complex(t_ps *ps)
{
	int	bit;
	int	count;

	bit = 0;
	while (((ps->n - 1) >> bit) && !is_sorted(ps))
	{
		count = ps->a.size;
		while (count-- > 0)
		{
			if ((at(&ps->a, 0) >> bit) & 1)
				do_op(ps, RA);
			else
				do_op(ps, PB);
		}
		while (ps->b.size)
			do_op(ps, PA);
		bit++;
	}
}

/* adaptive: the subject's thresholds, compared without floats:
** disorder < 0.2 when mistakes * 5 < pairs, < 0.5 when mistakes * 2 < pairs.
** Five numbers or fewer always take the simple way: a handful of moves. */
static int	pick(t_ps *ps)
{
	long	pairs;

	pairs = (long)ps->n * (ps->n - 1) / 2;
	if (ps->n <= 5 || ps->mistakes * 5 < pairs)
		return (S_SIMPLE);
	if (ps->mistakes * 2 < pairs)
		return (S_MEDIUM);
	return (S_COMPLEX);
}

void	run_strategy(t_ps *ps)
{
	ps->used = ps->strategy;
	if (ps->used == S_ADAPTIVE)
		ps->used = pick(ps);
	if (is_sorted(ps))
		return ;
	if (ps->used == S_SIMPLE)
		sort_simple(ps);
	else if (ps->used == S_MEDIUM)
		sort_medium(ps);
	else
		sort_complex(ps);
}
