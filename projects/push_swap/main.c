/* ************************************************************************** */
/*                                                                            */
/*                                                        :::      ::::::::   */
/*   main.c                                             :+:      :+:    :+:   */
/*                                                    +:+ +:+         +:+     */
/*   By: lens <lens@student.42.fr>                  +#+  +:+       +#+        */
/*                                                +#+#+#+#+#+   +#+           */
/*   Created: 2026/11/29 12:00:00 by lens              #+#    #+#             */
/*   Updated: 2026/11/29 12:00:00 by lens             ###   ########.fr       */
/*                                                                            */
/* ************************************************************************** */

#include "push_swap.h"

static void	free_ps(t_ps *ps)
{
	free(ps->a.v);
	free(ps->b.v);
	ps->a.v = NULL;
	ps->b.v = NULL;
}

static int	fail(t_ps *ps, int *nums)
{
	free(nums);
	free_ps(ps);
	write(2, "Error\n", 6);
	return (1);
}

/* usage: ./push_swap [--simple|--medium|--complex|--adaptive] [--bench] n... */
int	main(int argc, char **argv)
{
	t_ps	ps;
	int		*nums;
	int		n;

	if (argc < 2)
		return (0);
	init_ps(&ps);
	nums = malloc(sizeof(int) * (count_words(argc, argv) + 1));
	if (!nums)
		return (fail(&ps, nums));
	n = parse_args(&ps, argc, argv, nums);
	if (n < 0 || (n > 0 && !init_stacks(&ps, nums, n)))
		return (fail(&ps, nums));
	free(nums);
	if (n > 0)
		run_strategy(&ps);
	flush_out(&ps);
	if (ps.bench && n > 0)
		print_bench(&ps);
	free_ps(&ps);
	return (0);
}
