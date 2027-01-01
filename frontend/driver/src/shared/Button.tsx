export function Button({ children, type = 'button', variant = 'primary', disabled, onClick, style }: { children: React.ReactNode; type?: string; variant?: 'primary' | 'secondary' | 'danger'; disabled?: boolean; onClick?: () => void; style?: React.CSSProperties }) {
  const variants: Record<string, React.CSSProperties> = {
    primary: { background: '#3b82f6', color: '#fff' },
    secondary: { background: '#e5e7eb', color: '#111827' },
    danger: { background: '#ef4444', color: '#fff' },
  };
  const base: React.CSSProperties = { padding: '8px 16px', borderRadius: 6, border: 'none', cursor: 'pointer', fontWeight: '600', fontSize: 14 };
  const variantStyle = variants[variant] ?? variants.primary;
  return (
    <button type={type as any} disabled={disabled} onClick={onClick} style={{ ...base, ...variantStyle, ...style }}>
      {children}
    </button>
  );
}
