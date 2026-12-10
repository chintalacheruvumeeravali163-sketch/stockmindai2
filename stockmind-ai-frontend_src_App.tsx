import React, { useEffect, useMemo, useState } from 'react';
import { Bell, Bot, Download, Plus, Printer, RefreshCw, Search } from 'lucide-react';
import { ActiveTab, Product, PurchaseOrder, SaleTransaction, StockMovement, Supplier } from './types';
import { INITIAL_PRODUCTS, INITIAL_SUPPLIERS, buildSeedHistory } from './utils/seedData';
import { addDaysISO, daysUntil, fmtINR, fmtKg } from './utils/formatters';
import { forecastProduct, getDaysWithoutSale, getProductSalesSeries } from './utils/forecasting';
import { Sidebar } from './components/Sidebar';
import { SalesChart } from './components/SalesChart';
import { apiRequest } from './services/api';

const STORAGE_KEY = 'stockmind_ai_repo_v1';

export default function App() {
  const [loggedIn, setLoggedIn] = useState(true);
  const [ownerName, setOwnerName] = useState('Venkateswara Rao');
  const [businessName, setBusinessName] = useState('Sri Sai Super Market & Kirana');
  const [location, setLocation] = useState('Vadlamudi, Guntur Dist., Andhra Pradesh');
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [collapsed, setCollapsed] = useState(false);

  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [suppliers] = useState<Supplier[]>(INITIAL_SUPPLIERS);
  const [sales, setSales] = useState<SaleTransaction[]>(() => buildSeedHistory());
  const [purchases, setPurchases] = useState<PurchaseOrder[]>([
    {
      id: 'PO-2026-01',
      date: addDaysISO(-5),
      supplierId: 'sup-1',
      status: 'Received',
      items: [{ productId: 'prod-1', name: 'Sona Masoori Raw Rice (BPT)', qtyKg: 200, costPrice: 40 }],
      total: 8000
    }
  ]);
  const [movements, setMovements] = useState<StockMovement[]>([
    { id: 'MOV-101', date: addDaysISO(-1), productId: 'prod-3', productName: 'Aashirvaad Shudh Chakki Atta', type: 'Sale', deltaKg: -12.5, note: 'POS Retail Billing' },
    { id: 'MOV-102', date: addDaysISO(-5), productId: 'prod-1', productName: 'Sona Masoori Raw Rice (BPT)', type: 'Purchase', deltaKg: 200, note: 'PO-2026-01 Inward' }
  ]);

  const [searchQuery, setSearchQuery] = useState('');
  const [catFilter, setCatFilter] = useState('ALL');
  const [posCart, setPosCart] = useState<{ productId: string; qtyKg: number }[]>([
    { productId: 'prod-1', qtyKg: 5 },
    { productId: 'prod-4', qtyKg: 2 }
  ]);
  const [posCustomer, setPosCustomer] = useState('Walk-in Customer');
  const [posDiscount, setPosDiscount] = useState(0);

  const [simProductId, setSimProductId] = useState('prod-1');
  const [simExtraKg, setSimExtraKg] = useState(100);
  const [simDemandPct, setSimDemandPct] = useState(0);
  const [simPricePct, setSimPricePct] = useState(0);
  const [simDiscountPct, setSimDiscountPct] = useState(0);

  const [profitProductId, setProfitProductId] = useState('prod-4');
  const [profitKg, setProfitKg] = useState(150);
  const [profitDisc, setProfitDisc] = useState(5);
  const [profitExp, setProfitExp] = useState(450);

  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState<{ role: 'ai' | 'user'; text: string }[]>([
    {
      role: 'ai',
      text: 'Namaste! StockMind AI Copilot is connected to your live store records in Indian Rupees (₹) and kilograms (kg). Ask about low stock, dead stock, daily ₹/kg market rates, or profit margins.'
    }
  ]);
  const [toast, setToast] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.products)) setProducts(parsed.products);
        if (Array.isArray(parsed.sales)) setSales(parsed.sales);
      }
    } catch {
      // Ignore storage errors
    }
    apiRequest<{ products?: Product[]; sales?: SaleTransaction[] }>('/bootstrap').then((data) => {
      if (data?.products) setProducts(data.products);
      if (data?.sales) setSales(data.sales);
    });
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ products, sales }));
    } catch {
      // Ignore storage errors
    }
  }, [products, sales]);

  const stats = useMemo(() => {
    const totalStockKg = products.reduce((s, p) => s + Number(p.qtyKg), 0);
    const totalInventoryValue = products.reduce((s, p) => s + Number(p.qtyKg) * Number(p.costPrice), 0);
    const lowStock = products.filter((p) => p.qtyKg > 0 && p.qtyKg <= p.minStockKg);
    const outOfStock = products.filter((p) => p.qtyKg <= 0);
    const expiringSoon = products.filter((p) => {
      const d = daysUntil(p.expiryDate);
      return d >= 0 && d <= 20;
    });
    const expired = products.filter((p) => daysUntil(p.expiryDate) < 0);
    const deadStock = products.filter((p) => getDaysWithoutSale(sales, p.id) >= 30 && p.qtyKg > 0);
    const last30 = sales.slice(-30);
    const monthlyRevenue = last30.reduce((s, tx) => s + Number(tx.total), 0);
    const monthlyCost = last30.reduce(
      (s, tx) => s + tx.items.reduce((cs, it) => cs + Number(it.qtyKg) * Number(it.costPrice), 0),
      0
    );
    return {
      totalStockKg,
      totalInventoryValue,
      lowStock,
      outOfStock,
      expiringSoon,
      expired,
      deadStock,
      monthlyRevenue,
      estimatedProfit: monthlyRevenue - monthlyCost
    };
  }, [products, sales]);

  const syncMarketRates = () => {
    let changed = 0;
    setProducts((prev) =>
      prev.map((p) => {
        if (p.marketRate && p.sellPrice !== p.marketRate) {
          changed++;
          return { ...p, sellPrice: p.marketRate };
        }
        return p;
      })
    );
    notify(changed > 0 ? `Synced ${changed} groceries to daily ₹/kg market rates` : 'All prices match daily market rates');
  };

  const completeSale = async () => {
    const lineItems = posCart
      .map((c) => {
        const p = products.find((x) => x.id === c.productId);
        return p ? { productId: p.id, name: p.name, qtyKg: c.qtyKg, unitPrice: p.sellPrice, costPrice: p.costPrice } : null;
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));

    if (!lineItems.length) return;
    const subtotal = lineItems.reduce((s, it) => s + it.qtyKg * it.unitPrice, 0);
    const total = Math.max(0, subtotal * (1 - posDiscount / 100));
    const invId = `INV-${1000 + sales.length + 1}`;

    setProducts((prev) =>
      prev.map((p) => {
        const sold = lineItems.find((it) => it.productId === p.id);
        return sold ? { ...p, qtyKg: Math.max(0, Math.round((p.qtyKg - sold.qtyKg) * 100) / 100) } : p;
      })
    );
    setSales((prev) => [
      ...prev,
      { id: invId, date: addDaysISO(0), customer: posCustomer || 'Walk-in Customer', discountPct: posDiscount, subtotal, total, items: lineItems }
    ]);
    setMovements((prev) => [
      ...lineItems.map((it) => ({
        id: `MOV-${Date.now()}-${it.productId}`,
        date: addDaysISO(0),
        productId: it.productId,
        productName: it.name,
        type: 'POS Sale',
        deltaKg: -it.qtyKg,
        note: invId
      })),
      ...prev
    ]);
    setPosCart([]);
    setPosDiscount(0);
    await apiRequest('/sales', { method: 'POST', body: JSON.stringify({ customer: posCustomer, items: lineItems, total }) });
    notify(`Completed ${invId} (${fmtINR(total)}) & deducted kg stock`);
  };

  const askCopilot = (question: string) => {
    const trimmed = question.trim();
    if (!trimmed) return;
    const q = trimmed.toLowerCase();
    let reply = '';
    if (q.includes('restock') || q.includes('low')) {
      reply = stats.lowStock.length
        ? 'Low-stock groceries needing reorder:
' + stats.lowStock.map((p) => `• ${p.name}: ${fmtKg(p.qtyKg)} left (Min ${fmtKg(p.minStockKg)})`).join('
')
        : 'All groceries are stocked above minimum kg thresholds.';
    } else if (q.includes('dead') || q.includes('not selling')) {
      reply = stats.deadStock.length
        ? 'Dead stock items (30+ days unsold):
' + stats.deadStock.map((p) => `• ${p.name}: ${fmtKg(p.qtyKg)} (${fmtINR(p.qtyKg * p.costPrice)} locked)`).join('
')
        : 'No dead stock found.';
    } else if (q.includes('value')) {
      reply = `Total inventory valuation is ${fmtINR(stats.totalInventoryValue)} across ${fmtKg(stats.totalStockKg)}.`;
    } else {
      reply = `Store Summary: ${fmtKg(stats.totalStockKg)} total stock (${fmtINR(stats.totalInventoryValue)}), 30-day revenue ${fmtINR(stats.monthlyRevenue)}, ${stats.lowStock.length} low-stock alerts.`;
    }
    setMessages((prev) => [...prev, { role: 'user', text: trimmed }, { role: 'ai', text: reply }]);
    setChatInput('');
  };

  const exportCSV = () => {
    const header = 'SKU,Product,Category,Stock_kg,Min_kg,Cost_INR_kg,Sell_INR_kg,Expiry';
    const rows = products.map((p) => `${p.sku},"${p.name}","${p.category}",${p.qtyKg},${p.minStockKg},${p.costPrice},${p.sellPrice},${p.expiryDate}`);
    const blob = new Blob([[header, ...rows].join('
')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'StockMind_AI_Inventory_INR_KG.csv';
    a.click();
    URL.revokeObjectURL(url);
    notify('Exported StockMind_AI_Inventory_INR_KG.csv');
  };

  if (!loggedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-navy-950 via-navy-800 to-blue-600 p-4">
        <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl space-y-4">
          <div className="flex items-center gap-3">
            <img src="/assets/logo.svg" alt="StockMind AI" className="w-11 h-11 rounded-xl" />
            <div>
              <h1 className="text-xl font-extrabold text-navy-900">StockMind AI</h1>
              <p className="text-xs text-slate-500">Smarter Inventory. Better Decisions. Higher Profits.</p>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Owner Name</label>
            <input className="w-full border rounded-lg px-3 py-2 text-sm" value={ownerName} onChange={(e) => setOwnerName(e.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Store Name</label>
            <input className="w-full border rounded-lg px-3 py-2 text-sm" value={businessName} onChange={(e) => setBusinessName(e.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Location</label>
            <input className="w-full border rounded-lg px-3 py-2 text-sm" value={location} onChange={(e) => setLocation(e.target.value)} />
          </div>
          <button onClick={() => setLoggedIn(true)} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-xl">
            Launch StockMind AI
          </button>
        </div>
      </div>
    );
  }

  const alertCount = stats.lowStock.length + stats.expired.length + stats.deadStock.length;

  return (
    <div className="min-h-screen flex bg-slate-50">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        ownerName={ownerName}
        onLogout={() => setLoggedIn(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <span className="font-bold text-navy-900">{businessName}</span>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-100 text-blue-700">₹ INR • kg</span>
          </div>
          <div className="flex items-center gap-2.5">
            <button onClick={() => setActiveTab('reorders')} className="px-3 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 hover:bg-slate-50">
              <Bell size={14} /> {alertCount} Alerts
            </button>
            <button onClick={() => setActiveTab('copilot')} className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold flex items-center gap-1.5 hover:bg-blue-700">
              <Bot size={14} /> Ask AI Copilot
            </button>
          </div>
        </header>

        <main className="p-6 max-w-7xl w-full mx-auto space-y-6">
          {activeTab === 'dashboard' && (
            <>
              <div className="flex flex-wrap justify-between items-center gap-3">
                <div>
                  <h1 className="text-2xl font-bold text-navy-900">Executive Store Intelligence</h1>
                  <p className="text-xs text-slate-500">{location} • All stock measured in kilograms (kg) & Indian Rupees (₹)</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={syncMarketRates} className="px-3.5 py-2 rounded-xl border bg-white text-xs font-semibold flex items-center gap-1.5 hover:bg-slate-50">
                    <RefreshCw size={14} /> Sync Daily Market ₹/kg
                  </button>
                  <button onClick={() => setActiveTab('sales')} className="px-3.5 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold flex items-center gap-1.5 hover:bg-blue-700">
                    <Plus size={14} /> New POS Weight Bill
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white p-4 rounded-xl border">
                  <div className="text-xs font-semibold text-slate-500 uppercase">Total Grocery SKUs</div>
                  <div className="text-2xl font-extrabold text-navy-900 mt-1">{products.length}</div>
                  <div className="text-xs text-slate-500 mt-1">Active weight-tracked items</div>
                </div>
                <div className="bg-white p-4 rounded-xl border">
                  <div className="text-xs font-semibold text-slate-500 uppercase">Total Stock Weight</div>
                  <div className="text-2xl font-extrabold text-navy-900 mt-1">{fmtKg(stats.totalStockKg)}</div>
                  <div className="text-xs text-slate-500 mt-1">Net warehouse + shelf weight</div>
                </div>
                <div className="bg-white p-4 rounded-xl border">
                  <div className="text-xs font-semibold text-slate-500 uppercase">Inventory Valuation</div>
                  <div className="text-2xl font-extrabold text-navy-900 mt-1">{fmtINR(stats.totalInventoryValue)}</div>
                  <div className="text-xs text-slate-500 mt-1">Wholesale capital invested</div>
                </div>
                <div className="bg-white p-4 rounded-xl border">
                  <div className="text-xs font-semibold text-slate-500 uppercase">30-Day Revenue / Profit</div>
                  <div className="text-2xl font-extrabold text-emerald-600 mt-1">{fmtINR(stats.monthlyRevenue)}</div>
                  <div className="text-xs text-slate-500 mt-1">Est. Profit: <strong>{fmtINR(stats.estimatedProfit)}</strong></div>
                </div>
              </div>

              <div className="bg-white p-5 rounded-xl border">
                <h2 className="font-bold text-navy-900 mb-3">14-Day Retail Sales Performance (₹)</h2>
                <SalesChart sales={sales} />
              </div>
            </>
          )}

          {activeTab === 'inventory' && (
            <div className="bg-white p-5 rounded-xl border space-y-4">
              <div className="flex flex-wrap justify-between items-center gap-3">
                <h1 className="text-xl font-bold text-navy-900">Smart Grocery Inventory (kg & ₹/kg)</h1>
                <div className="flex gap-2">
                  <div className="relative">
                    <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
                    <input
                      className="border rounded-lg pl-8 pr-3 py-1.5 text-xs"
                      placeholder="Search rice, dal, atta..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                  <select className="border rounded-lg px-3 py-1.5 text-xs" value={catFilter} onChange={(e) => setCatFilter(e.target.value)}>
                    <option value="ALL">All Categories</option>
                    {[...new Set(products.map((p) => p.category))].map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b text-slate-600 uppercase">
                    <tr>
                      <th className="p-3">Grocery Item</th>
                      <th className="p-3">Category</th>
                      <th className="p-3">Stock (kg)</th>
                      <th className="p-3">Cost / kg</th>
                      <th className="p-3">Sell / kg</th>
                      <th className="p-3">Market / kg</th>
                      <th className="p-3">Expiry</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {products
                      .filter(
                        (p) =>
                          (catFilter === 'ALL' || p.category === catFilter) &&
                          (p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.sku.toLowerCase().includes(searchQuery.toLowerCase()))
                      )
                      .map((p) => (
                        <tr key={p.id} className="hover:bg-slate-50">
                          <td className="p-3 font-bold">{p.emoji} {p.name} <span className="block font-normal text-slate-400">{p.sku}</span></td>
                          <td className="p-3">{p.category}</td>
                          <td className="p-3 font-bold">{fmtKg(p.qtyKg)}</td>
                          <td className="p-3">{fmtINR(p.costPrice)}</td>
                          <td className="p-3 font-bold text-blue-600">{fmtINR(p.sellPrice)}</td>
                          <td className="p-3">{fmtINR(p.marketRate)}</td>
                          <td className="p-3">{p.expiryDate} ({daysUntil(p.expiryDate)}d)</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'forecast' && (
            <div className="bg-white p-5 rounded-xl border">
              <h1 className="text-xl font-bold text-navy-900 mb-3">AI Demand Forecasting (OLS + 14-Day WMA)</h1>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b uppercase text-slate-600">
                    <tr>
                      <th className="p-3">Product</th>
                      <th className="p-3">Current Stock</th>
                      <th className="p-3">7-Day Forecast</th>
                      <th className="p-3">15-Day Forecast</th>
                      <th className="p-3">30-Day Forecast</th>
                      <th className="p-3">Suggested Order</th>
                      <th className="p-3">Confidence</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {products.map((p) => {
                      const fc = forecastProduct(p, sales);
                      return (
                        <tr key={p.id}>
                          <td className="p-3 font-bold">{p.emoji} {p.name}</td>
                          <td className="p-3">{fmtKg(p.qtyKg)}</td>
                          {fc.sufficient ? (
                            <>
                              <td className="p-3">{fmtKg(fc.d7)}</td>
                              <td className="p-3 font-bold">{fmtKg(fc.d15)}</td>
                              <td className="p-3">{fmtKg(fc.d30)}</td>
                              <td className="p-3 text-blue-600 font-bold">{fc.suggestedOrderKg > 0 ? `+${fmtKg(fc.suggestedOrderKg)}` : 'Adequate'}</td>
                              <td className="p-3">{fc.confidence}%</td>
                            </>
                          ) : (
                            <td colSpan={5} className="p-3 text-slate-500">Insufficient sales history ({fc.nonZeroDays}/5 active sale days)</td>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'deadstock' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {stats.deadStock.map((p) => (
                <div key={p.id} className="bg-white p-5 rounded-xl border space-y-2">
                  <div className="font-bold text-base">{p.emoji} {p.name}</div>
                  <div className="text-xs text-rose-600 font-semibold">30+ Days Without Sales • Capital Locked: {fmtINR(p.qtyKg * p.costPrice)}</div>
                  <p className="text-xs text-slate-600">Unsold Weight: {fmtKg(p.qtyKg)} • Recommended Action: Apply 15% clearance markdown ({fmtINR(p.sellPrice * 0.85)}/kg).</p>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'profit' && (() => {
            const prod = products.find((p) => p.id === profitProductId) || products[0];
            const effSell = prod.sellPrice * (1 - profitDisc / 100);
            const rev = effSell * profitKg;
            const cost = prod.costPrice * profitKg + profitExp;
            const net = rev - cost;
            return (
              <div className="bg-white p-5 rounded-xl border grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <h2 className="font-bold text-lg">Smart Profit & Break-Even Predictor</h2>
                  <select className="w-full border rounded-lg p-2 text-xs" value={profitProductId} onChange={(e) => setProfitProductId(e.target.value)}>
                    {products.map((p) => <option key={p.id} value={p.id}>{p.name} ({fmtINR(p.sellPrice)}/kg)</option>)}
                  </select>
                  <div><label className="text-xs font-semibold">Sales Volume: {fmtKg(profitKg)}</label><input type="range" min={10} max={1000} step={10} value={profitKg} onChange={(e) => setProfitKg(Number(e.target.value))} className="w-full" /></div>
                  <div><label className="text-xs font-semibold">Discount: {profitDisc}%</label><input type="range" min={0} max={35} value={profitDisc} onChange={(e) => setProfitDisc(Number(e.target.value))} className="w-full" /></div>
                  <div><label className="text-xs font-semibold">Overhead Expense: {fmtINR(profitExp)}</label><input type="range" min={0} max={5000} step={50} value={profitExp} onChange={(e) => setProfitExp(Number(e.target.value))} className="w-full" /></div>
                </div>
                <div className="bg-slate-50 p-4 rounded-xl space-y-2 text-sm">
                  <div>Projected Revenue: <strong>{fmtINR(rev)}</strong></div>
                  <div>Total Cost + Overhead: <strong>{fmtINR(cost)}</strong></div>
                  <div>Estimated Net Profit: <strong className="text-emerald-600">{fmtINR(net)}</strong></div>
                  <div>Break-Even Price: <strong>{fmtINR(prod.costPrice + profitExp / Math.max(1, profitKg))}/kg</strong></div>
                </div>
              </div>
            );
          })()}

          {activeTab === 'simulator' && (() => {
            const prod = products.find((p) => p.id === simProductId) || products[0];
            const avail = prod.qtyKg + simExtraKg;
            const simPrice = prod.sellPrice * (1 + simPricePct / 100) * (1 - simDiscountPct / 100);
            const estDemand = 180 * (1 + simDemandPct / 100);
            const soldKg = Math.min(avail, estDemand);
            return (
              <div className="bg-white p-5 rounded-xl border grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <h2 className="font-bold text-lg">What-If Business Simulator (Simulated)</h2>
                  <select className="w-full border rounded-lg p-2 text-xs" value={simProductId} onChange={(e) => setSimProductId(e.target.value)}>
                    {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                  <div><label className="text-xs font-semibold">Extra Purchase: +{fmtKg(simExtraKg)}</label><input type="range" min={-50} max={500} step={10} value={simExtraKg} onChange={(e) => setSimExtraKg(Number(e.target.value))} className="w-full" /></div>
                  <div><label className="text-xs font-semibold">Demand Shift: {simDemandPct}%</label><input type="range" min={-50} max={60} step={5} value={simDemandPct} onChange={(e) => setSimDemandPct(Number(e.target.value))} className="w-full" /></div>
                  <div><label className="text-xs font-semibold">Price Change: {simPricePct}%</label><input type="range" min={-20} max={30} step={2} value={simPricePct} onChange={(e) => setSimPricePct(Number(e.target.value))} className="w-full" /></div>
                  <div><label className="text-xs font-semibold">Discount: {simDiscountPct}%</label><input type="range" min={0} max={30} value={simDiscountPct} onChange={(e) => setSimDiscountPct(Number(e.target.value))} className="w-full" /></div>
                </div>
                <div className="bg-amber-50/60 border border-amber-200 p-4 rounded-xl space-y-2 text-sm">
                  <div className="text-xs font-bold text-amber-800 uppercase">Simulated Projection (Not Actual Ledger)</div>
                  <div>Available Stock: <strong>{fmtKg(avail)}</strong></div>
                  <div>Simulated Selling Price: <strong>{fmtINR(simPrice)}/kg</strong></div>
                  <div>Simulated 30d Revenue: <strong className="text-blue-600">{fmtINR(soldKg * simPrice)}</strong></div>
                  <div>Simulated 30d Gross Profit: <strong className="text-emerald-600">{fmtINR(soldKg * (simPrice - prod.costPrice))}</strong></div>
                </div>
              </div>
            );
          })()}

          {activeTab === 'reorders' && (
            <div className="bg-white p-5 rounded-xl border space-y-3">
              <h2 className="font-bold text-lg">Smart Reorder Recommendations (kg)</h2>
              {stats.lowStock.map((p) => (
                <div key={p.id} className="flex flex-wrap justify-between items-center p-3 border rounded-xl">
                  <div>
                    <div className="font-bold text-sm">{p.name}</div>
                    <div className="text-xs text-slate-500">Current: {fmtKg(p.qtyKg)} • Min: {fmtKg(p.minStockKg)}</div>
                  </div>
                  <button
                    onClick={() => {
                      setProducts((prev) => prev.map((x) => (x.id === p.id ? { ...x, qtyKg: x.qtyKg + 100 } : x)));
                      notify(`Approved +100 kg reorder for ${p.name}`);
                    }}
                    className="px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-semibold"
                  >
                    Approve +100 kg ({fmtINR(100 * p.costPrice)})
                  </button>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'expiry' && (
            <div className="bg-white p-5 rounded-xl border">
              <h2 className="font-bold text-lg mb-3">Batch Expiry Management</h2>
              <div className="space-y-2">
                {[...products]
                  .sort((a, b) => daysUntil(a.expiryDate) - daysUntil(b.expiryDate))
                  .map((p) => {
                    const d = daysUntil(p.expiryDate);
                    return (
                      <div key={p.id} className="flex justify-between items-center p-3 border rounded-xl text-xs">
                        <div><strong>{p.name}</strong> ({fmtKg(p.qtyKg)})</div>
                        <div className={d < 0 ? 'text-rose-600 font-bold' : d <= 20 ? 'text-amber-600 font-bold' : 'text-emerald-600'}>
                          {p.expiryDate} ({d < 0 ? 'Expired' : `${d} days left`})
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}

          {activeTab === 'sales' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white p-5 rounded-xl border">
                <h2 className="font-bold text-base mb-3">Select Grocery (+1 kg)</h2>
                <div className="grid grid-cols-2 gap-2.5">
                  {products.map((p) => (
                    <button
                      key={p.id}
                      onClick={() =>
                        setPosCart((prev) => {
                          const found = prev.find((c) => c.productId === p.id);
                          return found
                            ? prev.map((c) => (c.productId === p.id ? { ...c, qtyKg: c.qtyKg + 1 } : c))
                            : [...prev, { productId: p.id, qtyKg: 1 }];
                        })
                      }
                      className="p-3 border rounded-xl text-left hover:bg-blue-50/50"
                    >
                      <div className="font-bold text-xs">{p.emoji} {p.name}</div>
                      <div className="text-[11px] text-emerald-600 font-semibold">{fmtINR(p.sellPrice)}/kg • {fmtKg(p.qtyKg)}</div>
                    </button>
                  ))}
                </div>
              </div>
              <div className="bg-white p-5 rounded-xl border space-y-3">
                <h2 className="font-bold text-base">POS Weight Bill</h2>
                <input className="w-full border rounded-lg p-2 text-xs" value={posCustomer} onChange={(e) => setPosCustomer(e.target.value)} />
                {posCart.map((c) => {
                  const p = products.find((x) => x.id === c.productId);
                  if (!p) return null;
                  return (
                    <div key={c.productId} className="flex justify-between items-center text-xs border-b pb-2">
                      <span>{p.name} ({fmtKg(c.qtyKg)})</span>
                      <strong>{fmtINR(c.qtyKg * p.sellPrice)}</strong>
                    </div>
                  );
                })}
                <button onClick={completeSale} className="w-full py-2.5 bg-emerald-600 text-white rounded-xl text-xs font-bold">
                  Complete Sale & Deduct Stock
                </button>
              </div>
            </div>
          )}

          {activeTab === 'purchases' && (
            <div className="bg-white p-5 rounded-xl border space-y-3">
              <h2 className="font-bold text-lg">Purchases & Registered Suppliers</h2>
              {suppliers.map((s) => (
                <div key={s.id} className="p-3 border rounded-xl text-xs">
                  <div className="font-bold">{s.name}</div>
                  <div className="text-slate-500">{s.contact} • {s.phone} • {s.city} (Lead: {s.leadDays}d)</div>
                </div>
              ))}
              <div className="text-xs text-slate-500 pt-2">Total Recorded POs: {purchases.length} • Stock Movements: {movements.length}</div>
            </div>
          )}

          {activeTab === 'copilot' && (
            <div className="bg-white p-5 rounded-xl border space-y-4">
              <h2 className="font-bold text-lg">StockMind AI Copilot</h2>
              <div className="h-80 overflow-y-auto bg-slate-50 p-4 rounded-xl space-y-3">
                {messages.map((m, i) => (
                  <div
                    key={i}
                    className={`max-w-lg p-3 rounded-xl text-xs whitespace-pre-line ${
                      m.role === 'user' ? 'bg-blue-600 text-white ml-auto' : 'bg-white border text-slate-800'
                    }`}
                  >
                    {m.text}
                  </div>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  askCopilot(chatInput);
                }}
                className="flex gap-2"
              >
                <input
                  className="flex-1 border rounded-xl px-3 py-2 text-xs"
                  placeholder="Ask about low stock, dead stock, or inventory value..."
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                />
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-semibold">
                  Send
                </button>
              </form>
            </div>
          )}

          {activeTab === 'reports' && (
            <div className="bg-white p-5 rounded-xl border space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="font-bold text-lg">Reports & Exports</h2>
                <div className="flex gap-2">
                  <button onClick={exportCSV} className="px-3 py-1.5 border rounded-lg text-xs font-semibold flex items-center gap-1.5">
                    <Download size={14} /> Export CSV
                  </button>
                  <button onClick={() => window.print()} className="px-3 py-1.5 bg-navy-900 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5">
                    <Printer size={14} /> Print / PDF
                  </button>
                </div>
              </div>
              <p className="text-xs text-slate-600">
                Total Stock: {fmtKg(stats.totalStockKg)} • Valuation: {fmtINR(stats.totalInventoryValue)} • 30-Day Revenue: {fmtINR(stats.monthlyRevenue)} • Estimated Profit: {fmtINR(stats.estimatedProfit)}
              </p>
            </div>
          )}
        </main>
      </div>

      {toast && (
        <div className="fixed bottom-5 right-5 bg-navy-900 text-white px-4 py-2.5 rounded-xl text-xs font-semibold shadow-lg">
          ✓ {toast}
        </div>
      )}
    </div>
  );
}
