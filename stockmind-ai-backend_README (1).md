# StockMind AI — Backend API & Database Schema

## Quick Start
```bash
npm install
cp .env.example .env
npm start
```
Runs REST API at `http://localhost:5000/api`:
- `GET /api/health`
- `GET /api/bootstrap`
- `GET /api/products` & `POST /api/products`
- `POST /api/sales` (auto-deducts kilogram stock)
- `GET /api/forecasts` (OLS regression + 14-day WMA demand projections)
- `POST /api/copilot` (grounded store Q&A)
