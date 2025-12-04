import React, { useState } from 'react';
import { AppData, ViewState } from '../types';
import { Trophy, Users, Flag, Wand2, Loader2 } from 'lucide-react';
import { generateGT7Data } from '../services/geminiService';

interface DashboardProps {
  data: AppData;
  onChangeView: (view: ViewState) => void;
  onDataUpdate: (newData: AppData) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ data, onChangeView, onDataUpdate }) => {
  const [isGenerating, setIsGenerating] = useState(false);

  const activeChampionships = data.championships.filter(c => c.status === 'active').length;

  const handleGenerateData = async () => {
    setIsGenerating(true);
    try {
      const generated = await generateGT7Data();
      onDataUpdate({
        ...data,
        drivers: [...data.drivers, ...generated.drivers],
        tracks: [...data.tracks, ...generated.tracks]
      });
    } catch (e) {
      alert("Error generating data. Check API Key.");
    } finally {
      setIsGenerating(false);
    }
  };

  const StatCard = ({ title, count, icon: Icon, color, onClick }: any) => (
    <div 
        onClick={onClick}
        className="bg-slate-800 border border-slate-700 rounded-xl p-6 flex items-center justify-between cursor-pointer hover:border-slate-600 hover:bg-slate-750 transition-all group"
    >
      <div>
        <h3 className="text-slate-400 text-sm font-medium uppercase tracking-wider mb-1">{title}</h3>
        <p className="text-3xl font-bold text-white group-hover:text-red-400 transition-colors">{count}</p>
      </div>
      <div className={`p-4 rounded-full bg-opacity-20 ${color}`}>
        <Icon className={`w-8 h-8 ${color.replace('bg-', 'text-')}`} />
      </div>
    </div>
  );

  return (
    <div className="space-y-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Panel de Control</h1>
        <p className="text-slate-400">Bienvenido a tu gestor de campeonatos de Gran Turismo.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard 
            title="Pilotos Registrados" 
            count={data.drivers.length} 
            icon={Users} 
            color="bg-blue-500" 
            onClick={() => onChangeView('drivers')}
        />
        <StatCard 
            title="Circuitos Disponibles" 
            count={data.tracks.length} 
            icon={Flag} 
            color="bg-green-500" 
            onClick={() => onChangeView('tracks')}
        />
        <StatCard 
            title="Campeonatos Activos" 
            count={activeChampionships} 
            icon={Trophy} 
            color="bg-yellow-500" 
            onClick={() => onChangeView('championships')}
        />
      </div>

      <div className="bg-gradient-to-r from-red-900/40 to-slate-900 border border-red-900/50 rounded-2xl p-8 flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
            <h2 className="text-xl font-bold text-white mb-2">¿Base de datos vacía?</h2>
            <p className="text-slate-300 max-w-lg">
                Utiliza la IA de Gemini para generar pilotos con coches GT realistas y circuitos famosos automáticamente.
            </p>
        </div>
        <button 
            onClick={handleGenerateData}
            disabled={isGenerating || !process.env.API_KEY}
            className="flex items-center gap-2 bg-red-600 hover:bg-red-700 disabled:bg-slate-700 disabled:cursor-not-allowed text-white px-6 py-3 rounded-lg font-medium transition-all shadow-lg shadow-red-900/20"
        >
            {isGenerating ? <Loader2 className="animate-spin w-5 h-5" /> : <Wand2 className="w-5 h-5" />}
            {isGenerating ? 'Generando...' : 'Generar Datos con IA'}
        </button>
      </div>
    </div>
  );
};

export default Dashboard;