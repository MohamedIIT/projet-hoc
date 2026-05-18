import { useState, useEffect } from 'react';
import { HiOutlineCheck, HiOutlineXMark, HiOutlineNoSymbol } from 'react-icons/hi2';
import { toast } from 'react-hot-toast';
import DataTable from '../components/DataTable';
import api from '../api/axios';

export default function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await api.get('/admin/users');
      setUsers(response.data);
    } catch (err) {
      // Demo data
      setUsers([
        { id: 1, fullName: 'Ahmed Benali', email: 'ahmed@email.com', role: 'LOCATAIRE', validated: true, active: true, createdAt: '2026-03-15' },
        { id: 2, fullName: 'Sara Khediri', email: 'sara@email.com', role: 'PROPRIETAIRE', validated: false, active: true, createdAt: '2026-03-20' },
        { id: 3, fullName: 'Karim Mansouri', email: 'karim@email.com', role: 'LOCATAIRE', validated: true, active: true, createdAt: '2026-04-01' },
        { id: 4, fullName: 'Nadia Bouazza', email: 'nadia@email.com', role: 'PROPRIETAIRE', validated: true, active: false, createdAt: '2026-04-05' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleValidate = async (userId) => {
    try {
      await api.put(`/admin/users/${userId}/validate`);
      setUsers(users.map(u => u.id === userId ? { ...u, validated: true } : u));
      toast.success('Utilisateur validé avec succès');
    } catch (err) {
      toast.error('Erreur lors de la validation');
    }
  };

  const handleToggleActive = async (userId) => {
    try {
      await api.put(`/admin/users/${userId}/toggle-active`);
      setUsers(users.map(u => u.id === userId ? { ...u, active: !u.active } : u));
      toast.success('Statut modifié avec succès');
    } catch (err) {
      toast.error('Erreur lors de la modification');
    }
  };

  const filteredUsers = users.filter(u => {
    if (filter === 'pending') return !u.validated;
    if (filter === 'locataire') return u.role === 'LOCATAIRE';
    if (filter === 'proprietaire') return u.role === 'PROPRIETAIRE';
    return true;
  });

  const columns = [
    { key: 'fullName', label: 'Nom complet', render: (val) => (
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{
          width: 32, height: 32, borderRadius: 'var(--radius-full)',
          background: 'var(--gradient-accent)', display: 'flex', alignItems: 'center',
          justifyContent: 'center', fontWeight: 700, fontSize: '0.75rem', color: 'white'
        }}>
          {val?.charAt(0)}
        </div>
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{val}</span>
      </div>
    )},
    { key: 'email', label: 'Email' },
    { key: 'role', label: 'Rôle', render: (val) => (
      <span className={`badge ${val === 'PROPRIETAIRE' ? 'badge-primary' : 'badge-success'}`}>
        {val === 'PROPRIETAIRE' ? 'Propriétaire' : val === 'ADMIN' ? 'Admin' : 'Locataire'}
      </span>
    )},
    { key: 'validated', label: 'Validé', render: (val) => (
      <span className={`badge ${val ? 'badge-success' : 'badge-warning'}`}>
        {val ? '✓ Validé' : '⏳ En attente'}
      </span>
    )},
    { key: 'active', label: 'Actif', render: (val) => (
      <span className={`badge ${val ? 'badge-success' : 'badge-danger'}`}>
        {val ? 'Actif' : 'Désactivé'}
      </span>
    )},
  ];

  if (loading) return <div className="loading-spinner" />;

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Gestion des Utilisateurs</h1>
        <p>{users.length} utilisateurs au total</p>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
        {[
          { key: 'all', label: 'Tous' },
          { key: 'pending', label: 'En attente' },
          { key: 'locataire', label: 'Locataires' },
          { key: 'proprietaire', label: 'Propriétaires' },
        ].map((f) => (
          <button
            key={f.key}
            className={`btn btn-sm ${filter === f.key ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setFilter(f.key)}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="card">
        <DataTable
          columns={columns}
          data={filteredUsers}
          onAction={(row) => (
            <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
              {!row.validated && (
                <button
                  className="btn btn-sm btn-success"
                  onClick={() => handleValidate(row.id)}
                  title="Valider"
                >
                  <HiOutlineCheck size={16} />
                </button>
              )}
              <button
                className={`btn btn-sm ${row.active ? 'btn-danger' : 'btn-success'}`}
                onClick={() => handleToggleActive(row.id)}
                title={row.active ? 'Désactiver' : 'Activer'}
              >
                {row.active ? <HiOutlineNoSymbol size={16} /> : <HiOutlineCheck size={16} />}
              </button>
            </div>
          )}
        />
      </div>
    </div>
  );
}
