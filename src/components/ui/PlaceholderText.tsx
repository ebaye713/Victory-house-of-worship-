import type { ReactNode } from 'react';

interface PlaceholderTextProps {
  children: ReactNode;
  tone?: 'dark' | 'light';
  className?: string;
}

export function PlaceholderText({
  children,
  tone = 'dark',
  className = '',
}: PlaceholderTextProps) {
  const isBracketPlaceholder =
    typeof children === 'string' &&
    children.trim().startsWith('[') &&
    children.trim().endsWith(']');

  if (!isBracketPlaceholder) {
    return <span className={className}>{children}</span>;
  }

  const style =
    tone === 'dark'
      ? 'decoration-[#C9A45C]/65'
      : 'decoration-[#9E7E41]/65';

  return (
    <span
      className={`underline decoration-dotted underline-offset-[5px] ${style} ${className}`}
    >
      {children}
    </span>
  );
}
