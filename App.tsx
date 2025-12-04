import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import Drivers from './components/Drivers';
import Tracks from './components/Tracks';
import ChampionshipsList from './components/ChampionshipsList';
import CreateChampionship from './components/CreateChampionship';
import ChampionshipDetail from './components/ChampionshipDetail';
import { AppData, ViewState, Championship } from './types';
import { loadData, saveData } from './services/storageService';

const App: React.FC = () => {
  const [data, setData] = useState<AppData>({ drivers: [], tracks: [], championships: [] });
  const [currentView, setCurrentView] = useState<ViewState>('dashboard');
  const [selectedChampionshipId, setSelectedChampionshipId] = useState<string | null>(null);

  useEffect(() => {
    const loaded = loadData();
    setData(loaded);
  }, []);

  const handleDataUpdate = (newData: AppData) => {
    setData(newData);
    saveData(newData);
  };

  const handleChampionshipSelect = (id: string) => {
    setSelectedChampionshipId(id);
    setCurrentView('championship-detail');
  };

  const handleChampionshipUpdate = (updatedChamp: Championship) => {
     const newData = {
         ...data,
         championships: data.championships.map(c => c.id === updatedChamp.id ? updatedChamp : c)
     };
     handleDataUpdate(newData);
  };

  const renderContent = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard data={data} onChangeView={setCurrentView} onDataUpdate={handleDataUpdate} />;
      case 'drivers':
        return <Drivers data={data} onUpdate={handleDataUpdate} />;
      case 'tracks':
        return <Tracks data={data} onUpdate={handleDataUpdate} />;
      case 'championships':
        return (
            <ChampionshipsList 
                championships={data.championships} 
                onNew={() => setCurrentView('create-championship')}
                onSelect={handleChampionshipSelect}
                onDelete={(id) => handleDataUpdate({...data, championships: data.championships.filter(c => c.id !== id)})}
            />
        );
      case 'create-championship':
        return (
            <CreateChampionship 
                data={data} 
                onCancel={() => setCurrentView('championships')}
                onSave={(newChamp) => {
                    handleDataUpdate({...data, championships: [...data.championships, newChamp]});
                    setCurrentView('championships');
                }}
            />
        );
      case 'championship-detail':
        const selectedChamp = data.championships.find(c => c.id === selectedChampionshipId);
        if (!selectedChamp) return <div>Error: Campeonato no encontrado</div>;
        return (
            <ChampionshipDetail 
                championship={selectedChamp}
                data={data}
                onUpdate={handleChampionshipUpdate}
                onBack={() => setCurrentView('championships')}
            />
        );
      default:
        return <Dashboard data={data} onChangeView={setCurrentView} onDataUpdate={handleDataUpdate} />;
    }
  };

  return (
    <Layout currentView={currentView} onChangeView={setCurrentView}>
      {renderContent()}
    </Layout>
  );
};

export default App;