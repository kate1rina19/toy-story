import type { ButtonHTMLAttributes } from 'react';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { active?: boolean };
export default function Chip({ active = false, className = '', ...props }: Props) {
  return <button type="button" aria-pressed={active} {...props} className={`rounded-full border-2 px-4 py-2 font-bold ${active ? 'border-coral bg-sky' : 'border-sky-deep bg-white'} ${className}`} />;
}
