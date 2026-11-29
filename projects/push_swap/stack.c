/* ************************************************************************** */
/*                                                                            */
/*                                                        :::      ::::::::   */
/*   stack.c                                            :+:      :+:    :+:   */
/*                                                    +:+ +:+         +:+     */
/*   By: lens <lens@student.42.fr>                  +#+  +:+       +#+        */
/*                                                +#+#+#+#+#+   +#+           */
/*   Created: 2026/11/29 12:00:00 by lens              #+#    #+#             */
/*   Updated: 2026/11/29 12:00:00 by lens             ###   ########.fr       */
/*                                                                            */
/* ************************************************************************** */

#include "push_swap.h"

/* a stack is a ring buffer: position i from the top is at (top + i) % cap,
** so every operation costs the same, whatever the size of the stack */
int	at(t_stack *s, int i)
{
	return (s->v[(s->top + i) % s->cap]);
}

void	swap_top(t_stack *s)
{
	int	first;
	int	second;
	int	tmp;

	if (s->size < 2)
		return ;
	first = s->top;
	second = (s->top + 1) % s->cap;
	tmp = s->v[first];
	s->v[first] = s->v[second];
	s->v[second] = tmp;
}

void	push_top(t_stack *from, t_stack *to)
{
	int	value;

	if (from->size == 0)
		return ;
	value = from->v[from->top];
	from->top = (from->top + 1) % from->cap;
	from->size--;
	to->top = (to->top - 1 + to->cap) % to->cap;
	to->v[to->top] = value;
	to->size++;
}

void	rotate(t_stack *s)
{
	int	value;

	if (s->size < 2)
		return ;
	value = s->v[s->top];
	s->v[(s->top + s->size) % s->cap] = value;
	s->top = (s->top + 1) % s->cap;
}

void	rrotate(t_stack *s)
{
	int	value;

	if (s->size < 2)
		return ;
	value = s->v[(s->top + s->size - 1) % s->cap];
	s->top = (s->top - 1 + s->cap) % s->cap;
	s->v[s->top] = value;
}
