import React, { useState } from 'react';
import { Championship } from '../types';
import { Plus, Trophy, Calendar, Trash2, AlertTriangle } from 'lucide-react';

interface Props {
  championships: Championship[];
  onNew: () => void;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
}

const ChampionshipsList: React.FC<Props> = ({ championships, onNew, onSelect, onDelete }) => {
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const requestDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setDeleteId(id);
  };

  const confirmDelete = () => {
    if (deleteId) {
        onDelete(deleteId);
        setDeleteId(null);
    }
  };

  return (
    <div>
       {/* Delete Confirmation Modal */}
       {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <div className="bg-slate-900 border border-slate-700 p-6 rounded-xl shadow-2xl max-w-md w-full animate-in fade-in zoom-in-95">
                <div className="flex items-center gap-3 text-red-500 mb-4">
                    <AlertTriangle className="w-6 h-6" />
                    <h3 className="text-xl font-bold text-white">¿Eliminar campeonato?</h3>
                </div>
                <p className="text-slate-400 mb-6">
                    Estás a punto de eliminar este campeonato y todo su historial de carreras. Esta acción no se puede deshacer.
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
            <h1 className="text-3xl font-bold text-white">Campeonatos</h1>
            <p className="text-slate-400">Historial de torneos y competiciones activas.</p>
        </div>
        <button 
            onClick={onNew}
            className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
        >
            <Plus className="w-4 h-4" />
            Nuevo Campeonato
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {championships.map(champ => (
             <div 
                key={champ.id} 
                onClick={() => onSelect(champ.id)}
                className="bg-slate-800 border border-slate-700 rounded-xl p-6 cursor-pointer hover:border-red-500/50 transition-all group relative overflow-hidden"
            >
                <div className={`absolute top-0 right-0 p-2 text-xs font-bold uppercase tracking-wider rounded-bl-lg ${champ.status === 'active' ? 'bg-green-500/20 text-green-400' : 'bg-slate-700 text-slate-400'}`}>
                    {champ.status === 'active' ? 'Activo' : 'Finalizado'}
                </div>
                
                <div className="flex items-center gap-4 mb-4">
                    <div className="p-3 bg-red-600/10 text-red-500 rounded-lg group-hover:bg-red-600 group-hover:text-white transition-colors">
                        <Trophy className="w-8 h-8" />
                    </div>
                    <div>
                        <h3 className="text-xl font-bold text-white">{champ.name}</h3>
                        <p className="text-slate-400 text-sm flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {new Date(champ.createdAt).toLocaleDateString()}
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mt-4 pt-4 border-t border-slate-700/50">
                    <div className="text-center">
                        <p className="text-slate-500 text-xs uppercase">Pilotos</p>
                        <p className="text-white font-bold text-lg">{champ.driverIds.length}</p>
                    </div>
                    <div className="text-center">
                        <p className="text-slate-500 text-xs uppercase">Carreras</p>
                        <p className="text-white font-bold text-lg">{champ.results.length} / {champ.trackIds.length}</p>
                    </div>
                </div>

                {/* Delete Button */}
                <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                        onClick={(e) => requestDelete(champ.id, e)}
                        className="p-2 text-slate-500 hover:text-red-500 hover:bg-red-500/10 rounded-full transition-colors"
                        title="Eliminar campeonato"
                    >
                        <Trash2 className="w-5 h-5" />
                    </button>
                </div>
            </div>
        ))}
         {championships.length === 0 && (
            <div className="col-span-full text-center py-16 text-slate-500 bg-slate-800/30 rounded-xl border border-dashed border-slate-700">
                <Trophy className="w-16 h-16 mx-auto mb-4 opacity-20" />
                <p className="text-lg">No has creado ningún campeonato todavía.</p>
                <button onClick={onNew} className="mt-4 text-red-500 hover:text-red-400 font-medium">Crear el primero</button>
            </div>
        )}
      </div>
    </div>
  );
};

export default ChampionshipsList;