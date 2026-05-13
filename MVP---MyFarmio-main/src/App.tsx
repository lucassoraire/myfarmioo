import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Sidebar from "@/src/components/Sidebar";
import Dashboard from "@/src/pages/Dashboard";
import FarmPage from "@/src/pages/FarmPage";
import TasksPage from "@/src/pages/TasksPage";
import InventoryPage from "@/src/pages/InventoryPage";
import FinancesPage from "@/src/pages/FinancesPage";
import { useEffect, useState } from "react";

// Fallback pages (stubs)
const Placeholder = ({ title }: { title: string }) => (
  <div className="p-8">
    <h1 className="text-3xl font-bold text-gray-900">{title}</h1>
    <p className="mt-4 text-gray-600 italic">Módulo {title} en construcción o ajustes finales.</p>
  </div>
);

export default function App() {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    setIsReady(true);
  }, []);

  if (!isReady) return null;

  return (
    <Router>
      <div className="min-h-screen bg-slate-50 flex font-sans antialiased text-slate-900">
        <Sidebar />
        
        {/* Main Content Area */}
        <main className="flex-1 lg:ml-64 p-4 lg:p-8 pt-20 lg:pt-8 overflow-x-hidden">
          <div className="max-w-7xl mx-auto">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/farm" element={<FarmPage />} />
              <Route path="/tasks" element={<TasksPage />} />
              <Route path="/inventory" element={<InventoryPage />} />
              <Route path="/finances" element={<FinancesPage />} />
              <Route path="/settings" element={<Placeholder title="Ajustes" />} />
            </Routes>
          </div>
        </main>
      </div>
    </Router>
  );
}
