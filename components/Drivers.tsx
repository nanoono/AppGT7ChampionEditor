
import React, { useState, useRef } from 'react';
import { AppData, Driver } from '../types';
import { generateId } from '../services/storageService';
import { Plus, Trash2, Car, User, Search, Pencil, X, Save, AlertTriangle, Camera } from 'lucide-react';

interface DriversProps {
  data: AppData;
  onUpdate: (newData: AppData) => void;
}

// Helper to compress image
const compressImage = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = (event) => {
            const img = new Image();
            img.src = event.target?.result as string;
            img.onload = () => {
                const canvas = document.createElement('canvas');
                const MAX_WIDTH = 800;
                const scaleSize = MAX_WIDTH / img.width;
                
                if (img.width > MAX_WIDTH) {
                     canvas.width = MAX_WIDTH;
                     canvas.height = img.height * scaleSize;
                } else {
                     canvas.width = img.width;
                     canvas.height = img.height;
                }

                const ctx = canvas.getContext('2d');
                ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
                const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
                resolve(dataUrl);
            };
            img.onerror = (err) => reject(err);
        };
        reader.onerror = (err) => reject(err);
    });
};

const Drivers: React.FC<DriversProps> = ({ data, onUpdate }) => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    carModel: '',
    carImage: ''
  });

  const resetForm = () => {
    setFormData({ name: '', carModel: '', carImage: '' });
    setEditingId(null);
    setIsFormOpen(false);
  };

  const handleEditClick = (driver: Driver, e: React.MouseEvent) => {
    e.stopPropagation();
    setFormData({
        name: driver.name,
        carModel: driver.carModel,
        carImage: driver.carImage
    });
    setEditingId(driver.id);
    setIsFormOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.carModel) return;

    if (editingId) {
        const updatedDrivers = data.drivers.map(d => 
            d.id === editingId 
                ? { ...d, name: formData.name, carModel: formData.carModel, carImage: formData.carImage || d.carImage } 
                : d
        );
        onUpdate({ ...data, drivers: updatedDrivers });
    } else {
        const driver: Driver = {
          id: generateId(),
          name: formData.name,
          carModel: formData.carModel,
          carImage: formData.carImage || `https://picsum.photos/seed/${generateId()}/400/250`
        };
        onUpdate({ ...data, drivers: [...data.drivers, driver] });
    }
    resetForm();
  };

  const confirmDelete = () => {
    if (deleteId) {
        onUpdate({ ...data, drivers: data.drivers.filter(d => d.id !== deleteId) });
        setDeleteId(null);
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files[0]) {
          try {
              const compressedBase64 = await compressImage(e.target.files[0]);
              setFormData({ ...formData, carImage: compressedBase64 });
          } catch (error) {
              console.error("Error processing image", error);
              alert("Error al procesar la imagen.");
          }
      }
  };

  const filteredDrivers = data.drivers.filter(d => 
    d.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    d.carModel.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <div className="bg-slate-900 border border-slate-700 p-6 rounded-xl shadow-2xl max-w-md w-full animate-in fade-in zoom-in-95">
                <div className="flex items-center gap-3 text-red-500 mb-4">
                    <AlertTriangle className="w-6 h-6" />
                    <h3 className="text-xl font-bold text-white">¿Eliminar piloto?</h3>
                </div>
                <p className="text-slate-400 mb-6">Esta acción no se puede deshacer.</p>
                <div className="flex justify-end gap-3">
                    <button onClick={() => setDeleteId(null)} className="px-4 py-2 text-slate-400 hover:text-white transition-colors">Cancelar</button>
                    <button onClick={confirmDelete} className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors flex items-center gap-2">
                        <Trash2 className="w-4 h-4" /> Sí, eliminar
                    </button>
                </div>
            </div>
        </div>
      )}

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
            <h1 className="text-3xl font-bold text-white">Pilotos</h1>
            <p className="text-slate-400">Gestiona tu parrilla de corredores.</p>
        </div>
        {!isFormOpen && (
            <button onClick={() => setIsFormOpen(true)} className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-medium transition-colors">
                <Plus className="w-4 h-4" /> Nuevo Piloto
            </button>
        )}
      </div>

      {isFormOpen && (
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 mb-8 animate-in fade-in slide-in-from-top-4 shadow-xl">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                    {editingId ? <Pencil className="w-5 h-5 text-blue-400" /> : <Plus className="w-5 h-5 text-green-400" />}
                    {editingId ? 'Editar Piloto' : 'Añadir Nuevo Piloto'}
                </h3>
                <button onClick={resetForm} className="text-slate-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1">
                    <label className="text-xs text-slate-400 uppercase font-semibold">Nombre</label>
                    <input type="text" placeholder="Nombre" className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-red-500 outline-none" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required />
                </div>
                <div className="space-y-1">
                    <label className="text-xs text-slate-400 uppercase font-semibold">Coche</label>
                    <input type="text" placeholder="Modelo" className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-red-500 outline-none" value={formData.carModel} onChange={e => setFormData({...formData, carModel: e.target.value})} required />
                </div>
                <div className="space-y-1">
                    <label className="text-xs text-slate-400 uppercase font-semibold">Imagen</label>
                    <div className="flex gap-2">
                        <input type="text" placeholder="URL o datos de foto..." className="flex-1 bg-slate-900 border border-slate-700 text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-red-500 outline-none" value={formData.carImage.startsWith('data:') ? 'Imagen capturada' : formData.carImage} onChange={e => setFormData({...formData, carImage: e.target.value})} />
                        <input type="file" accept="image/*" capture="environment" ref={fileInputRef} className="hidden" onChange={handleFileSelect} />
                        <button type="button" onClick={() => fileInputRef.current?.click()} className="bg-slate-700 hover:bg-slate-600 text-white p-2 rounded-lg transition-colors border border-slate-600" title="Cámara">
                            <Camera className="w-5 h-5" />
                        </button>
                    </div>
                </div>
                <div className="md:col-span-3 flex justify-end gap-3 mt-4">
                    <button type="button" onClick={resetForm} className="px-4 py-2 text-slate-400 hover:text-white transition-colors">Cancelar</button>
                    <button type="submit" className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg font-medium transition-all shadow-lg shadow-red-900/20">
                        <Save className="w-4 h-4" /> {editingId ? 'Actualizar' : 'Guardar'}
                    </button>
                </div>
            </form>
        </div>
      )}

      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-500 w-5 h-5" />
        <input type="text" placeholder="Buscar..." className="w-full bg-slate-800 border border-slate-700 text-white pl-10 pr-4 py-3 rounded-xl focus:ring-2 focus:ring-red-500 outline-none" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredDrivers.map(driver => (
            <div key={driver.id} className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden group hover:border-slate-600 transition-all shadow-sm">
                <div className="h-40 overflow-hidden relative">
                    <img src={driver.carImage} alt={driver.carModel} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900 to-transparent opacity-80" />
                    <div className="absolute bottom-3 left-4 right-4">
                         <h3 className="text-xl font-bold text-white truncate">{driver.name}</h3>
                    </div>
                </div>
                <div className="p-4">
                    <div className="flex items-center gap-2 text-slate-400 mb-4">
                        <Car className="w-4 h-4" />
                        <span className="text-sm font-medium">{driver.carModel}</span>
                    </div>
                    <div className="flex justify-end gap-2 pt-3 border-t border-slate-700/50">
                        <button onClick={(e) => handleEditClick(driver, e)} className="flex items-center gap-1 text-slate-400 hover:text-blue-400 px-3 py-2 rounded-lg hover:bg-blue-500/10 transition-colors text-sm font-medium">
                            <Pencil className="w-4 h-4" /> Editar
                        </button>
                        <button onClick={(e) => { e.stopPropagation(); setDeleteId(driver.id); }} className="flex items-center gap-1 text-slate-400 hover:text-red-500 px-3 py-2 rounded-lg hover:bg-red-500/10 transition-colors text-sm font-medium">
                            <Trash2 className="w-4 h-4" /> Borrar
                        </button>
                    </div>
                </div>
            </div>
        ))}
      </div>
    </div>
  );
};

export default Drivers;
