/* ************************************************************************** */
/*                                                                            */
/*                                                        :::      ::::::::   */
/*   helpers.c                                          :+:      :+:    :+:   */
/*                                                    +:+ +:+         +:+     */
/*   By: lens <lens@student.42.fr>                  +#+  +:+       +#+        */
/*                                                +#+#+#+#+#+   +#+           */
/*   Created: 2026/11/29 12:00:00 by lens              #+#    #+#             */
/*   Updated: 2026/11/29 12:00:00 by lens             ###   ########.fr       */
/*                                                                            */
/* ************************************************************************** */

#include "push_swap.h"

int	is_sorted(t_ps *ps)
{
	int	i;

	if (ps->b.size)
		return (0);
	i = 1;
	while (i < ps->a.size)
	{
		if (at(&ps->a, i - 1) > at(&ps->a, i))
			return (0);
		i++;
	}
	return (1);
}

/* the position of the smallest (want_max = 0) or largest rank of s */
int	index_of(t_stack *s, int want_max)
{
	int	best;
	int	i;

	best = 0;
	i = 1;
	while (i < s->size)
	{
		if ((want_max && at(s, i) > at(s, best))
			|| (!want_max && at(s, i) < at(s, best)))
			best = i;
		i++;
	}
	return (best);
}

/* brings position pos of a (on_b = 0) or of b to its top, the shorter way */
void	bring_top(t_ps *ps, int on_b, int pos)
{
	t_stack	*s;

	s = &ps->a;
	if (on_b)
		s = &ps->b;
	if (pos <= s->size / 2)
	{
		while (pos-- > 0)
			do_op(ps, RA + on_b);
	}
	else
	{
		pos = s->size - pos;
		while (pos-- > 0)
			do_op(ps, RRA + on_b);
	}
}

/* two or three numbers in a: at most two operations */
void	sort_three(t_ps *ps)
{
	int	x;
	int	y;
	int	z;

	if (ps->a.size == 2 && at(&ps->a, 0) > at(&ps->a, 1))
		do_op(ps, SA);
	if (ps->a.size != 3)
		return ;
	x = at(&ps->a, 0);
	y = at(&ps->a, 1);
	z = at(&ps->a, 2);
	if (x > y && x > z)
		do_op(ps, RA);
	else if (y > x && y > z)
		do_op(ps, RRA);
	if (at(&ps->a, 0) > at(&ps->a, 1))
		do_op(ps, SA);
}
