import { Product, SaleTransaction, Supplier } from '../types';
import { addDaysISO } from './formatters';

export const INITIAL_SUPPLIERS: Supplier[] = [
  { id: 'sup-1', name: 'Sri Balaji Agro & Rice Mills', contact: 'Ramesh Naidu', phone: '+91 98480 41290', city: 'Guntur, AP', leadDays: 2 },
  { id: 'sup-2', name: 'ITC & Tata Consumer Distributors', contact: 'Suresh Reddy', phone: '+91 98491 77310', city: 'Vijayawada, AP', leadDays: 3 },
  { id: 'sup-3', name: 'Rayalaseema Cold-Press Oils', contact: 'Anitha Devi', phone: '+91 94402 65180', city: 'Kurnool, AP', leadDays: 4 },
  { id: 'sup-4', name: 'Tenali Fresh Mandi & Dairy Co-op', contact: 'Kiran Kumar', phone: '+91 99890 11234', city: 'Tenali, AP', leadDays: 1 }
];

export const INITIAL_PRODUCTS: Product[] = [
  { id: 'prod-1', name: 'Sona Masoori Raw Rice (BPT)', sku: 'GRC-RICE-01', barcode: '8901058801019', category: 'Rice & Grains', supplierId: 'sup-1', qtyKg: 320, minStockKg: 100, costPrice: 40, sellPrice: 48, marketRate: 48, mfgDate: addDaysISO(-45), expiryDate: addDaysISO(240), emoji: '🌾', bg: '#fef3c7' },
  { id: 'prod-2', name: 'India Gate Rozana Basmati Rice', sku: 'GRC-RICE-02', barcode: '8901537004012', category: 'Rice & Grains', supplierId: 'sup-1', qtyKg: 85, minStockKg: 60, costPrice: 88, sellPrice: 108, marketRate: 110, mfgDate: addDaysISO(-30), expiryDate: addDaysISO(300), emoji: '🍚', bg: '#e0f2fe' },
  { id: 'prod-3', name: 'Aashirvaad Shudh Chakki Atta', sku: 'GRC-ATTA-03', barcode: '8901725121112', category: 'Atta & Flours', supplierId: 'sup-2', qtyKg: 42, minStockKg: 80, costPrice: 36, sellPrice: 44, marketRate: 45, mfgDate: addDaysISO(-20), expiryDate: addDaysISO(70), emoji: '🫓', bg: '#ffedd5' },
  { id: 'prod-4', name: 'Tata Sampann Unpolished Toor Dal', sku: 'GRC-DAL-04', barcode: '8904043901015', category: 'Pulses & Dals', supplierId: 'sup-2', qtyKg: 115, minStockKg: 50, costPrice: 122, sellPrice: 145, marketRate: 145, mfgDate: addDaysISO(-35), expiryDate: addDaysISO(210), emoji: '🫘', bg: '#fef9c3' },
  { id: 'prod-5', name: 'Cold-Pressed Groundnut Oil (Loose)', sku: 'GRC-OIL-05', barcode: '8906010502218', category: 'Edible Oils', supplierId: 'sup-3', qtyKg: 28, minStockKg: 45, costPrice: 178, sellPrice: 212, marketRate: 210, mfgDate: addDaysISO(-25), expiryDate: addDaysISO(155), emoji: '🫒', bg: '#fef3c7' },
  { id: 'prod-6', name: 'Refined White Crystal Sugar', sku: 'GRC-SUGR-06', barcode: '8901499008114', category: 'Essentials & Sugar', supplierId: 'sup-1', qtyKg: 190, minStockKg: 70, costPrice: 44, sellPrice: 54, marketRate: 55, mfgDate: addDaysISO(-50), expiryDate: addDaysISO(315), emoji: '🧂', bg: '#f1f5f9' },
  { id: 'prod-7', name: 'Tata Iodized Crystal Salt', sku: 'GRC-SALT-07', barcode: '8904043902029', category: 'Essentials & Sugar', supplierId: 'sup-2', qtyKg: 160, minStockKg: 50, costPrice: 18, sellPrice: 24, marketRate: 24, mfgDate: addDaysISO(-40), expiryDate: addDaysISO(500), emoji: '🧂', bg: '#dbeafe' },
  { id: 'prod-8', name: 'Brooke Bond Red Label Tea Leaves', sku: 'GRC-TEA-08', barcode: '8901030705113', category: 'Tea & Spices', supplierId: 'sup-2', qtyKg: 46, minStockKg: 25, costPrice: 225, sellPrice: 270, marketRate: 270, mfgDate: addDaysISO(-60), expiryDate: addDaysISO(180), emoji: '🍃', bg: '#dcfce7' },
  { id: 'prod-9', name: 'Unpolished Kabuli Chana', sku: 'GRC-CHNA-09', barcode: '8904043905129', category: 'Pulses & Dals', supplierId: 'sup-1', qtyKg: 74, minStockKg: 25, costPrice: 98, sellPrice: 120, marketRate: 118, mfgDate: addDaysISO(-95), expiryDate: addDaysISO(120), emoji: '🫛', bg: '#fef9c3' },
  { id: 'prod-10', name: 'Fresh Nashik Red Onions', sku: 'GRC-ONIN-10', barcode: '8909001100101', category: 'Fresh Produce', supplierId: 'sup-4', qtyKg: 65, minStockKg: 40, costPrice: 38, sellPrice: 50, marketRate: 50, mfgDate: addDaysISO(-3), expiryDate: addDaysISO(14), emoji: '🧅', bg: '#ffe4e6' },
  { id: 'prod-11', name: 'Fresh Malai Paneer Block', sku: 'GRC-PANR-11', barcode: '8901262150118', category: 'Dairy & Perishables', supplierId: 'sup-4', qtyKg: 14, minStockKg: 10, costPrice: 295, sellPrice: 350, marketRate: 350, mfgDate: addDaysISO(-2), expiryDate: addDaysISO(4), emoji: '🧀', bg: '#fef3c7' },
  { id: 'prod-12', name: 'Organic Wild Forest Honey', sku: 'GRC-HONY-12', barcode: '8901207041129', category: 'Tea & Spices', supplierId: 'sup-3', qtyKg: 22, minStockKg: 10, costPrice: 320, sellPrice: 390, marketRate: 385, mfgDate: addDaysISO(-130), expiryDate: addDaysISO(-3), emoji: '🍯', bg: '#ffedd5' }
];

