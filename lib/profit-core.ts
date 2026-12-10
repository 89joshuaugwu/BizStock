/** Gross profit from immutable sale-time unit costs, not the current catalogue. */
export type ProfitLine = {qty: number; lineTotal: number; unitCost?: number};
export function historicalProfit(sales: {items: ProfitLine[]}[]) {
  let revenueKobo=0, knownRevenueKobo=0, knownCostKobo=0, missingCostLines=0;
  for(const sale of sales) for(const line of sale.items) {
    const revenue = Math.round(line.lineTotal*100);
    revenueKobo += revenue;
    if(typeof line.unitCost!=="number" || !Number.isFinite(line.unitCost) || line.unitCost<0 || !Number.isSafeInteger(line.qty) || line.qty<=0) {missingCostLines++;continue;}
    knownRevenueKobo += revenue;
    knownCostKobo += Math.round(line.unitCost*100)*line.qty;
  }
  const complete=missingCostLines===0;
  const knownProfitKobo=knownRevenueKobo-knownCostKobo;
  return {revenue:revenueKobo/100,cost:complete?knownCostKobo/100:null,profit:complete?knownProfitKobo/100:null,marginPct:complete?(revenueKobo>0?Math.round(knownProfitKobo/revenueKobo*10000)/100:0):null,missingCostLines,knownCost:knownCostKobo/100,knownProfit:knownProfitKobo/100};
}
