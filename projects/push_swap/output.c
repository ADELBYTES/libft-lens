/* ************************************************************************** */
/*                                                                            */
/*                                                        :::      ::::::::   */
/*   output.c                                           :+:      :+:    :+:   */
/*                                                    +:+ +:+         +:+     */
/*   By: lens <lens@student.42.fr>                  +#+  +:+       +#+        */
/*                                                +#+#+#+#+#+   +#+           */
/*   Created: 2026/11/29 12:00:00 by lens              #+#    #+#             */
/*   Updated: 2026/11/29 12:00:00 by lens             ###   ########.fr       */
/*                                                                            */
/* ************************************************************************** */

#include "push_swap.h"

static void	apply(t_ps *ps, int op)
{
	if (op == SA || op == SS)
		swap_top(&ps->a);
	if (op == SB || op == SS)
		swap_top(&ps->b);
	if (op == PA)
		push_top(&ps->b, &ps->a);
	if (op == PB)
		push_top(&ps->a, &ps->b);
	if (op == RA || op == RR)
		rotate(&ps->a);
	if (op == RB || op == RR)
		rotate(&ps->b);
	if (op == RRA || op == RRR)
		rrotate(&ps->a);
	if (op == RRB || op == RRR)
		rrotate(&ps->b);
}

void	flush_out(t_ps *ps)
{
	if (ps->len > 0)
		write(1, ps->out, ps->len);
	ps->len = 0;
}

/* applies one operation, counts it, and queues its name and a newline */
void	do_op(t_ps *ps, int op)
{
	char	*names;
	int		len;
	int		k;

	names = "sa sb ss pa pb ra rb rr rrarrbrrr";
	len = 2;
	if (op >= RRA)
		len = 3;
	apply(ps, op);
	ps->counts[op]++;
	if (ps->len + 4 > OUT_SIZE)
		flush_out(ps);
	k = 0;
	while (k < len)
	{
		ps->out[ps->len++] = names[op * 3 + k];
		k++;
	}
	ps->out[ps->len++] = '\n';
}
