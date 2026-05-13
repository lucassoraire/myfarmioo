import { useEffect, useState } from "react";
import { 
  CloudSun, 
  Sprout, 
  AlertCircle, 
  TrendingUp, 
  Clock, 
  CheckCircle2,
  MapPin,
  Thermometer,
  Droplets
} from "lucide-react";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from "recharts";
import { cn } from "@/src/lib/utils";

const chartData = [
  { name: "Ene", yield: 400 },
  { name: "Feb", yield: 300 },
  { name: "Mar", yield: 600 },
  { name: "Abr", yield: 800 },
  { name: "May", yield: 1250 },
];

interface Stats {
  totalYield: number;
  activeZones: number;
  alerts: number;
  pendingTasks: number;
  lowStock: number;
}

interface Weather {
  main: { temp: number; humidity: number };
  weather: Array<{ description: string; icon: string }>;
  name: string;
}

export default function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [weather, setWeather] = useState<Weather | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const statsRes = await fetch("/api/dashboard/stats");
        const statsData = await statsRes.json();
        setStats(statsData);

        // Fetch weather based on geolocation if permitted, else use default (Madrid/Zaragoza example)
        navigator.geolocation.getCurrentPosition(
          async (pos) => {
            const { latitude, longitude } = pos.coords;
            const weatherRes = await fetch(`/api/weather?lat=${latitude}&lon=${longitude}`);
            if (weatherRes.ok) {
              const weatherData = await weatherRes.json();
              if (weatherData && weatherData.main) {
                setWeather(weatherData);
              }
            }
          },
          async () => {
            // Default location
            const weatherRes = await fetch(`/api/weather?lat=40.4168&lon=-3.7038`);
            if (weatherRes.ok) {
              const weatherData = await weatherRes.json();
              if (weatherData && weatherData.main) {
                setWeather(weatherData);
              }
            }
          }
        );
      } catch (error) {
        console.error("Error fetching dashboard data", error);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 -mx-4 lg:-mx-8 p-4 lg:px-8 bg-white border-b border-slate-200">
        <div>
          <h1 className="text-xl font-semibold text-slate-800">Operational Overview</h1>
          <p className="text-sm text-slate-500 mt-0.5">Region: Central Valley - Sector 7</p>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 bg-amber-50 text-amber-700 px-3 py-1.5 rounded-full text-xs font-bold border border-amber-200">
            <span className="animate-pulse">●</span> {stats?.alerts || 0} CRITICAL ALERTS
          </div>
          
          <div className="bg-gradient-to-br from-blue-50 to-emerald-50 p-4 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4">
            {weather && weather.main ? (
              <>
                <div className="text-3xl">☀️</div>
                <div>
                  <p className="text-2xl font-bold text-slate-800">{weather.main.temp.toFixed(0)}°C</p>
                  <p className="text-[10px] font-bold text-blue-600 uppercase tracking-widest">{weather.weather[0]?.description || 'Clear'}</p>
                </div>
                <div className="flex flex-col items-end pl-4 border-l border-slate-200">
                  <p className="text-xs text-slate-500">Humedad</p>
                  <p className="text-xs font-bold text-slate-800">{weather.main.humidity}%</p>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2 px-4">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Weather unavailable</span>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Yield" 
          value={`${stats?.totalYield || 0}`} 
          desc="kg across all crops" 
          change="+12%"
        />
        <StatCard 
          title="Active Zones" 
          value={`0${stats?.activeZones || 0}`} 
          desc="/ 12 Currently planting" 
        />
        <StatCard 
          title="Soil Health" 
          value="94" 
          desc="% Avg. across zones" 
        />
        <StatCard 
          title="Revenue" 
          value="$4.2k" 
          desc="+8% Current month" 
          change="+8%"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pb-8">
        {/* Analytics Section */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between mb-8">
              <h2 className="font-bold text-slate-800">Crop Productivity Matrix</h2>
              <div className="flex gap-2">
                <span className="px-3 py-1 bg-slate-100 rounded-lg text-[10px] font-bold text-slate-600 uppercase">Weeks</span>
                <span className="px-3 py-1 bg-emerald-100 rounded-lg text-[10px] font-bold text-emerald-700 uppercase">Months</span>
              </div>
            </div>
            <div className="h-[300px] w-full mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorYield" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 600 }} 
                    dy={10}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 600 }}
                  />
                  <Tooltip 
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="yield" 
                    stroke="#10b981" 
                    strokeWidth={3}
                    fillOpacity={1} 
                    fill="url(#colorYield)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-between mt-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest px-8">
              <span>May</span><span>Jun</span><span>Jul</span><span>Aug</span><span>Sep</span><span>Oct</span><span>Nov</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
              <h3 className="font-bold text-slate-800 mb-4 uppercase text-xs tracking-wider">Stock Insumos Críticos</h3>
              <div className="space-y-4">
                 <div className="flex justify-between items-center p-3 bg-slate-50 rounded-2xl border border-slate-100">
                  <div>
                    <p className="text-[10px] font-bold text-slate-700 uppercase tracking-wide">Fertilizante NPK</p>
                    <p className="text-[9px] text-slate-400 uppercase font-semibold">12 bultos restantes</p>
                  </div>
                  <span className="text-amber-500 font-bold text-[10px] uppercase">Bajo</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-slate-50 rounded-2xl border border-slate-100">
                  <div>
                    <p className="text-[10px] font-bold text-slate-700 uppercase tracking-wide">Semillas Tomate</p>
                    <p className="text-[9px] text-slate-400 uppercase font-semibold">4.5 kg en stock</p>
                  </div>
                  <span className="text-emerald-500 font-bold text-[10px] uppercase">OK</span>
                </div>
                <button className="w-full py-3 bg-slate-900 text-white rounded-2xl text-[10px] font-bold mt-2 uppercase tracking-widest hover:bg-slate-800 transition-colors">Solicitar Insumos</button>
              </div>
            </div>
            
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-center">
              <h3 className="font-bold text-slate-800 mb-4 uppercase text-xs tracking-wider">Próxima Cosecha</h3>
              <div className="flex items-center gap-4 bg-emerald-50 p-4 rounded-2xl border border-emerald-100">
                <div className="bg-white p-2 rounded-xl border border-emerald-100 text-emerald-600">
                  <Sprout className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-bold text-emerald-900 uppercase">Tomate Cherry</p>
                  <p className="text-[10px] text-emerald-600 font-semibold uppercase">En 12 días — Est. 15kg</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar Column: Recent Activity & Tasks */}
        <div className="space-y-6">
          <section className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <h2 className="text-sm font-bold text-slate-800 mb-6 flex items-center justify-between uppercase tracking-widest">
              Pending Tasks
              <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded-full text-slate-500">12 TOTAL</span>
            </h2>
            <div className="space-y-3">
              <TaskItem title="Irrigation Check - Zone A" time="Due in 2h" farm="Zone A" />
              <TaskItem title="Manual Harvest - Plots 4-6" time="Priority: High" farm="Zone B" />
              <TaskItem title="Soil PH Testing - Zone C" time="Routine Task" farm="Zone C" />
            </div>
          </section>

          <section className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <h2 className="text-sm font-bold text-slate-800 mb-6 uppercase tracking-widest">Recent Activity</h2>
            <div className="space-y-4">
              <ActivityItem 
                type="harvest" 
                title="Seeded Zone 4: Carrots" 
                desc="" 
                time="10m" 
                color="bg-emerald-400"
              />
              <ActivityItem 
                type="inventory" 
                title="Restock Ammonia (5kg)" 
                desc="" 
                time="4h" 
                color="bg-amber-400"
              />
              <ActivityItem 
                type="finance" 
                title="Report Yield Updated" 
                desc="" 
                time="1d" 
                color="bg-blue-400"
              />
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, desc, change }: any) {
  return (
    <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
      <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">{title}</p>
      <div className="flex items-baseline gap-2 mt-2">
        <span className="text-3xl font-bold text-slate-900">{value}</span>
        {change && <span className="text-emerald-600 font-bold text-sm tracking-tighter">{change}</span>}
      </div>
      <p className="text-[10px] text-slate-400 mt-1 uppercase font-semibold">{desc}</p>
    </div>
  );
}

function TaskItem({ title, time, farm }: any) {
  return (
    <div className="group relative flex items-start gap-3 p-3 rounded-2xl border border-slate-100 hover:bg-slate-50 transition-colors">
      <div className="w-5 h-5 rounded-md border-2 border-slate-200 mt-0.5 shrink-0 group-hover:border-emerald-400 transition-colors" />
      <div>
        <p className="text-xs font-bold text-slate-700 leading-tight">{title}</p>
        <p className="text-[10px] text-slate-400 mt-0.5 underline font-medium">{time}</p>
      </div>
    </div>
  );
}

function ActivityItem({ color, title, time }: any) {
  return (
    <div className="flex items-center gap-3">
      <div className={cn("w-2 h-2 rounded-full shrink-0", color)} />
      <p className="text-[11px] text-slate-600 leading-tight"><b>{title.split(' ')[0]}</b> {title.split(' ').slice(1).join(' ')}</p>
      <span className="ml-auto text-[9px] text-slate-400 font-bold uppercase">{time}</span>
    </div>
  );
}
