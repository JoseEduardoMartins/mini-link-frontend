import * as React from 'react';
import { cn } from '@/utils/cn';

export type SelectNativeProps = React.SelectHTMLAttributes<HTMLSelectElement>;

/** Select nativo estilizado como as demais primitivas (sem dependência extra). */
const SelectNative = React.forwardRef<HTMLSelectElement, SelectNativeProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <select
        ref={ref}
        className={cn(
          'flex h-10 w-full rounded-md border border-input bg-card px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
          className,
        )}
        {...props}
      >
        {children}
      </select>
    );
  },
);
SelectNative.displayName = 'SelectNative';

export { SelectNative };
