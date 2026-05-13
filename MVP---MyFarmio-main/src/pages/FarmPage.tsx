import { useEffect, useState, FormEvent } from "react";
import { Plus, MapPin, Maximize2, Sprout, Loader2 } from "lucide-react";
import { cn } from "@/src/lib/utils";

interface Farm {
  id: number;
  name: string;
  surface: number;
  location: string;
  planting_type: string;
}

export default function FarmPage() {
  const [farms, setFarms] = useState<Farm[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ name: "", surface: "", location: "", planting_type: "Orgánico" });

  useEffect(() => {
    fetchFarms();
  }, []);

  async function fetchFarms() {
    try {
      const res = await fetch("/api/farms");
      const data = await res.json();
      setFarms(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    try {
      const res = await fetch("/api/farms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        setShowModal(false);
        setFormData({ name: "", surface: "", location: "", planting_type: "Orgánico" });
        fetchFarms();
      }
    } catch (error) {
      console.error(error);
    }
  }

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-700">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Gestión de Huertas</h1>
          <p className="text-slate-500 mt-1">Administra tus espacios de cultivo y lotes.</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-slate-900 text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-slate-800 transition-all shadow-lg shadow-slate-200 active:scale-95"
        >
          <Plus className="w-5 h-5" />
          Nueva Huerta
        </button>
      </header>

      {loading ? (
        <div className="flex flex-col items-center justify-center p-20 text-slate-400">
          <Loader2 className="w-10 h-10 animate-spin mb-4" />
          <p>Cargando huertas...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {farms.map((farm) => (
            <div key={farm.id} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition-all group">
              <div className="flex items-center justify-between mb-6">
                <div className="bg-emerald-50 text-emerald-600 p-4 rounded-2xl group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                  <Sprout className="w-6 h-6" />
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Tipo</p>
                  <p className="text-sm font-bold text-slate-900">{farm.planting_type}</p>
                </div>
              </div>
              
              <h2 className="text-xl font-bold text-slate-800 mb-4">{farm.name}</h2>
              
              <div className="space-y-3 pt-4 border-t border-slate-50">
                <div className="flex items-center gap-3 text-slate-600">
                  <Maximize2 className="w-4 h-4" />
                  <span className="text-sm font-medium">{farm.surface} m² de superficie</span>
                </div>
                <div className="flex items-center gap-3 text-slate-600">
                  <MapPin className="w-4 h-4" />
                  <span className="text-sm font-medium">{farm.location}</span>
                </div>
              </div>

              <div className="mt-6 flex gap-2">
                <button className="flex-1 py-3 bg-slate-50 text-slate-700 rounded-xl font-bold text-sm hover:bg-slate-100 transition-colors">Detalles</button>
                <button className="px-4 py-3 bg-slate-50 text-slate-700 rounded-xl hover:bg-slate-100 transition-colors">
                  <Plus className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Basic Modal Implementation */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowModal(false)} />
          <form 
            onSubmit={handleSubmit}
            className="relative bg-white w-full max-w-lg rounded-[2.5rem] p-8 shadow-2xl animate-in zoom-in-95 duration-200"
          >
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Añadir Nueva Huerta</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Nombre</label>
                <input 
                  required
                  type="text" 
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  className="w-full bg-gray-50 border-none rounded-2xl p-4 text-gray-900 focus:ring-2 focus:ring-emerald-500 transition-all"
                  placeholder="Ej: Huerta Principal"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Superficie (m²)</label>
                  <input 
                    required
                    type="number" 
                    value={formData.surface}
                    onChange={e => setFormData({...formData, surface: e.target.value})}
                    className="w-full bg-gray-50 border-none rounded-2xl p-4 text-gray-900 focus:ring-2 focus:ring-emerald-500 transition-all"
                    placeholder="50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Tipo</label>
                  <select 
                    value={formData.planting_type}
                    onChange={e => setFormData({...formData, planting_type: e.target.value})}
                    className="w-full bg-gray-50 border-none rounded-2xl p-4 text-gray-900 focus:ring-2 focus:ring-emerald-500 transition-all"
                  >
                    <option>Orgánico</option>
                    <option>Hidropónico</option>
                    <option>Tradicional</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Ubicación</label>
                <input 
                  required
                  type="text" 
                  value={formData.location}
                  onChange={e => setFormData({...formData, location: e.target.value})}
                  className="w-full bg-gray-50 border-none rounded-2xl p-4 text-gray-900 focus:ring-2 focus:ring-emerald-500 transition-all"
                  placeholder="Sección A / Patio trasero"
                />
              </div>
            </div>
            <div className="mt-8 flex gap-3">
              <button 
                type="button"
                onClick={() => setShowModal(false)}
                className="flex-1 py-4 bg-gray-100 text-gray-600 rounded-2xl font-bold hover:bg-gray-200 transition-all"
              >
                Cancelar
              </button>
              <button 
                type="submit"
                className="flex-1 py-4 bg-emerald-600 text-white rounded-2xl font-bold shadow-lg shadow-emerald-100 hover:bg-emerald-700 transition-all"
              >
                Guardar
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
