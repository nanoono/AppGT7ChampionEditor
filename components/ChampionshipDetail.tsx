import React, { useState, useMemo } from 'react';
import { AppData, Championship, POINTS_SYSTEM, RaceResult, RacePosition } from '../types';
import { ArrowLeft, Trophy, Flag, CheckCircle, ChevronRight, Save, Timer, Ban } from 'lucide-react';

interface Props {
  championship: Championship;
  data: AppData;
  onUpdate: (c: Championship) => void;
  onBack: () => void;
}

interface EditPositionState {
    driverId: string;
    position: string;
    isNC: boolean;
    hasFastestLap: boolean;
}

const ChampionshipDetail: React.FC<Props> = ({ championship, data, onUpdate, onBack }) => {
  const [selectedTrackId, setSelectedTrackId] = useState<string | null>(null);
  
  // Initialize positions form state
  const [editingPositions, setEditingPositions] = useState<EditPositionState[]>([]);

  // Calculate Standings
  const standings = useMemo(() => {
    const scores: Record<string, { points: number, fastestLaps: number }> = {};
    championship.driverIds.forEach(id => scores[id] = { points: 0, fastestLaps: 0 });

    championship.results.forEach(result => {
        result.positions.forEach(pos => {
            // Points Calculation:
            // 1. If NC (Not Classified), 0 points.
            // 2. Position points based on array.
            // 3. +1 Point for Fastest Lap.
            
            let points = 0;
            
            if (!pos.isNC) {
                points += POINTS_SYSTEM[pos.position - 1] || 0;
            }

            if (pos.hasFastestLap) {
                points += 1;
                if (scores[pos.driverId]) scores[pos.driverId].fastestLaps += 1;
            }

            if (scores[pos.driverId]) {
                scores[pos.driverId].points += points;
            }
        });
    });

    return Object.entries(scores)
        .map(([driverId, scoreData]) => ({
            driver: data.drivers.find(d => d.id === driverId)!,
            points: scoreData.points,
            fastestLaps: scoreData.fastestLaps
        }))
        .filter(entry => entry.driver) // Safety check
        .sort((a, b) => {
            if (b.points !== a.points) return b.points - a.points;
            return b.fastestLaps - a.fastestLaps; // Tie breaker: most fastest laps
        });
  }, [championship, data.drivers]);

  const handleTrackClick = (trackId: string) => {
    const existingResult = championship.results.find(r => r.trackId === trackId);
    
    const initialPositions: EditPositionState[] = championship.driverIds.map(dId => {
        const existingPos = existingResult?.positions.find(p => p.driverId === dId);
        return {
            driverId: dId,
            position: existingPos ? existingPos.position.toString() : '',
            isNC: existingPos?.isNC || false,
            hasFastestLap: existingPos?.hasFastestLap || false
        };
    });

    setEditingPositions(initialPositions);
    setSelectedTrackId(trackId);
  };

  const saveRaceResults = () => {
    if (!selectedTrackId) return;

    // Validation
    const usedPositions = new Set();
    const cleanPositions: RacePosition[] = [];
    
    for (const p of editingPositions) {
        if (p.isNC) {
            // If NC, position is irrelevant for points but we save it as max+1 or just ignore it in display
            // We'll store it with position 999 or simply keep the user input if any, but logically it's NC.
            cleanPositions.push({ 
                driverId: p.driverId, 
                position: 999, 
                isNC: true, 
                hasFastestLap: p.hasFastestLap // Theoretically possible to have fastest lap but DNF/NC
            });
            continue;
        }

        const pos = parseInt(p.position);
        
        if (isNaN(pos) || pos < 1 || pos > championship.driverIds.length) {
            alert(`Posición inválida para el piloto. Debe ser entre 1 y ${championship.driverIds.length}`);
            return;
        }
        if (usedPositions.has(pos)) {
            alert(`Posición duplicada: ${pos}`);
            return;
        }
        usedPositions.add(pos);
        cleanPositions.push({ 
            driverId: p.driverId, 
            position: pos, 
            isNC: false, 
            hasFastestLap: p.hasFastestLap 
        });
    }

    const newResult: RaceResult = {
        trackId: selectedTrackId,
        positions: cleanPositions
    };

    const otherResults = championship.results.filter(r => r.trackId !== selectedTrackId);
    
    const isComplete = championship.trackIds.every(tid => 
        tid === selectedTrackId ? true : otherResults.some(r => r.trackId === tid)
    );

    const updatedChampionship: Championship = {
        ...championship,
        results: [...otherResults, newResult],
        status: isComplete ? 'completed' : 'active'
    };

    onUpdate(updatedChampionship);
    setSelectedTrackId(null);
  };

  const toggleFastestLap = (driverId: string) => {
      // Toggle for specific driver, uncheck for others (usually only 1 fastest lap)
      // Although strictly speaking we can enforce single selection here
      setEditingPositions(prev => prev.map(p => ({
          ...p,
          hasFastestLap: p.driverId === driverId ? !p.hasFastestLap : false
      })));
  };

  if (selectedTrackId) {
    const track = data.tracks.find(t => t.id === selectedTrackId);
    return (
        <div className="max-w-3xl mx-auto animate-in fade-in">
             <button onClick={() => setSelectedTrackId(null)} className="flex items-center gap-2 text-slate-400 hover:text-white mb-6">
                <ArrowLeft className="w-4 h-4" /> Volver al Campeonato
            </button>
            
            <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
                <h2 className="text-2xl font-bold text-white mb-2">Resultados: {track?.name}</h2>
                <div className="flex items-center gap-4 text-sm text-slate-400 mb-6 bg-slate-900/50 p-3 rounded-lg border border-slate-700/50">
                    <span className="flex items-center gap-1"><Ban className="w-4 h-4" /> NC = No Clasificado (0 pts)</span>
                    <span className="flex items-center gap-1"><Timer className="w-4 h-4 text-purple-400" /> VR = Vuelta Rápida (+1 pt)</span>
                </div>

                <div className="space-y-2">
                    {/* Header */}
                    <div className="grid grid-cols-12 gap-2 text-xs uppercase text-slate-500 font-bold px-3">
                        <div className="col-span-7 md:col-span-6">Piloto</div>
                        <div className="col-span-2 text-center">Pos</div>
                        <div className="col-span-1 text-center">NC</div>
                        <div className="col-span-1 text-center">VR</div>
                    </div>

                    {editingPositions.map((entry, idx) => {
                        const driver = data.drivers.find(d => d.id === entry.driverId);
                        if (!driver) return null;
                        return (
                            <div key={entry.driverId} className={`grid grid-cols-12 gap-2 items-center bg-slate-900 p-2 rounded-lg border ${entry.isNC ? 'border-red-900/30 opacity-75' : 'border-slate-800'}`}>
                                {/* Driver Info */}
                                <div className="col-span-7 md:col-span-6 flex items-center gap-3">
                                    <div className="w-10 h-10 bg-slate-800 rounded flex-shrink-0 overflow-hidden">
                                         <img src={driver.carImage} className="w-full h-full object-cover" alt="" />
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-white font-medium truncate text-sm">{driver.name}</p>
                                        <p className="text-xs text-slate-500 truncate">{driver.carModel}</p>
                                    </div>
                                </div>

                                {/* Position Input */}
                                <div className="col-span-2 flex justify-center">
                                    <input 
                                        type="number" 
                                        min="1"
                                        disabled={entry.isNC}
                                        className="w-14 bg-slate-800 border border-slate-700 disabled:opacity-30 disabled:border-slate-800 text-white rounded p-2 text-center focus:border-red-500 outline-none font-bold"
                                        value={entry.isNC ? '' : entry.position}
                                        onChange={(e) => {
                                            const newArr = [...editingPositions];
                                            newArr[idx].position = e.target.value;
                                            setEditingPositions(newArr);
                                        }}
                                        placeholder="-"
                                    />
                                </div>

                                {/* NC Checkbox */}
                                <div className="col-span-1 flex justify-center">
                                    <button
                                        onClick={() => {
                                            const newArr = [...editingPositions];
                                            newArr[idx].isNC = !newArr[idx].isNC;
                                            setEditingPositions(newArr);
                                        }}
                                        className={`w-8 h-8 rounded flex items-center justify-center transition-colors ${entry.isNC ? 'bg-red-500/20 text-red-500 border border-red-500' : 'bg-slate-800 text-slate-600 hover:bg-slate-700'}`}
                                        title="No Clasificado"
                                    >
                                        <Ban className="w-4 h-4" />
                                    </button>
                                </div>

                                {/* Fastest Lap Checkbox */}
                                <div className="col-span-1 flex justify-center">
                                    <button
                                        onClick={() => toggleFastestLap(entry.driverId)}
                                        className={`w-8 h-8 rounded flex items-center justify-center transition-colors ${entry.hasFastestLap ? 'bg-purple-500/20 text-purple-400 border border-purple-500' : 'bg-slate-800 text-slate-600 hover:bg-slate-700'}`}
                                        title="Vuelta Rápida"
                                    >
                                        <Timer className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div className="mt-8 flex justify-end">
                    <button 
                        onClick={saveRaceResults}
                        className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-medium shadow-lg shadow-red-900/20"
                    >
                        <Save className="w-4 h-4" /> Guardar Resultados
                    </button>
                </div>
            </div>
        </div>
    );
  }

  return (
    <div>
      <div className="flex items-center gap-4 mb-8">
        <button onClick={onBack} className="p-2 bg-slate-800 rounded-full text-slate-400 hover:text-white hover:bg-slate-700 transition-colors">
            <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
            <h1 className="text-3xl font-bold text-white flex items-center gap-3">
                {championship.name}
                {championship.status === 'completed' && <span className="bg-yellow-500/20 text-yellow-500 text-xs px-2 py-1 rounded font-bold uppercase tracking-wide">Finalizado</span>}
            </h1>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Standings Column */}
        <div className="lg:col-span-2 space-y-6">
            <h3 className="text-xl font-bold text-white flex items-center gap-2"><Trophy className="text-yellow-500" /> Clasificación General</h3>
            <div className="bg-slate-800 rounded-xl overflow-hidden border border-slate-700">
                <table className="w-full text-left">
                    <thead className="bg-slate-900/50 text-slate-400 uppercase text-xs">
                        <tr>
                            <th className="px-6 py-4">Pos</th>
                            <th className="px-6 py-4">Piloto</th>
                            <th className="px-6 py-4 text-center">VR</th>
                            <th className="px-6 py-4 text-right">Puntos</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-700">
                        {standings.map((row, index) => (
                            <tr key={row.driver.id} className="hover:bg-slate-700/30 transition-colors">
                                <td className="px-6 py-4 font-bold text-slate-300">
                                    {index + 1}
                                </td>
                                <td className="px-6 py-4">
                                    <div className="font-medium text-white">{row.driver.name}</div>
                                    <div className="text-slate-400 text-xs">{row.driver.carModel}</div>
                                </td>
                                <td className="px-6 py-4 text-center">
                                    {row.fastestLaps > 0 && (
                                        <div className="inline-flex items-center gap-1 bg-purple-500/10 text-purple-400 px-2 py-1 rounded text-xs font-bold border border-purple-500/20">
                                            <Timer className="w-3 h-3" /> {row.fastestLaps}
                                        </div>
                                    )}
                                </td>
                                <td className="px-6 py-4 text-right font-bold text-white text-lg">{row.points}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>

        {/* Calendar Column */}
        <div className="space-y-6">
            <h3 className="text-xl font-bold text-white flex items-center gap-2"><Flag className="text-red-500" /> Calendario</h3>
            <div className="space-y-3">
                {championship.trackIds.map((trackId, index) => {
                    const track = data.tracks.find(t => t.id === trackId);
                    const isCompleted = championship.results.some(r => r.trackId === trackId);
                    
                    return (
                        <button 
                            key={`${trackId}-${index}`}
                            onClick={() => handleTrackClick(trackId)}
                            className={`w-full text-left flex items-center gap-3 p-3 rounded-lg border transition-all ${
                                isCompleted 
                                    ? 'bg-slate-900 border-green-900/50 opacity-70 hover:opacity-100' 
                                    : 'bg-slate-800 border-slate-700 hover:border-red-500 hover:bg-slate-750'
                            }`}
                        >
                            <div className="flex flex-col items-center justify-center w-10 h-10 rounded bg-slate-950 text-slate-500 font-bold text-sm">
                                {index + 1}
                            </div>
                            <div className="flex-1">
                                <p className="text-slate-200 font-medium">{track?.name}</p>
                                <p className="text-xs text-slate-500">{track?.lengthKm} km</p>
                            </div>
                            {isCompleted ? <CheckCircle className="w-5 h-5 text-green-500" /> : <ChevronRight className="w-5 h-5 text-slate-600" />}
                        </button>
                    );
                })}
            </div>
        </div>
      </div>
    </div>
  );
};

export default ChampionshipDetail;