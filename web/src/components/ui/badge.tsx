import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium transition-colors',
  {
    variants: {
      variant: {
        default: 'border-[#1B4332]/20 bg-[#E8F0EB] text-[#1B4332]',
        amber: 'border-[#F59E0B]/40 bg-[#FEF3C7] text-[#92400E]',
        neutral: 'border-[#E4DDD0] bg-[#F3EDE2] text-[#4B5952]',
        outline: 'border-[#CFC5B4] bg-white text-[#4B5952]',
        danger: 'border-[#991B1B]/25 bg-[#FEF2F2] text-[#991B1B]',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />
}
