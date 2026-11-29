/* ************************************************************************** */
/*                                                                            */
/*                                                        :::      ::::::::   */
/*   medium.c                                           :+:      :+:    :+:   */
/*                                                    +:+ +:+         +:+     */
/*   By: lens <lens@student.42.fr>                  +#+  +:+       +#+        */
/*                                                +#+#+#+#+#+   +#+           */
/*   Created: 2026/11/29 12:00:00 by lens              #+#    #+#             */
/*   Updated: 2026/11/29 12:00:00 by lens             ###   ########.fr       */
/*                                                                            */
/* ************************************************************************** */

#include "push_swap.h"

/* about one and a half times the square root of n: the window of ranks */
static int	chunk_size(int n)
{
	int	root;

	root = 1;
	while ((root + 1) * (root + 1) <= n)
		root++;
	return (root * 3 / 2);
}

/* ranks inside a window that slides up as numbers leave a go to b; the
** smallest of them sink to the bottom of b, so b ends up shaped like a
** valley with the largest numbers near its top and bottom */
static void	push_chunks(t_ps *ps)
{
	int	chunk;
	int	pushed;
	int	r;

	chunk = chunk_size(ps->n);
	pushed = 0;
	while (ps->a.size > 0)
	{
		r = at(&ps->a, 0);
		if (r <= pushed + chunk)
		{
			do_op(ps, PB);
			if (r <= pushed && ps->b.size > 1)
				do_op(ps, RB);
			pushed++;
		}
		else
			do_op(ps, RA);
	}
}

/* medium, O(n sqrt n): then the largest of b comes back first each time */
void	sort_medium(t_ps *ps)
{
	push_chunks(ps);
	while (ps->b.size > 0)
	{
		bring_top(ps, 1, index_of(&ps->b, 1));
		do_op(ps, PA);
	}
}
