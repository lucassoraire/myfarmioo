import { useEffect, useState } from "react";
import { Plus, TrendingUp, TrendingDown, Wallet, Calendar, Loader2, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { cn } from "@/src/lib/utils";

interface FinanceRecord {
  id: number;
  type: "income" | "expense";
  category: string;
  amount: number;
  description: string;
  date: string;
}

export default function FinancesPage() {
  const [records, setRecords] = useState<FinanceRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFinances();
  }, []);

  async function fetchFinances() {
    try {
      const res = await fetch("/api/finances");
      const data = await res.json();
      setRecords(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  const totalIncome = records.filter(r => r.type === 'income').reduce((acc, r) => acc + r.amount, 0);
  const totalExpense = records.filter(r => r.type === 'expense').reduce((acc, r) => acc + r.amount, 0);
  const balance = totalIncome - totalExpense;

  return (
    <div className="space-y-8 animate-in slide-in-from-right-4 duration-700">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Control Económico</h1>
          <p className="text-slate-500 mt-1">Sigue tus ingresos de cosecha y gastos de insumos.</p>
        </div>
        <div className="flex gap-2">
          <button className="bg-white border border-slate-200 text-red-600 px-6 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-red-50 transition-all active:scale-95 shadow-sm">
            <Plus className="w-4 h-4" />
            Gasto
          </button>
          <button className="bg-slate-900 text-white px-6 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-lg shadow-slate-200 hover:bg-slate-800 transition-all active:scale-95 flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Ingreso
          </button>
        </div>
      </header>

      {/* Financial Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm relative overflow-hidden group">
          <div className="absolute right-0 top-0 p-8 h-full flex items-center opacity-[0.03] transition-opacity group-hover:opacity-10 pointer-events-none">
            <Wallet className="w-32 h-32" />
          </div>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Balance General</p>
          <h2 className={cn(
            "text-4xl font-bold tracking-tighter",
            balance >= 0 ? "text-slate-900" : "text-red-600"
          )}>
            ${balance.toLocaleString()}
          </h2>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-4">Actualizado al día de hoy</p>
        </div>

        <div className="bg-emerald-50 p-8 rounded-3xl border border-emerald-100 relative overflow-hidden">
          <div className="absolute right-6 top-6 bg-emerald-500 text-white p-1 rounded-lg">
            <ArrowUpRight className="w-3 h-3" />
          </div>
          <p className="text-[10px] font-black text-emerald-800 uppercase tracking-widest mb-2">Ingresos</p>
          <h2 className="text-3xl font-bold text-emerald-900 tracking-tighter">
            ${totalIncome.toLocaleString()}
          </h2>
          <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest mt-4">Ventas de cosecha</p>
        </div>

        <div className="bg-slate-100 p-8 rounded-3xl border border-slate-200 relative overflow-hidden">
          <div className="absolute right-6 top-6 bg-slate-400 text-white p-1 rounded-lg">
            <ArrowDownRight className="w-3 h-3" />
          </div>
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Gastos</p>
          <h2 className="text-3xl font-bold text-slate-900 tracking-tighter">
            ${totalExpense.toLocaleString()}
          </h2>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-4">Insumos y logística</p>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center p-20 text-slate-400">
          <Loader2 className="w-10 h-10 animate-spin mb-4" />
          <p>Cargando finanzas...</p>
        </div>
      ) : (
        <section className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden mb-8">
          <div className="p-8 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-800 uppercase tracking-widest">Historial de Transacciones</h2>
            <button className="text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-slate-900 transition-colors">Exportar CSV</button>
          </div>
          <div className="divide-y divide-slate-50 font-medium">
            {records.length === 0 ? (
              <div className="p-20 text-center text-slate-400 italic">No hay transacciones registradas.</div>
            ) : (
              records.map((record) => (
                <div key={record.id} className="p-6 flex items-center justify-between hover:bg-slate-50/50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className={cn(
                      "w-12 h-12 rounded-2xl flex items-center justify-center border",
                      record.type === 'income' 
                        ? "bg-emerald-50 text-emerald-600 border-emerald-100" 
                        : "bg-slate-50 text-slate-600 border-slate-100"
                    )}>
                      {record.type === 'income' ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-800">{record.description || record.category}</h3>
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-0.5">{record.category}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={cn(
                      "text-lg font-bold tracking-tighter",
                      record.type === 'income' ? "text-emerald-600" : "text-slate-900"
                    )}>
                      {record.type === 'income' ? '+' : '-'}${record.amount}
                    </p>
                    <div className="flex items-center gap-1.5 text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] mt-1">
                      <Calendar className="w-3 h-3" />
                      {new Date(record.date).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      )}
    </div>
  );
}
