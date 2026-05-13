import { useEffect, useState } from "react";
import { Plus, Package, AlertTriangle, ArrowDown, History, Loader2, MoreVertical } from "lucide-react";
import { cn } from "@/src/lib/utils";

interface InventoryItem {
  id: number;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  min_stock: number;
}

export default function InventoryPage() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInventory();
  }, []);

  async function fetchInventory() {
    try {
      const res = await fetch("/api/inventory");
      const data = await res.json();
      setItems(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  const lowStockItems = items.filter(i => i.quantity <= i.min_stock);

  return (
    <div className="space-y-8 animate-in slide-in-from-right-4 duration-700">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Inventario</h1>
          <p className="text-slate-500 mt-1">Control de suministros, semillas y herramientas.</p>
        </div>
        <button className="bg-slate-900 text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 shadow-lg shadow-slate-200 hover:bg-slate-800 transition-all active:scale-95 text-sm uppercase tracking-widest">
          <Plus className="w-5 h-5" />
          Añadir Insumo
        </button>
      </header>

      {/* Low Stock Alerts */}
      {lowStockItems.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 p-6 rounded-3xl flex items-center gap-6">
          <div className="bg-amber-500 p-4 rounded-2xl text-white shrink-0">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-amber-900">Alerta de Reposición</h2>
            <p className="text-sm text-amber-700 font-medium">Tienes {lowStockItems.length} insumos por debajo del stock mínimo recomendado.</p>
          </div>
          <button className="ml-auto px-4 py-2 bg-white text-amber-800 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-sm hover:shadow-md transition-all border border-amber-200">Revisar lista</button>
        </div>
      )}

      {loading ? (
        <div className="flex flex-col items-center justify-center p-20 text-slate-400">
          <Loader2 className="w-10 h-10 animate-spin mb-4" />
          <p>Cargando inventario...</p>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50/50">
                  <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Insumo</th>
                  <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Categoría</th>
                  <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Cantidad</th>
                  <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Estado</th>
                  <th className="px-6 py-5"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((item) => (
                  <tr key={item.id} className="group hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 border border-slate-100">
                          <Package className="w-5 h-5" />
                        </div>
                        <span className="font-bold text-slate-800">{item.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <span className="text-[9px] font-black text-slate-500 bg-slate-100 px-2 py-1 rounded-md uppercase tracking-widest">
                        {item.category}
                      </span>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex flex-col">
                        <span className="text-base font-bold text-slate-900">{item.quantity} {item.unit}</span>
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Mín: {item.min_stock} {item.unit}</span>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      {item.quantity <= item.min_stock ? (
                        <div className="flex items-center gap-2 text-amber-600 font-bold text-[10px] uppercase tracking-widest">
                          <div className="w-1.5 h-1.5 rounded-full bg-amber-600 animate-pulse" />
                          Stock Bajo
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 text-emerald-600 font-bold text-[10px] uppercase tracking-widest">
                          <div className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                          Suficiente
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-5 text-right">
                      <button className="p-2 text-slate-300 hover:text-slate-900 hover:bg-slate-50 rounded-lg transition-all">
                        <MoreVertical className="w-5 h-5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
