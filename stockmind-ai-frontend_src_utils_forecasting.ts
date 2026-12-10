import { ForecastResult, Product, SaleTransaction } from '../types';

export function getDaysWithoutSale(sales: SaleTransaction[], productId: string): number {
  for (let i = sales.length - 1; i >= 0; i--) {
    const found = (sales[i].items || []).find((it) => it.productId === productId && it.qtyKg > 0);
    if (found) return sales.length - 1 - i;
  }
  return 60;
}

export function forecastProduct(product: Product, sales: SaleTransaction[]): ForecastResult {
  const series = sales.slice(-30).map((s) => {
    const found = (s.items || []).find((i) => i.productId === product.id);
    return found ? Number(found.qtyKg) : 0;
  });
  const nonZeroDays = series.filter((v) => v > 0).length;

  if (nonZeroDays < 5) {
    return {
      sufficient: false, nonZeroDays, avgDailyKg: 0, d7: 0, d15: 0, d30: 0,
      confidence: 0, shortageDays: null, suggestedOrderKg: 0, trend: 'Insufficient History'
    };
  }

  const n = series.length;
  let sumX = 0, sumY = 0, sumXY = 0, sumXX = 0;
  for (let i = 0; i < n; i++) {
    sumX += i; sumY += series[i]; sumXY += i * series[i]; sumXX += i * i;
  }
  const slope = (n * sumXY - sumX * sumY) / Math.max(1, n * sumXX - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;
  const olsNext = Math.max(0.2, intercept + slope * n);

  const last14 = series.slice(-14);
  let wSum = 0, wTotal = 0;
  last14.forEach((v, idx) => { const w = idx + 1; wSum += v * w; wTotal += w; });
  const wma = wSum / Math.max(1, wTotal);
  const avgDailyKg = Math.round((olsNext * 0.45 + wma * 0.55) * 10) / 10;

  const d7 = Math.round(avgDailyKg * 7 * 10) / 10;
  const d15 = Math.round(avgDailyKg * 15 * 10) / 10;
  const d30 = Math.round(avgDailyKg * 30 * 10) / 10;
  const shortageDays = avgDailyKg > 0 ? Math.floor(product.qtyKg / avgDailyKg) : 999;
  const suggestedOrderKg = Math.max(0, Math.round(Math.ceil(d15 + product.minStockKg * 0.5) - product.qtyKg));

  return {
    sufficient: true, nonZeroDays, avgDailyKg, d7, d15, d30, confidence: 89,
    shortageDays, suggestedOrderKg,
    trend: slope > 0.04 ? 'Rising Demand' : slope < -0.04 ? 'Softening Demand' : 'Steady Daily Staple'
  };
}
