import { NavLink } from "react-router-dom";
import { LayoutDashboard, Sprout, ClipboardCheck, Package, Wallet, Settings, Menu, X } from "lucide-react";
import { useState } from "react";
import { cn } from "@/src/lib/utils";

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/" },
  { icon: Sprout, label: "Huerta", href: "/farm" },
  { icon: ClipboardCheck, label: "Tareas", href: "/tasks" },
  { icon: Package, label: "Inventario", href: "/inventory" },
  { icon: Wallet, label: "Finanzas", href: "/finances" },
  { icon: Settings, label: "Ajustes", href: "/settings" },
];

export default function Sidebar() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Mobile Toggle */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-white border border-gray-200 rounded-lg shadow-sm"
      >
        {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </button>

      {/* Sidebar Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar Sidebar */}
      <aside
        className={cn(
          "fixed top-0 left-0 h-full w-64 bg-emerald-900 flex flex-col z-40 transition-transform duration-300 ease-in-out lg:translate-x-0",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="p-8">
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <div className="w-8 h-8 bg-emerald-400 rounded-lg flex items-center justify-center">
              <Sprout className="w-5 h-5 text-emerald-900" />
            </div>
            MyFarmio
          </h1>
        </div>

        <nav className="flex-1 px-4 space-y-1 mt-4">
          {navItems.map((item) => (
            <NavLink
              key={item.href}
              to={item.href}
              onClick={() => setIsOpen(false)}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors",
                  isActive
                    ? "bg-emerald-800/50 text-white shadow-sm"
                    : "text-emerald-100/60 hover:text-white"
                )
              }
            >
              <item.icon className="w-5 h-5" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-6">
          <div className="bg-emerald-800/40 rounded-2xl p-4">
            <p className="text-xs font-bold text-emerald-200/60 uppercase tracking-widest mb-2">
              Plan Status
            </p>
            <p className="text-white font-medium">Pro Organic</p>
            <div className="w-full bg-emerald-700 h-1 mt-3 rounded-full overflow-hidden">
              <div className="bg-emerald-400 h-full w-3/4"></div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
