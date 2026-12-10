function forecastProductDemand(product, salesHistory) {
  const series = salesHistory.slice(-30).map((sale) => {
    const match = (sale.items || []).find((item) => item.productId === product.id);
    return match ? Number(match.qtyKg) : 0;
  });

  const nonZeroDays = series.filter((val) => val > 0).length;
  if (nonZeroDays < 5) {
    return {
      productId: product.id,
      sufficientData: false,
      activeSaleDays: nonZeroDays,
      message: 'Insufficient historical sales data (minimum 5 active days required)'
    };
  }

  const n = series.length;
  let sumX = 0, sumY = 0, sumXY = 0, sumXX = 0;
  for (let i = 0; i < n; i++) {
    sumX += i;
    sumY += series[i];
    sumXY += i * series[i];
    sumXX += i * i;
  }

  const slope = (n * sumXY - sumX * sumY) / Math.max(1, n * sumXX - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;
  const olsPrediction = Math.max(0.2, intercept + slope * n);

  const last14 = series.slice(-14);
  let weightedSum = 0, weightTotal = 0;
  last14.forEach((val, idx) => {
    const weight = idx + 1;
    weightedSum += val * weight;
    weightTotal += weight;
  });
  const wmaPrediction = weightedSum / Math.max(1, weightTotal);
  const avgDailyKg = Math.round((olsPrediction * 0.45 + wmaPrediction * 0.55) * 10) / 10;

  return {
    productId: product.id,
    sufficientData: true,
    avgDailyKg,
    forecast7dKg: Math.round(avgDailyKg * 7 * 10) / 10,
    forecast15dKg: Math.round(avgDailyKg * 15 * 10) / 10,
    forecast30dKg: Math.round(avgDailyKg * 30 * 10) / 10,
    estimatedShortageDays: avgDailyKg > 0 ? Math.floor(product.qtyKg / avgDailyKg) : 999
  };
}

module.exports = { forecastProductDemand };
