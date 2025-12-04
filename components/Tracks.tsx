
import React, { useState } from 'react';
import { AppData, Track } from '../types';
import { generateId } from '../services/storageService';
import { Plus, Trash2, Map, Search, Ruler, Pencil, X, Save, AlertTriangle } from 'lucide-react';

interface TracksProps {
  data: AppData;
  onUpdate: (newData: AppData) => void;
}

const Tracks: React.FC<TracksProps> = ({ data, onUpdate }) => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  
  // Use strings for form state to handle number inputs cleanly (prevents 0 value issues or NaN)
  const [formData, setFormData] = useState({
    name: '',
    lengthKm: '',
    trackImage: ''
  });

  const resetForm = () => {
    setFormData({ name: '', lengthKm: '', trackImage: '' });
    setEditingId(null);
    setIsFormOpen(false);
  };

  const handleEditClick = (track: Track, e: React.MouseEvent) => {
    e.stopPropagation();
    setFormData({
        name: track.name,
        lengthKm: track.lengthKm.toString(),
        trackImage: track.trackImage
    });
    setEditingId(track.id);
    setIsFormOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.lengthKm) return;

    const lengthVal = parseFloat(formData.lengthKm);

    if (editingId) {
        // Edit existing
        const updatedTracks = data.tracks.map(t => 
            t.id === editingId 
                ? { ...t, name: formData.name, lengthKm: lengthVal, trackImage: formData.trackImage || t.trackImage } 
                : t
        );
        onUpdate({
            ...data,
            tracks: updatedTracks
        });
    } else {
        // Add new
        const track: Track = {
          id: generateId(),
          name: formData.name,
          lengthKm: lengthVal,
          trackImage: formData.trackImage || `https://picsum.photos/seed/${generateId()}/400/250`
        };

        onUpdate({
          ...data,
          tracks: [...data.tracks, track]
        });
    }

    resetForm();
  };

  const requestDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Stop event propagation
    e.preventDefault();
    setDeleteId(id);
  };

  const confirmDelete = () => {
    if (deleteId) {
        const newTracks = data.tracks.filter(t => t.id !== deleteId);
        onUpdate({
            ...data,
            tracks: newTracks
        });
        setDeleteId(null);
    }
  };

  const filteredTracks = data.tracks.filter(t => 
    t.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      {/* Delete Confirmation Modal */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <div className="bg-slate-900 border border-slate-700 p-6 rounded-xl shadow-2xl max-w-md w-full animate-in fade-in zoom-in-95">
                <div className="flex items-center gap-3 text-red-500 mb-4">
                    <AlertTriangle className="w-6 h-6" />
                    <h3 className="text-xl font-bold text-white">¿Eliminar circuito?</h3>
                </div>
                <p className="text-slate-400 mb-6">
                    Estás a punto de eliminar este circuito permanentemente. Esta acción no se puede deshacer.
                </p>
                <div className="flex justify-end gap-3">
                    <button 
                        onClick={() => setDeleteId(null)}
                        className="px-4 py-2 text-slate-400 hover:text-white transition-colors"
                    >
                        Cancelar
                    </button>
                    <button 
                        onClick={confirmDelete}
                        className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors flex items-center gap-2"
                    >
                        <Trash2 className="w-4 h-4" /> Sí, eliminar
                    </button>
                </div>
            </div>
        </div>
      )}

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
            <h1 className="text-3xl font-bold text-white">Circuitos</h1>
            <p className="text-slate-400">Administra los trazados disponibles para tus campeonatos.</p>
        </div>
        {!isFormOpen && (
            <button 
                onClick={() => setIsFormOpen(true)}
                className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
            >
                <Plus className="w-4 h-4" />
                Nuevo Circuito
            </button>
        )}
      </div>

      {isFormOpen && (
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 mb-8 animate-in fade-in slide-in-from-top-4 shadow-xl">
             <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                    {editingId ? <Pencil className="w-5 h-5 text-blue-400" /> : <Plus className="w-5 h-5 text-green-400" />}
                    {editingId ? 'Editar Circuito' : 'Añadir Nuevo Circuito'}
                </h3>
                <button onClick={resetForm} className="text-slate-400 hover:text-white">
                    <X className="w-5 h-5" />
                </button>
            </div>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1">
                     <label className="text-xs text-slate-400 uppercase font-semibold">Nombre</label>
                    <input
                        type="text"
                        placeholder="Nombre del Circuito"
                        className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-red-500 outline-none"
                        value={formData.name}
                        onChange={e => setFormData({...formData, name: e.target.value})}
                        required
                    />
                </div>
                <div className="space-y-1">
                     <label className="text-xs text-slate-400 uppercase font-semibold">Longitud (km)</label>
                    <input
                        type="number"
                        step="0.001"
                        placeholder="Longitud"
                        className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-red-500 outline-none"
                        value={formData.lengthKm}
                        onChange={e => setFormData({...formData, lengthKm: e.target.value})}
                        required
                    />
                </div>
                 <div className="space-y-1">
                     <label className="text-xs text-slate-400 uppercase font-semibold">Imagen URL</label>
                    <input
                        type="url"
                        placeholder="http://..."
                        className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-red-500 outline-none"
                        value={formData.trackImage}
                        onChange={e => setFormData({...formData, trackImage: e.target.value})}
                    />
                </div>
                
                <div className="md:col-span-3 flex justify-end gap-3 mt-4">
                    <button type="button" onClick={resetForm} className="px-4 py-2 text-slate-400 hover:text-white transition-colors">Cancelar</button>
                    <button type="submit" className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg font-medium transition-all shadow-lg shadow-red-900/20">
                         <Save className="w-4 h-4" />
                         {editingId ? 'Actualizar Circuito' : 'Guardar Circuito'}
                    </button>
                </div>
            </form>
        </div>
      )}

      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-500 w-5 h-5" />
        <input 
            type="text" 
            placeholder="Buscar circuito..." 
            className="w-full bg-slate-800 border border-slate-700 text-white pl-10 pr-4 py-3 rounded-xl focus:ring-2 focus:ring-red-500 outline-none"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTracks.map(track => (
            <div key={track.id} className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden group hover:border-slate-600 transition-all shadow-sm hover:shadow-md">
                <div className="h-40 overflow-hidden relative">
                    <img src={track.trackImage} alt={track.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900 to-transparent opacity-80" />
                    <div className="absolute bottom-3 left-4 right-4">
                         <h3 className="text-xl font-bold text-white truncate">{track.name}</h3>
                    </div>
                </div>
                <div className="p-4">
                    <div className="flex items-center gap-2 text-slate-400 mb-4">
                        <Ruler className="w-4 h-4" />
                        <span className="text-sm font-medium">{track.lengthKm} km</span>
                    </div>
                    <div className="flex justify-end gap-2 pt-3 border-t border-slate-700/50">
                        <button 
                            type="button"
                            onClick={(e) => handleEditClick(track, e)}
                            className="flex items-center gap-1 text-slate-400 hover:text-blue-400 px-3 py-2 rounded-lg hover:bg-blue-500/10 transition-colors text-sm font-medium z-10"
                        >
                            <Pencil className="w-4 h-4" /> Editar
                        </button>
                        <button 
                            type="button"
                            onClick={(e) => requestDelete(track.id, e)}
                            className="flex items-center gap-1 text-slate-400 hover:text-red-500 px-3 py-2 rounded-lg hover:bg-red-500/10 transition-colors text-sm font-medium z-10"
                        >
                            <Trash2 className="w-4 h-4" /> Borrar
                        </button>
                    </div>
                </div>
            </div>
        ))}
        {filteredTracks.length === 0 && (
            <div className="col-span-full text-center py-12 text-slate-500 bg-slate-800/50 rounded-xl border border-dashed border-slate-700">
                <Map className="w-12 h-12 mx-auto mb-3 opacity-20" />
                <p>No se encontraron circuitos.</p>
            </div>
        )}
      </div>
    </div>
  );
};

export default Tracks;
