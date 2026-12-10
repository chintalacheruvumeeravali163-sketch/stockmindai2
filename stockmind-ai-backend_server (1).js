require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const { createInventoryRouter } = require('./routes/inventoryRoutes');

const app = express();
const PORT = process.env.PORT || 5000;
const DB_FILE = path.join(__dirname, 'data_store.json');

app.use(cors());
app.use(express.json());

function addDaysISO(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

function seedDatabase() {
  const products = [
    { id: 'prod-1', name: 'Sona Masoori Raw Rice (BPT)', sku: 'GRC-RICE-01', barcode: '8901058801019', category: 'Rice & Grains', supplierId: 'sup-1', qtyKg: 320, minStockKg: 100, costPrice: 40, sellPrice: 48, marketRate: 48, mfgDate: addDaysISO(-45), expiryDate: addDaysISO(240), emoji: '🌾', bg: '#fef3c7' },
    { id: 'prod-2', name: 'India Gate Rozana Basmati Rice', sku: 'GRC-RICE-02', barcode: '8901537004012', category: 'Rice & Grains', supplierId: 'sup-1', qtyKg: 85, minStockKg: 60, costPrice: 88, sellPrice: 108, marketRate: 110, mfgDate: addDaysISO(-30), expiryDate: addDaysISO(300), emoji: '🍚', bg: '#e0f2fe' },
    { id: 'prod-3', name: 'Aashirvaad Shudh Chakki Atta', sku: 'GRC-ATTA-03', barcode: '8901725121112', category: 'Atta & Flours', supplierId: 'sup-2', qtyKg: 42, minStockKg: 80, costPrice: 36, sellPrice: 44, marketRate: 45, mfgDate: addDaysISO(-20), expiryDate: addDaysISO(70), emoji: '🫓', bg: '#ffedd5' },
    { id: 'prod-4', name: 'Tata Sampann Unpolished Toor Dal', sku: 'GRC-DAL-04', barcode: '8904043901015', category: 'Pulses & Dals', supplierId: 'sup-2', qtyKg: 115, minStockKg: 50, costPrice: 122, sellPrice: 145, marketRate: 145, mfgDate: addDaysISO(-35), expiryDate: addDaysISO(210), emoji: '🫘', bg: '#fef9c3' },
    { id: 'prod-5', name: 'Cold-Pressed Groundnut Oil (Loose)', sku: 'GRC-OIL-05', barcode: '8906010502218', category: 'Edible Oils', supplierId: 'sup-3', qtyKg: 28, minStockKg: 45, costPrice: 178, sellPrice: 212, marketRate: 210, mfgDate: addDaysISO(-25), expiryDate: addDaysISO(155), emoji: '🫒', bg: '#fef3c7' }
  ];
  const sales = [];
  for (let i = 14; i >= 0; i--) {
    sales.push({
      id: `INV-${1015 - i}`,
      date: addDaysISO(-i),
      customer: 'Walk-in Household',
      total: 1850,
      items: [{ productId: 'prod-1', name: 'Sona Masoori Raw Rice (BPT)', qtyKg: 18.5, unitPrice: 48, costPrice: 40 }]
    });
  }
  return { products, sales };
}

function readDB() {
  if (!fs.existsSync(DB_FILE)) {
    const initial = seedDatabase();
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2));
    return initial;
  }
  return JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
}

function writeDB(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'StockMind AI API', currency: 'INR', unit: 'kg' });
});

app.use('/api', createInventoryRouter(readDB, writeDB));

app.listen(PORT, () => {
  console.log(`StockMind AI API listening on http://localhost:${PORT}`);
});
