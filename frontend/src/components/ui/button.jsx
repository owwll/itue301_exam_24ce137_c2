import * as React from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'squircle inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[10px] text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BC1C68] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F7F2] disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'bg-[#BC1C68] text-white hover:bg-[#9D1656] shadow-sm',
        secondary: 'bg-[#FBF5E8] text-[#5E0C33] border border-[#D5A34A]/50 hover:bg-[#F5E9CE]',
        outline: 'border border-[#BC1C68]/35 bg-white text-[#1A241F] hover:bg-[#F7F7F2]',
        ghost: 'text-[#BC1C68] hover:bg-[#BC1C68]/10',
        destructive: 'bg-red-600 text-white hover:bg-red-700 shadow-sm'
      },
      size: {
        default: 'h-10 px-4 py-2',
        sm: 'h-8 rounded-[10px] px-3 text-xs',
        lg: 'h-11 rounded-[10px] px-6 text-base',
        icon: 'h-9 w-9'
      }
    },
    defaultVariants: {
      variant: 'default',
      size: 'default'
    }
  }
);

const Button = React.forwardRef(({ className, variant, size, type = 'button', ...props }, ref) => (
  <button
    ref={ref}
    type={type}
    className={cn(buttonVariants({ variant, size, className }))}
    {...props}
  />
));
Button.displayName = 'Button';

export { Button, buttonVariants };
