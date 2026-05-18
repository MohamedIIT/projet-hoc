import { useState, useEffect } from 'react';
import {
  HiOutlineUsers,
  HiOutlineBuildingOffice2,
  HiOutlineCalendarDays,
  HiOutlineChartBar,
} from 'react-icons/hi2';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import StatsCard from '../components/StatsCard';
import api from '../api/axios';

// Demo data for charts
const monthlyData = [
  { name: 'Jan', locations: 12, inscriptions: 24 },
  { name: 'Fév', locations: 19, inscriptions: 32 },
  { name: 'Mar', locations: 28, inscriptions: 45 },
  { name: 'Avr', locations: 35, inscriptions: 38 },
  { name: 'Mai', locations: 42, inscriptions: 55 },
  { name: 'Jun', locations: 38, inscriptions: 48 },
];

const pieData = [
  { name: 'Libres', value: 0, color: '#22c55e' },
  { name: 'Loués', value: 0, color: '#6366f1' },
];

export default function Dashboard() {
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await api.get('/admin/stats');
      setStats(response.data);
    } catch (err) {
      // Use demo stats if API not available
      setStats({
        totalUsers: 156,
        totalLocataires: 120,
        totalProprietaires: 36,
        totalProperties: 84,
        propertiesLibre: 52,
        propertiesLoue: 32,
        totalReservations: 67,
        reservationsEnAttente: 12,
        reservationsApprouvees: 48,
      });
    } finally {
      setLoading(false);
    }
  };

  const updatedPieData = [
    { name: 'Libres', value: stats.propertiesLibre || 52, color: '#22c55e' },
    { name: 'Loués', value: stats.propertiesLoue || 32, color: '#6366f1' },
  ];

  if (loading) return <div className="loading-spinner" />;

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Tableau de bord</h1>
        <p>Vue d'ensemble de votre plateforme immobilière</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-4" style={{ marginBottom: 32 }}>
        <StatsCard
          icon={HiOutlineUsers}
          label="Utilisateurs totaux"
          value={stats.totalUsers || 0}
          trend={12}
          gradient="var(--gradient-primary)"
          delay={0}
        />
        <StatsCard
          icon={HiOutlineBuildingOffice2}
          label="Annonces publiées"
          value={stats.totalProperties || 0}
          trend={8}
          gradient="var(--gradient-accent)"
          delay={100}
        />
        <StatsCard
          icon={HiOutlineCalendarDays}
          label="Réservations"
          value={stats.totalReservations || 0}
          trend={15}
          gradient="var(--gradient-success)"
          delay={200}
        />
        <StatsCard
          icon={HiOutlineChartBar}
          label="En attente"
          value={stats.reservationsEnAttente || 0}
          trend={-5}
          gradient="var(--gradient-warning)"
          delay={300}
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-2">
        {/* Area Chart */}
        <div className="card animate-fade-in" style={{ animationDelay: '400ms' }}>
          <h3 style={{ marginBottom: 20, color: 'var(--text-primary)' }}>
            Activité mensuelle
          </h3>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={monthlyData}>
              <defs>
                <linearGradient id="gradLocations" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gradInscriptions" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(99, 102, 241, 0.1)" />
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} />
              <Tooltip
                contentStyle={{
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: 8,
                  color: '#1e293b',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                }}
              />
              <Area type="monotone" dataKey="locations" stroke="#6366f1" fill="url(#gradLocations)" strokeWidth={2} />
              <Area type="monotone" dataKey="inscriptions" stroke="#22c55e" fill="url(#gradInscriptions)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Pie Chart */}
        <div className="card animate-fade-in" style={{ animationDelay: '500ms' }}>
          <h3 style={{ marginBottom: 20, color: 'var(--text-primary)' }}>
            Statut des biens
          </h3>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={updatedPieData}
                cx="50%"
                cy="50%"
                innerRadius={70}
                outerRadius={100}
                paddingAngle={5}
                dataKey="value"
              >
                {updatedPieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Legend
                formatter={(value) => <span style={{ color: '#475569', fontSize: '0.85rem' }}>{value}</span>}
              />
              <Tooltip
                contentStyle={{
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: 8,
                  color: '#1e293b',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Quick Info */}
      <div className="grid grid-cols-3" style={{ marginTop: 32 }}>
        <div className="card animate-fade-in" style={{ animationDelay: '600ms' }}>
          <h4 style={{ color: 'var(--text-secondary)', marginBottom: 12 }}>Locataires</h4>
          <p style={{ fontSize: '1.75rem', fontWeight: 800, fontFamily: 'Outfit', color: 'var(--primary-600)' }}>
            {stats.totalLocataires || 0}
          </p>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 4 }}>comptes actifs</p>
        </div>
        <div className="card animate-fade-in" style={{ animationDelay: '700ms' }}>
          <h4 style={{ color: 'var(--text-secondary)', marginBottom: 12 }}>Propriétaires</h4>
          <p style={{ fontSize: '1.75rem', fontWeight: 800, fontFamily: 'Outfit', color: 'var(--accent-600)' }}>
            {stats.totalProprietaires || 0}
          </p>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 4 }}>comptes vérifiés</p>
        </div>
        <div className="card animate-fade-in" style={{ animationDelay: '800ms' }}>
          <h4 style={{ color: 'var(--text-secondary)', marginBottom: 12 }}>Taux d'occupation</h4>
          <p style={{ fontSize: '1.75rem', fontWeight: 800, fontFamily: 'Outfit', color: 'var(--success-500)' }}>
            {stats.totalProperties
              ? Math.round(((stats.propertiesLoue || 0) / stats.totalProperties) * 100)
              : 38}%
          </p>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 4 }}>des biens loués</p>
        </div>
      </div>
    </div>
  );
}
