import * as React from 'react';
import { cn } from '@/lib/utils';

const Input = React.forwardRef(({ className, type = 'text', ...props }, ref) => (
  <input
    type={type}
    ref={ref}
    className={cn(
      'flex h-10 w-full rounded-md border border-[#D4D8CE] bg-white px-3 py-2 text-sm text-[#1A241F] placeholder:text-[#7E8780] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#253D32] focus-visible:border-[#253D32] disabled:cursor-not-allowed disabled:bg-[#F7F7F2] disabled:opacity-60',
      className
    )}
    {...props}
  />
));
Input.displayName = 'Input';

export { Input };
