import React from 'react';
import { ViewState } from '../types';
import { Trophy, Users, Flag, LayoutDashboard, PlusCircle, Settings } from 'lucide-react';

interface LayoutProps {
  currentView: ViewState;
  onChangeView: (view: ViewState) => void;
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ currentView, onChangeView, children }) => {
  const navItems = [
    { id: 'dashboard', label: 'Inicio', icon: LayoutDashboard },
    { id: 'drivers', label: 'Pilotos', icon: Users },
    { id: 'tracks', label: 'Circuitos', icon: Flag },
    { id: 'championships', label: 'Campeonatos', icon: Trophy },
  ];

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col md:flex-row font-sans">
      {/* Sidebar Mobile */}
      <div className="md:hidden bg-slate-950 p-4 flex justify-between items-center border-b border-slate-800 sticky top-0 z-50">
        <div className="flex items-center gap-2 font-bold text-xl text-red-500">
            <Trophy className="w-6 h-6" />
            <span>GT7 Manager</span>
        </div>
        <div className="flex gap-4">
            {navItems.map(item => (
                <button 
                    key={item.id}
                    onClick={() => onChangeView(item.id as ViewState)}
                    className={`${currentView === item.id ? 'text-red-500' : 'text-slate-400'}`}
                >
                    <item.icon className="w-6 h-6" />
                </button>
            ))}
        </div>
      </div>

      {/* Sidebar Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-slate-950 border-r border-slate-800 p-6 sticky top-0 h-screen">
        <div className="flex items-center gap-3 font-bold text-2xl text-red-500 mb-10">
          <Trophy className="w-8 h-8" />
          <span>GT7 Manager</span>
        </div>
        
        <nav className="flex flex-col gap-2 flex-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id || (item.id === 'championships' && (currentView === 'championship-detail' || currentView === 'create-championship'));
            return (
              <button
                key={item.id}
                onClick={() => onChangeView(item.id as ViewState)}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                  isActive 
                    ? 'bg-red-600/10 text-red-500 font-medium' 
                    : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                }`}
              >
                <Icon className="w-5 h-5" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="mt-auto pt-6 border-t border-slate-800 text-xs text-slate-500 text-center">
            GT7 Fan Project
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto">
        <div className="max-w-6xl mx-auto">
            {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;