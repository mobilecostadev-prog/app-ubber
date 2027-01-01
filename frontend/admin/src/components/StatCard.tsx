interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: string;
  color?: string;
}

export default function StatCard({ title, value, subtitle, icon, color = '#3b82f6' }: StatCardProps) {
  return (
    <div style={{
      background: '#fff',
      borderRadius: 12,
      padding: 20,
      boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
      border: '1px solid #e5e7eb',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div style={{ fontSize: 12, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 8 }}>
            {title}
          </div>
          <div style={{ fontSize: 32, fontWeight: 'bold', color: '#111827', lineHeight: '1' }}>{value}</div>
          {subtitle && (
            <div style={{ fontSize: 12, color: '#6b7280', marginTop: 4 }}>{subtitle}</div>
          )}
        </div>
        <div style={{
          width: 44,
          height: 44,
          background: color + '1a',
          color,
          borderRadius: 10,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 20,
        }}>
          {icon}
        </div>
      </div>
    </div>
  );
}