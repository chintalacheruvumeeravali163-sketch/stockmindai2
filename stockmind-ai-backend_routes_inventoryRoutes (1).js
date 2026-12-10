const express = require('express');
const { forecastProductDemand } = require('../services/forecastingService');

function createInventoryRouter(readDB, writeDB) {
  const router = express.Router();

  router.get('/bootstrap', (req, res) => {
    res.json(readDB());
  });

  router.get('/products', (req, res) => {
    res.json(readDB().products);
  });

  router.post('/products', (req, res) => {
    const db = readDB();
    const created = { id: `prod-${Date.now()}`, ...req.body };
    db.products.unshift(created);
    writeDB(db);
    res.status(201).json(created);
  });

  router.post('/sales', (req, res) => {
    const db = readDB();
    const { customer = 'Walk-in Customer', items = [], total = 0 } = req.body;
    items.forEach((it) => {
      const prod = db.products.find((p) => p.id === it.productId);
      if (prod) {
        prod.qtyKg = Math.max(0, Math.round((Number(prod.qtyKg) - Number(it.qtyKg)) * 100) / 100);
      }
    });
    const sale = {
      id: `INV-${1000 + db.sales.length + 1}`,
      date: new Date().toISOString().split('T')[0],
      customer,
      total,
      items
    };
    db.sales.push(sale);
    writeDB(db);
    res.status(201).json({ sale, products: db.products, sales: db.sales });
  });

  router.get('/forecasts', (req, res) => {
    const db = readDB();
    res.json(
      db.products.map((p) => ({
        name: p.name,
        sku: p.sku,
        currentStockKg: p.qtyKg,
        ...forecastProductDemand(p, db.sales)
      }))
    );
  });

  return router;
}

module.exports = { createInventoryRouter };
