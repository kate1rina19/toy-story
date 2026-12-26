import type { ButtonHTMLAttributes } from 'react';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'ghost' };
export default function Button({ variant = 'primary', className = '', ...props }: Props) {
  return <button {...props} className={`inline-flex min-h-14 items-center justify-center rounded-full px-6 font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${variant === 'primary' ? 'bg-coral text-ink hover:bg-coral-dark hover:text-white' : 'bg-white text-ink hover:bg-sky'} ${className}`} />;
}
