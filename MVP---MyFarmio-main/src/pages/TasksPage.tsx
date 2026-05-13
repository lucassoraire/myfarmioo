import { useEffect, useState } from "react";
import { Plus, CheckCircle2, Clock, Calendar, AlertCircle, Loader2 } from "lucide-react";
import { cn } from "@/src/lib/utils";

interface Task {
  id: number;
  title: string;
  description: string;
  status: "pending" | "done";
  due_date: string;
  farm_name: string;
}

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "pending" | "done">("all");

  useEffect(() => {
    fetchTasks();
  }, []);

  async function fetchTasks() {
    try {
      const res = await fetch("/api/tasks");
      const data = await res.json();
      setTasks(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  const filteredTasks = tasks.filter(t => filter === "all" || t.status === filter);

  return (
    <div className="space-y-8 animate-in slide-in-from-right-4 duration-700">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Actividades</h1>
          <p className="text-slate-500 mt-1">Organiza el trabajo diario en tus cultivos.</p>
        </div>
        <button className="bg-slate-900 text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 shadow-lg shadow-slate-200 hover:bg-slate-800 transition-all active:scale-95 text-sm uppercase tracking-widest">
          <Plus className="w-5 h-5" />
          Nueva Tarea
        </button>
      </header>

      {/* Filter Tabs */}
      <div className="flex bg-white p-1 rounded-2xl border border-slate-200 shadow-sm w-fit">
        {(["all", "pending", "done"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setFilter(t)}
            className={cn(
              "px-6 py-2 rounded-xl text-xs font-bold uppercase transition-all tracking-wider",
              filter === t ? "bg-emerald-600 text-white shadow-md" : "text-slate-400 hover:text-slate-900"
            )}
          >
            {t === 'all' ? 'Todas' : t === 'pending' ? 'Pendientes' : 'Completadas'}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center p-20 text-slate-400">
          <Loader2 className="w-10 h-10 animate-spin mb-4" />
          <p>Cargando tareas...</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredTasks.length === 0 ? (
            <div className="bg-white p-12 rounded-3xl border border-dashed border-slate-200 text-center text-slate-400">
              <ClipboardCheckIcon className="w-12 h-12 mx-auto mb-4 opacity-20" />
              <p className="font-medium">No hay tareas en esta categoría.</p>
            </div>
          ) : (
            filteredTasks.map((task) => (
              <div 
                key={task.id} 
                className={cn(
                  "bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex items-center gap-6 group hover:border-emerald-200 transition-all",
                  task.status === 'done' && "opacity-75 bg-slate-50/50"
                )}
              >
                <button className={cn(
                  "w-12 h-12 rounded-2xl border-2 flex items-center justify-center transition-all shrink-0",
                  task.status === 'done' 
                    ? "bg-emerald-500 border-emerald-500 text-white" 
                    : "border-slate-200 bg-white hover:border-emerald-400"
                )}>
                  {task.status === 'done' ? <CheckCircle2 className="w-6 h-6" /> : <Clock className="w-6 h-6 text-slate-300" />}
                </button>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[9px] font-black text-emerald-600 uppercase tracking-widest bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                      {task.farm_name || "General"}
                    </span>
                    {task.status === 'pending' && (
                      <span className="text-[9px] font-black text-amber-600 uppercase tracking-widest bg-amber-50 px-2 py-0.5 rounded-full border border-amber-100">
                        Pendiente
                      </span>
                    )}
                  </div>
                  <h3 className={cn("text-lg font-bold truncate text-slate-800", task.status === 'done' ? "text-slate-400 line-through" : "")}>
                    {task.title}
                  </h3>
                  <p className="text-sm text-slate-500 mt-1 line-clamp-1 font-medium">{task.description}</p>
                </div>

                <div className="hidden md:flex flex-col items-end shrink-0">
                  <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    <Calendar className="w-3.5 h-3.5" />
                    {task.due_date ? new Date(task.due_date).toLocaleDateString() : 'Sin fecha'}
                  </div>
                  <button className="mt-3 text-[10px] font-black text-slate-900 uppercase tracking-widest hover:underline">Editar</button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

function ClipboardCheckIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect width="8" height="4" x="8" y="2" rx="1" ry="1" />
      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
      <path d="m9 14 2 2 4-4" />
    </svg>
  );
}
