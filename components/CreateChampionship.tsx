import React, { useState } from 'react';
import { AppData, Championship } from '../types';
import { generateId } from '../services/storageService';
import { ArrowRight, Check, Trophy, X } from 'lucide-react';

interface Props {
  data: AppData;
  onSave: (c: Championship) => void;
  onCancel: () => void;
}

const CreateChampionship: React.FC<Props> = ({ data, onSave, onCancel }) => {
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [selectedDrivers, setSelectedDrivers] = useState<string[]>([]);
  const [selectedTracks, setSelectedTracks] = useState<string[]>([]);

  const toggleDriver = (id: string) => {
    if (selectedDrivers.includes(id)) {
      setSelectedDrivers(selectedDrivers.filter(d => d !== id));
    } else {
      setSelectedDrivers([...selectedDrivers, id]);
    }
  };

  const toggleTrack = (id: string) => {
    // Allows selecting same track multiple times in future versions, but for now simple toggle
    // Actually, prompt implies order matters. 
    if (selectedTracks.includes(id)) {
      setSelectedTracks(selectedTracks.filter(t => t !== id));
    } else {
      setSelectedTracks([...selectedTracks, id]);
    }
  };

  const handleCreate = () => {
    if (!name || selectedDrivers.length < 2 || selectedTracks.length < 1) return;
    
    const champ: Championship = {
      id: generateId(),
      name,
      driverIds: selectedDrivers,
      trackIds: selectedTracks, // In a real app we might want drag and drop to reorder
      results: [],
      status: 'active',
      createdAt: Date.now()
    };
    onSave(champ);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
            <h1 className="text-3xl font-bold text-white">Nuevo Campeonato</h1>
            <p className="text-slate-400">Paso {step} de 3</p>
        </div>
        <button onClick={onCancel} className="text-slate-400 hover:text-white"><X /></button>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-slate-800 h-2 rounded-full mb-8 overflow-hidden">
        <div className="bg-red-600 h-full transition-all duration-300" style={{ width: `${(step/3)*100}%` }}></div>
      </div>

      {step === 1 && (
        <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
          <div>
            <label className="block text-slate-300 mb-2 font-medium">Nombre del Campeonato</label>
            <input 
              type="text" 
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 text-white p-4 rounded-xl text-lg focus:ring-2 focus:ring-red-500 outline-none"
              placeholder="Ej. Copa GT3 Verano"
              autoFocus
            />
          </div>
          <div className="flex justify-end">
            <button 
                disabled={!name}
                onClick={() => setStep(2)}
                className="flex items-center gap-2 bg-red-600 disabled:bg-slate-700 disabled:text-slate-500 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
            >
                Siguiente <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
          <div className="flex justify-between items-center">
             <h2 className="text-xl text-white font-semibold">Selecciona los Pilotos ({selectedDrivers.length})</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-[50vh] overflow-y-auto pr-2">
            {data.drivers.map(driver => (
              <div 
                key={driver.id}
                onClick={() => toggleDriver(driver.id)}
                className={`cursor-pointer border rounded-xl p-3 flex items-center gap-3 transition-all ${
                  selectedDrivers.includes(driver.id) 
                    ? 'bg-red-600/20 border-red-500' 
                    : 'bg-slate-800 border-slate-700 hover:border-slate-500'
                }`}
              >
                <div className={`w-5 h-5 rounded border flex items-center justify-center ${selectedDrivers.includes(driver.id) ? 'bg-red-500 border-red-500' : 'border-slate-500'}`}>
                    {selectedDrivers.includes(driver.id) && <Check className="w-3 h-3 text-white" />}
                </div>
                <div>
                    <p className="text-white font-medium">{driver.name}</p>
                    <p className="text-xs text-slate-400">{driver.carModel}</p>
                </div>
              </div>
            ))}
            {data.drivers.length === 0 && <p className="text-slate-500 col-span-full">No hay pilotos disponibles. Créalos primero.</p>}
          </div>

          <div className="flex justify-between pt-4 border-t border-slate-800">
            <button onClick={() => setStep(1)} className="text-slate-400 hover:text-white px-4 py-2">Atrás</button>
            <button 
                disabled={selectedDrivers.length < 2}
                onClick={() => setStep(3)}
                className="flex items-center gap-2 bg-red-600 disabled:bg-slate-700 disabled:text-slate-500 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
            >
                Siguiente <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
          <div className="flex justify-between items-center">
             <h2 className="text-xl text-white font-semibold">Selecciona el Calendario ({selectedTracks.length})</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[50vh] overflow-y-auto pr-2">
            {data.tracks.map(track => {
                const isSelected = selectedTracks.includes(track.id);
                const orderIndex = selectedTracks.indexOf(track.id) + 1;
                return (
                    <div 
                        key={track.id}
                        onClick={() => toggleTrack(track.id)}
                        className={`cursor-pointer border rounded-xl p-3 flex items-center gap-4 transition-all ${
                        isSelected
                            ? 'bg-red-600/20 border-red-500' 
                            : 'bg-slate-800 border-slate-700 hover:border-slate-500'
                        }`}
                    >
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${isSelected ? 'bg-red-500 text-white' : 'bg-slate-700 text-slate-400'}`}>
                            {isSelected ? orderIndex : '+'}
                        </div>
                        <div className="flex-1">
                            <p className="text-white font-medium">{track.name}</p>
                            <p className="text-xs text-slate-400">{track.lengthKm} km</p>
                        </div>
                    </div>
                );
            })}
             {data.tracks.length === 0 && <p className="text-slate-500 col-span-full">No hay circuitos disponibles.</p>}
          </div>
          
          <div className="flex justify-between pt-4 border-t border-slate-800">
            <button onClick={() => setStep(2)} className="text-slate-400 hover:text-white px-4 py-2">Atrás</button>
            <button 
                disabled={selectedTracks.length < 1}
                onClick={handleCreate}
                className="flex items-center gap-2 bg-red-600 disabled:bg-slate-700 disabled:text-slate-500 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
            >
                <Trophy className="w-4 h-4" /> Crear Campeonato
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CreateChampionship;