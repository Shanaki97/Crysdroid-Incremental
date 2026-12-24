// Shared storage and price calculations; no independent mutable state.
export function quoteCapacity(resources,bonuses,count=1){
 if(!Number.isSafeInteger(count)||count<0)return null;
 const result={};
 for(const [id,bonus] of Object.entries(bonuses)){
   const cap=resources.get(id).capacity,delta=bonus*count;
   if(cap===null||!Number.isSafeInteger(delta)||delta<0||!Number.isSafeInteger(cap+delta))return null;
   result[id]=cap+delta;
 }
 return result;
}
export function applyCapacity(resources,quote){
 if(quote===null)throw new RangeError('Invalid capacity change');
 for(const [id,value] of Object.entries(quote))resources.setCapacity(id,value);
}
function fraction(value){
 if(!Number.isFinite(value)||value<=0)throw new RangeError('Invalid price factor');
 const [mantissa,exponent='0']=String(value).toLowerCase().split('e');
 const [whole,decimal='']=mantissa.split('.');
 const shift=Number(exponent)-decimal.length;
 let numerator=BigInt(whole+decimal),denominator=1n;
 if(shift>=0)numerator*=10n**BigInt(shift);else denominator=10n**BigInt(-shift);
 return [numerator,denominator];
}
export function unitBuildingCost(definition,owned,factors=[]){
 if(!Number.isSafeInteger(owned)||owned<0)throw new RangeError('Invalid building count');
 const [gn,gd]=fraction(definition.costGrowth);
 if(gn<=gd)throw new RangeError('Building growth must exceed one');
 let numerator=gn**BigInt(owned),denominator=gd**BigInt(owned);
 for(const factor of factors){const [n,d]=fraction(factor);numerator*=n;denominator*=d;}
 const cost={};
 for(const [id,base] of Object.entries(definition.baseCost)){
   if(!Number.isSafeInteger(base)||base<=0)throw new RangeError('Invalid base cost');
   const raw=BigInt(base)*numerator/denominator;
   if(raw<1n||raw>BigInt(Number.MAX_SAFE_INTEGER))return null;
   cost[id]=Number(raw);
 }
 return cost;
}
export function addCosts(a,b){
 if(!b)return null;
 const total={...a};
 for(const [id,n] of Object.entries(b)){
   const v=(total[id]??0)+n;
   if(!Number.isSafeInteger(v))return null;
   total[id]=v;
 }
 return total;
}
