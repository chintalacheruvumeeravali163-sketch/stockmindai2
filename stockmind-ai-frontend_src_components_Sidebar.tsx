import React from 'react';
import {
  LayoutDashboard, Package, TrendingUp, AlertTriangle, IndianRupee,
  Sliders, RefreshCw, Clock, ShoppingCart, Truck, Bot, FileText, Menu, LogOut
} from 'lucide-react';
import { ActiveTab } from '../types';

interface SidebarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
  ownerName: string;
  onLogout: () => void;
}

const NAV_ITEMS: { id: ActiveTab; label: string; icon: React.ReactNode }[] = [
  { id: 'dashboard', label: 'Main Dashboard', icon: <LayoutDashboard size={18} /> },
  { id: 'inventory', label: 'Smart Inventory (kg)', icon: <Package size={18} /> },
  { id: 'forecast', label: 'AI Demand Forecast', icon: <TrendingUp size={18} /> },
  { id: 'deadstock', label: 'Dead Stock Intel', icon: <AlertTriangle size={18} /> },
  { id: 'profit', label: 'Profit Predictor (₹)', icon: <IndianRupee size={18} /> },
  { id: 'simulator', label: 'What-If Simulator', icon: <Sliders size={18} /> },
  { id: 'reorders', label: 'Smart Reorders', icon: <RefreshCw size={18} /> },
  { id: 'expiry', label: 'Expiry Manager', icon: <Clock size={18} /> },
  { id: 'sales', label: 'Sales & POS Billing', icon: <ShoppingCart size={18} /> },
  { id: 'purchases', label: 'Purchases & Suppliers', icon: <Truck size={18} /> },
  { id: 'copilot', label: 'StockMind AI Copilot', icon: <Bot size={18} /> },
  { id: 'reports', label: 'Reports & Exports', icon: <FileText size={18} /> }
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab, setActiveTab, collapsed, setCollapsed, ownerName, onLogout
}) => (
  <aside className={`bg-navy-900 text-white flex flex-col shrink-0 transition-all duration-200 ${collapsed ? 'w-20' : 'w-64'}`}>
    <div className="p-4 border-b border-white/10 flex items-center justify-between">
      <div className="flex items-center gap-3 overflow-hidden">
        <img src="/assets/logo.svg" alt="StockMind AI" className="w-9 h-9 rounded-lg shrink-0" />
        {!collapsed && (
          <div>
            <div className="font-extrabold text-sm">StockMind AI</div>
            <div className="text-[11px] text-slate-400">INR (₹) • Kilograms (kg)</div>
          </div>
        )}
      </div>
      <button onClick={() => setCollapsed(!collapsed)} className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white">
        <Menu size={16} />
      </button>
    </div>
    <nav className="flex-1 p-2.5 space-y-1 overflow-y-auto">
      {NAV_ITEMS.map((item) => (
        <button
          key={item.id}
          onClick={() => setActiveTab(item.id)}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
            activeTab === item.id ? 'bg-blue-600 text-white font-semibold' : 'text-slate-300 hover:bg-white/10 hover:text-white'
          }`}
        >
          {item.icon}
          {!collapsed && <span className="truncate">{item.label}</span>}
        </button>
      ))}
    </nav>
    <div className="p-3.5 border-t border-white/10 flex items-center justify-between gap-2">
      {!collapsed && (
        <div className="truncate">
          <div className="text-xs font-bold truncate">{ownerName}</div>
          <div className="text-[11px] text-slate-400">Store Owner</div>
        </div>
      )}
      <button onClick={onLogout} className="p-2 rounded-lg bg-white/10 hover:bg-rose-600 text-white" title="Logout">
        <LogOut size={15} />
      </button>
    </div>
  </aside>
);
