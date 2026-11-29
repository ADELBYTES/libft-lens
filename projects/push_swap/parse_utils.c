/* ************************************************************************** */
/*                                                                            */
/*                                                        :::      ::::::::   */
/*   parse_utils.c                                      :+:      :+:    :+:   */
/*                                                    +:+ +:+         +:+     */
/*   By: lens <lens@student.42.fr>                  +#+  +:+       +#+        */
/*                                                +#+#+#+#+#+   +#+           */
/*   Created: 2026/11/29 12:00:00 by lens              #+#    #+#             */
/*   Updated: 2026/11/29 12:00:00 by lens             ###   ########.fr       */
/*                                                                            */
/* ************************************************************************** */

#include "push_swap.h"

int	is_space(char c)
{
	return (c == ' ' || (c >= '\t' && c <= '\r'));
}

int	same(char *a, char *b)
{
	int	i;

	i = 0;
	while (a[i] && a[i] == b[i])
		i++;
	return (a[i] == b[i]);
}

/* one word: an optional sign, then digits only, within the int range */
int	read_number(char *s, int len, int *out)
{
	long	value;
	int		sign;
	int		i;

	sign = 1;
	if (s[0] == '-')
		sign = -1;
	i = (s[0] == '+' || s[0] == '-');
	if (i == len)
		return (0);
	value = 0;
	while (i < len)
	{
		if (s[i] < '0' || s[i] > '9')
			return (0);
		value = value * 10 + (s[i] - '0');
		if (value * sign > 2147483647 || value * sign < -2147483648)
			return (0);
		i++;
	}
	*out = (int)(value * sign);
	return (1);
}
