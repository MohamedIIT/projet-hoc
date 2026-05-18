import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import DataTable from '../components/DataTable';
import api from '../api/axios';

export default function Reservations() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isDemo, setIsDemo] = useState(false);

  useEffect(() => {
    fetchReservations();
  }, []);

  const fetchReservations = async () => {
    try {
      const response = await api.get('/reservations');
      setReservations(response.data);
      setIsDemo(false);
    } catch (err) {
      // Demo data
      setIsDemo(true);
      setReservations([
        { id: 1, propertyTitle: 'Appartement F3 Ennasr', tenantName: 'Ahmed Benali', startDate: '2026-04-15', endDate: '2027-04-15', status: 'EN_ATTENTE' },
        { id: 2, propertyTitle: 'Villa Bord de Mer', tenantName: 'Karim Mansouri', startDate: '2026-03-01', endDate: '2027-03-01', status: 'APPROUVEE' },
        { id: 3, propertyTitle: 'Studio Meublé Centre', tenantName: 'Nadia Bouazza', startDate: '2026-05-01', endDate: '2026-11-01', status: 'EN_ATTENTE' },
        { id: 4, propertyTitle: 'Duplex Jardin', tenantName: 'Sara Khediri', startDate: '2026-02-01', endDate: '2027-02-01', status: 'REFUSEE' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (id, status) => {
    if (isDemo) {
      // Demo mode: update locally
      setReservations(reservations.map(r => r.id === id ? { ...r, status } : r));
      toast.success(`Réservation ${status === 'APPROUVEE' ? 'approuvée' : 'refusée'}`);
      return;
    }
    try {
      await api.put(`/reservations/${id}/status?status=${status}`);
      setReservations(reservations.map(r => r.id === id ? { ...r, status } : r));
      toast.success(`Réservation ${status === 'APPROUVEE' ? 'approuvée' : 'refusée'}`);
    } catch (err) {
      toast.error('Erreur lors de la mise à jour');
    }
  };

  const statusConfig = {
    EN_ATTENTE: { label: '⏳ En attente', class: 'badge-warning' },
    APPROUVEE: { label: '✓ Approuvée', class: 'badge-success' },
    REFUSEE: { label: '✗ Refusée', class: 'badge-danger' },
    ANNULEE: { label: '✗ Annulée', class: 'badge-danger' },
  };

  const columns = [
    { key: 'propertyTitle', label: 'Bien', render: (val) => (
      <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{val}</span>
    )},
    { key: 'tenantName', label: 'Locataire' },
    { key: 'startDate', label: 'Début' },
    { key: 'endDate', label: 'Fin' },
    { key: 'status', label: 'Statut', render: (val) => {
      const cfg = statusConfig[val] || statusConfig.EN_ATTENTE;
      return <span className={`badge ${cfg.class}`}>{cfg.label}</span>;
    }},
  ];

  if (loading) return <div className="loading-spinner" />;

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Gestion des Réservations</h1>
        <p>{reservations.length} réservations au total</p>
      </div>

      <div className="card">
        <DataTable
          columns={columns}
          data={reservations}
          onAction={(row) =>
            row.status === 'EN_ATTENTE' ? (
              <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                <button
                  className="btn btn-sm btn-success"
                  onClick={() => handleUpdateStatus(row.id, 'APPROUVEE')}
                >
                  Approuver
                </button>
                <button
                  className="btn btn-sm btn-danger"
                  onClick={() => handleUpdateStatus(row.id, 'REFUSEE')}
                >
                  Refuser
                </button>
              </div>
            ) : null
          }
        />
      </div>
    </div>
  );
}
