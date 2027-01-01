export function Card({ children, padding = 'md' }: { children: React.ReactNode; padding?: 'sm' | 'md' | 'lg' }) {
  const paddings: Record<string, string> = {
    sm: '16px',
    md: '24px',
    lg: '32px',
  };
  return (
    <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e5e7eb', padding: paddings[padding] }}>
      {children}
    </div>
  );
}
