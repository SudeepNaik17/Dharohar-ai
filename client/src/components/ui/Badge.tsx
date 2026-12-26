import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/utils/cn';

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wide transition-colors',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-primary text-primary-foreground',
        gold: 'border-gold-400/40 bg-gold-500/15 text-gold-700 dark:text-gold-300',
        navy: 'border-navy-300/40 bg-navy-900/10 text-navy-800 dark:bg-navy-300/15 dark:text-ivory-100',
        sage: 'border-sage-400/40 bg-sage-500/15 text-sage-700 dark:text-sage-300',
        terracotta: 'border-terracotta-400/40 bg-terracotta-500/15 text-terracotta-700 dark:text-terracotta-300',
        outline: 'border-border text-muted-foreground bg-transparent',
        destructive: 'border-destructive/30 bg-destructive/10 text-destructive',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
