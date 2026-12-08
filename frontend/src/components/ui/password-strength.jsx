import { Check, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export function evaluatePassword(password) {
  const checks = {
    length: password.length >= 8,
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
    number: /\d/.test(password),
    special: /[^A-Za-z0-9]/.test(password)
  };
  const score = Object.values(checks).filter(Boolean).length;
  return { checks, score, isStrong: score === 5 };
}

const LEVELS = [
  { label: 'Very Weak', barColor: 'bg-red-500', textColor: 'text-red-700' },
  { label: 'Weak', barColor: 'bg-red-500', textColor: 'text-red-700' },
  { label: 'Fair', barColor: 'bg-orange-500', textColor: 'text-orange-700' },
  { label: 'Good', barColor: 'bg-[#D5A34A]', textColor: 'text-[#8F6518]' },
  { label: 'Strong', barColor: 'bg-[#BC1C68]', textColor: 'text-[#BC1C68]' }
];

function PasswordStrengthMeter({ password, showChecklist = true }) {
  if (!password) return null;

  const { checks, score } = evaluatePassword(password);
  const activeSegments = Math.min(4, Math.max(1, Math.ceil((score / 5) * 4)));
  const level = LEVELS[Math.min(4, Math.max(0, score - 1))];

  const rules = [
    { key: 'length', label: '8+ characters' },
    { key: 'upper', label: 'Uppercase' },
    { key: 'lower', label: 'Lowercase' },
    { key: 'number', label: 'Number' },
    { key: 'special', label: 'Symbol' }
  ];

  return (
    <div className="squircle mt-2 space-y-2 rounded-[10px] border border-[#E2E4DC] bg-[#F7F7F2] p-2.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-[#5C6660]">Password strength</span>
        <span className={cn('font-semibold', level.textColor)}>{level.label}</span>
      </div>

      <div className="grid grid-cols-4 gap-1.5">
        {[1, 2, 3, 4].map((seg) => (
          <div
            key={seg}
            className={cn(
              'h-1.5 rounded-full transition-colors duration-200',
              seg <= activeSegments ? level.barColor : 'bg-[#D4D8CE]'
            )}
          />
        ))}
      </div>

      {showChecklist && (
        <div className="flex flex-wrap gap-x-3 gap-y-1 pt-0.5">
          {rules.map((r) => {
            const ok = checks[r.key];
            return (
              <span
                key={r.key}
                className={cn(
                  'inline-flex items-center gap-1 text-[11px]',
                  ok ? 'font-medium text-[#BC1C68]' : 'text-[#5C6660]'
                )}
              >
                {ok ? <Check className="h-3 w-3" /> : <X className="h-3 w-3 opacity-60" />}
                {r.label}
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default PasswordStrengthMeter;
