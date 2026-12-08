import * as React from 'react';
import { ChevronDown, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

const Select = React.forwardRef(
  ({ className, children, value, onChange, disabled = false, id, 'aria-label': ariaLabel }, ref) => {
    const [open, setOpen] = React.useState(false);
    const containerRef = React.useRef(null);

    const options = React.useMemo(() => {
      const items = [];
      React.Children.forEach(children, (child) => {
        if (!React.isValidElement(child)) return;
        const optValue =
          child.props.value !== undefined ? String(child.props.value) : String(child.props.children ?? '');
        const label = React.Children.toArray(child.props.children)
          .map((part) => (typeof part === 'string' || typeof part === 'number' ? String(part) : ''))
          .join('');
        items.push({
          value: optValue,
          label: label || optValue,
          disabled: Boolean(child.props.disabled)
        });
      });
      return items;
    }, [children]);

    const currentValue = value !== undefined && value !== null ? String(value) : '';
    const selectedOption = options.find((opt) => opt.value === currentValue) || options[0];

    React.useEffect(() => {
      if (!open) return undefined;
      const handleOutside = (e) => {
        if (containerRef.current && !containerRef.current.contains(e.target)) {
          setOpen(false);
        }
      };
      const handleKeyDown = (e) => {
        if (e.key === 'Escape') setOpen(false);
      };
      document.addEventListener('mousedown', handleOutside);
      window.addEventListener('keydown', handleKeyDown);
      return () => {
        document.removeEventListener('mousedown', handleOutside);
        window.removeEventListener('keydown', handleKeyDown);
      };
    }, [open]);

    const handleSelect = (opt) => {
      if (opt.disabled) return;
      if (onChange) {
        onChange({ target: { value: opt.value } });
      }
      setOpen(false);
    };

    return (
      <div ref={containerRef} className={cn('relative w-full', className)}>
        <button
          ref={ref}
          id={id}
          type="button"
          role="combobox"
          aria-expanded={open}
          aria-label={ariaLabel}
          disabled={disabled}
          onClick={() => !disabled && setOpen((prev) => !prev)}
          className={cn(
            'squircle flex h-10 w-full items-center justify-between gap-2 rounded-[10px] border border-[#D4D8CE] bg-white px-3 py-2 text-left text-sm text-[#1A241F] transition-colors hover:border-[#1CBC73]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1CBC73] focus-visible:border-[#1CBC73] disabled:cursor-not-allowed disabled:bg-[#F7F7F2] disabled:opacity-60',
            open && 'border-[#1CBC73] ring-2 ring-[#1CBC73]/20'
          )}
        >
          <span className="truncate">{selectedOption ? selectedOption.label : 'Select...'}</span>
          <ChevronDown
            className={cn(
              'h-4 w-4 shrink-0 text-[#5C6660] transition-transform duration-150',
              open && 'rotate-180 text-[#14965B]'
            )}
          />
        </button>

        {open && (
          <ul
            role="listbox"
            className="squircle absolute left-0 z-50 mt-1.5 max-h-60 w-full min-w-[10rem] overflow-auto rounded-[12px] border border-[#E2E4DC] bg-white p-1 shadow-lg"
          >
            {options.map((opt) => {
              const isSelected = opt.value === currentValue;
              return (
                <li
                  key={`${opt.value}-${opt.label}`}
                  role="option"
                  aria-selected={isSelected}
                  aria-disabled={opt.disabled}
                  onClick={() => handleSelect(opt)}
                  className={cn(
                    'squircle flex items-center justify-between gap-2 rounded-[8px] px-2.5 py-2 text-sm transition-colors',
                    opt.disabled
                      ? 'cursor-not-allowed text-[#9BA39D] opacity-70'
                      : isSelected
                        ? 'cursor-pointer bg-[#1CBC73] font-semibold text-[#092216]'
                        : 'cursor-pointer text-[#1A241F] hover:bg-[#F7F7F2] hover:text-[#14965B]'
                  )}
                >
                  <span className="truncate">{opt.label}</span>
                  {isSelected && <Check className="h-3.5 w-3.5 shrink-0" />}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    );
  }
);
Select.displayName = 'Select';

export { Select };
