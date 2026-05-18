import { useState, useEffect } from 'react';
import { HiOutlineEye, HiOutlineCheck, HiOutlineTrash } from 'react-icons/hi2';
import { toast } from 'react-hot-toast';
import DataTable from '../components/DataTable';
import api from '../api/axios';

export default function Properties() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProperties();
  }, []);

  const fetchProperties = async () => {
    try {
      const response = await api.get('/properties');
      setProperties(response.data);
    } catch (err) {
      // Demo data
      setProperties([
        { id: 1, title: 'Appartement S+2 Les Berges du Lac', city: 'Tunis', price: 1800, rooms: 3, status: 'LIBRE', moderated: true, viewCount: 128, ownerName: 'Mohamed Ben Ali' },
        { id: 2, title: 'Villa avec Piscine La Soukra', city: 'Tunis', price: 5500, rooms: 5, status: 'LOUE', moderated: true, viewCount: 256, ownerName: 'Fatma Trabelsi' },
        { id: 3, title: 'Studio Meublé Centre Sousse', city: 'Sousse', price: 600, rooms: 1, status: 'LIBRE', moderated: false, viewCount: 64, ownerName: 'Sarra Hamdi' },
        { id: 4, title: 'Appartement S+3 La Marsa', city: 'Tunis', price: 2200, rooms: 4, status: 'LIBRE', moderated: true, viewCount: 192, ownerName: 'Mohamed Ben Ali' },
        { id: 5, title: 'Villa S+3 Sfax', city: 'Sfax', price: 2500, rooms: 4, status: 'LIBRE', moderated: true, viewCount: 98, ownerName: 'Fatma Trabelsi' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleModerate = async (propertyId) => {
    try {
      await api.put(`/properties/${propertyId}/moderate`);
      setProperties(properties.map(p => p.id === propertyId ? { ...p, moderated: true } : p));
      toast.success('Annonce approuvée');
    } catch (err) {
      toast.error('Erreur de modération');
    }
  };

  const handleDelete = async (propertyId) => {
    try {
      await api.delete(`/properties/${propertyId}`);
      setProperties(properties.filter(p => p.id !== propertyId));
      toast.success('Annonce supprimée');
    } catch (err) {
      toast.error('Erreur de suppression');
    }
  };

  const columns = [
    { key: 'title', label: 'Titre', render: (val) => (
      <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{val}</span>
    )},
    { key: 'city', label: 'Ville' },
    { key: 'price', label: 'Loyer', render: (val) => (
      <span style={{ fontWeight: 600, color: 'var(--primary-400)' }}>
        {val?.toLocaleString()} TND/mois
      </span>
    )},
    { key: 'rooms', label: 'Pièces' },
    { key: 'status', label: 'Statut', render: (val) => (
      <span className={`badge ${val === 'LIBRE' ? 'badge-success' : 'badge-primary'}`}>
        {val === 'LIBRE' ? '🟢 Libre' : '🔵 Loué'}
      </span>
    )},
    { key: 'moderated', label: 'Modéré', render: (val) => (
      <span className={`badge ${val ? 'badge-success' : 'badge-warning'}`}>
        {val ? '✓ Approuvé' : '⏳ En attente'}
      </span>
    )},
    { key: 'viewCount', label: 'Vues', render: (val) => (
      <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        <HiOutlineEye size={14} /> {val}
      </span>
    )},
  ];

  if (loading) return <div className="loading-spinner" />;

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Gestion des Annonces</h1>
        <p>{properties.length} annonces au total</p>
      </div>

      <div className="card">
        <DataTable
          columns={columns}
          data={properties}
          onAction={(row) => (
            <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
              {!row.moderated && (
                <button
                  className="btn btn-sm btn-success"
                  onClick={() => handleModerate(row.id)}
                  title="Approuver"
                >
                  <HiOutlineCheck size={16} />
                </button>
              )}
              <button
                className="btn btn-sm btn-danger"
                onClick={() => handleDelete(row.id)}
                title="Supprimer"
              >
                <HiOutlineTrash size={16} />
              </button>
            </div>
          )}
        />
      </div>
    </div>
  );
}