export function buildSeedHistory(): SaleTransaction[] {
  const sales: SaleTransaction[] = [];
  const dailyRates: Record<string, number> = {
    'prod-1': 18.5, 'prod-2': 5.2, 'prod-3': 11.4, 'prod-4': 6.8,
    'prod-5': 4.9, 'prod-6': 9.5, 'prod-7': 6.0, 'prod-8': 2.1,
    'prod-9': 0, 'prod-10': 14.2, 'prod-11': 3.4, 'prod-12': 0
  };
  for (let dayOffset = 59; dayOffset >= 0; dayOffset--) {
    const d = new Date();
    d.setDate(d.getDate() - dayOffset);
    const isoDate = d.toISOString().split('T')[0];
    const items = INITIAL_PRODUCTS.flatMap((p) => {
      const base = dailyRates[p.id] || 0;
      if (base <= 0) return [];
      return [{ productId: p.id, name: p.name, qtyKg: base, unitPrice: p.sellPrice, costPrice: p.costPrice }];
    });
    const subtotal = items.reduce((s, it) => s + it.qtyKg * it.unitPrice, 0);
    sales.push({
      id: `INV-${1000 + (60 - dayOffset)}`,
      date: isoDate,
      customer: 'Walk-in Household',
      discountPct: 0,
      subtotal,
      total: subtotal,
      items
    });
  }
  return sales;
}
