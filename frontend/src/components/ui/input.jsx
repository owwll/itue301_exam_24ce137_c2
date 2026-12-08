import * as React from 'react';
import { cn } from '@/lib/utils';

const Input = React.forwardRef(({ className, type = 'text', ...props }, ref) => (
  <input
    type={type}
    ref={ref}
    className={cn(
      'squircle flex h-10 w-full rounded-[10px] border border-[#D4D8CE] bg-white px-3 py-2 text-sm text-[#1A241F] placeholder:text-[#7E8780] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BC1C68] focus-visible:border-[#BC1C68] disabled:cursor-not-allowed disabled:bg-[#F7F7F2] disabled:opacity-60',
      className
    )}
    {...props}
  />
));
Input.displayName = 'Input';

export { Input };
