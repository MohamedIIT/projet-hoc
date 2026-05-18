export default function StatsCard({ icon: Icon, label, value, trend, gradient, delay = 0 }) {
  return (
    <div
      className="card animate-fade-in"
      style={{
        position: 'relative',
        overflow: 'hidden',
        animationDelay: `${delay}ms`,
      }}
    >
      {/* Gradient accent bar */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 3,
          background: gradient || 'var(--gradient-primary)',
        }}
      />

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 500, marginBottom: 8 }}>
            {label}
          </p>
          <h2 style={{ fontFamily: 'Outfit', fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)' }}>
            {value}
          </h2>
          {trend && (
            <p style={{
              fontSize: '0.75rem',
              color: trend > 0 ? 'var(--success-500)' : 'var(--danger-500)',
              marginTop: 6,
              fontWeight: 600,
            }}>
              {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}% vs mois dernier
            </p>
          )}
        </div>
        <div
          style={{
            width: 52,
            height: 52,
            borderRadius: 'var(--radius-lg)',
            background: gradient || 'var(--gradient-primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 14px rgba(79, 70, 229, 0.3)',
          }}
        >
          {Icon && <Icon size={24} color="white" />}
        </div>
      </div>
    </div>
  );
}
