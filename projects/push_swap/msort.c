/* ************************************************************************** */
/*                                                                            */
/*                                                        :::      ::::::::   */
/*   msort.c                                            :+:      :+:    :+:   */
/*                                                    +:+ +:+         +:+     */
/*   By: lens <lens@student.42.fr>                  +#+  +:+       +#+        */
/*                                                +#+#+#+#+#+   +#+           */
/*   Created: 2026/11/29 12:00:00 by lens              #+#    #+#             */
/*   Updated: 2026/11/29 12:00:00 by lens             ###   ########.fr       */
/*                                                                            */
/* ************************************************************************** */

#include "push_swap.h"

/* merges the two sorted halves of v; each time a number of the right half
** goes first, it was after every number left in the left half: mistakes */
static void	merge(int *v, int *tmp, int n, long *inv)
{
	int	half;
	int	i;
	int	j;
	int	k;

	half = n / 2;
	i = 0;
	j = half;
	k = 0;
	while (i < half && j < n)
	{
		if (v[j] < v[i])
		{
			*inv += half - i;
			tmp[k++] = v[j++];
		}
		else
			tmp[k++] = v[i++];
	}
	while (i < half)
		tmp[k++] = v[i++];
	while (j < n)
		tmp[k++] = v[j++];
	while (--k >= 0)
		v[k] = tmp[k];
}

/* merge sort that counts the pairs in the wrong order on the way */
void	msort(int *v, int *tmp, int n, long *inv)
{
	if (n < 2)
		return ;
	msort(v, tmp, n / 2, inv);
	msort(v + n / 2, tmp, n - n / 2, inv);
	merge(v, tmp, n, inv);
}

int	has_twins(int *sorted, int n)
{
	int	i;

	i = 1;
	while (i < n)
	{
		if (sorted[i] == sorted[i - 1])
			return (1);
		i++;
	}
	return (0);
}
