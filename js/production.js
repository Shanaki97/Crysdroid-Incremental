export function createProductionSystem(resources,buildings){
 function refreshRates(){
  const rates=buildings.rates();
  for(const r of resources.all())resources.setRates(r.id,rates[r.id]??0,0);
  return rates;
 }
 return {
  refreshRates,
  update(dt){
   if(!Number.isFinite(dt)||dt<0)throw new RangeError('Invalid production interval');
   const rates=refreshRates();
   for(const [id,rate] of Object.entries(rates)){
    if(rate<=0)continue;
    const r=resources.get(id);
    if(!r.visible||r.capacity===null)continue;
    // Normalize tick-level floating point error without rounding spending or caps.
    const target=Math.min(r.capacity,Math.round((r.amount+rate*dt)*1e9)/1e9);
    resources.add(id,Math.max(0,target-r.amount));
   }
  },
  reset(){refreshRates();}
 };
}
