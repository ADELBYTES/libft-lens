/* ************************************************************************** */
/*                                                                            */
/*                                                        :::      ::::::::   */
/*   push_swap.h                                        :+:      :+:    :+:   */
/*                                                    +:+ +:+         +:+     */
/*   By: lens <lens@student.42.fr>                  +#+  +:+       +#+        */
/*                                                +#+#+#+#+#+   +#+           */
/*   Created: 2026/11/29 12:00:00 by lens              #+#    #+#             */
/*   Updated: 2026/11/29 12:00:00 by lens             ###   ########.fr       */
/*                                                                            */
/* ************************************************************************** */

#ifndef PUSH_SWAP_H
# define PUSH_SWAP_H

# include <stdlib.h>
# include <unistd.h>

# define SA 0
# define SB 1
# define SS 2
# define PA 3
# define PB 4
# define RA 5
# define RB 6
# define RR 7
# define RRA 8
# define RRB 9
# define RRR 10

# define S_ADAPTIVE 0
# define S_SIMPLE 1
# define S_MEDIUM 2
# define S_COMPLEX 3

# define OUT_SIZE 4096

typedef struct s_stack
{
	int	*v;
	int	cap;
	int	top;
	int	size;
}	t_stack;

typedef struct s_ps
{
	t_stack	a;
	t_stack	b;
	int		n;
	int		strategy;
	int		used;
	int		bench;
	long	mistakes;
	int		counts[11];
	int		len;
	char	out[OUT_SIZE];
}	t_ps;

int		count_words(int argc, char **argv);
int		parse_args(t_ps *ps, int argc, char **argv, int *nums);
int		is_space(char c);
int		same(char *a, char *b);
int		read_number(char *s, int len, int *out);
void	init_ps(t_ps *ps);
int		init_stacks(t_ps *ps, int *nums, int n);
void	msort(int *v, int *tmp, int n, long *inv);
int		has_twins(int *sorted, int n);
int		at(t_stack *s, int i);
void	swap_top(t_stack *s);
void	push_top(t_stack *from, t_stack *to);
void	rotate(t_stack *s);
void	rrotate(t_stack *s);
void	do_op(t_ps *ps, int op);
void	flush_out(t_ps *ps);
void	print_bench(t_ps *ps);
int		is_sorted(t_ps *ps);
int		index_of(t_stack *s, int want_max);
void	bring_top(t_ps *ps, int on_b, int pos);
void	sort_three(t_ps *ps);
void	sort_simple(t_ps *ps);
void	sort_medium(t_ps *ps);
void	sort_complex(t_ps *ps);
void	run_strategy(t_ps *ps);

#endif
