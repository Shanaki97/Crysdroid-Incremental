// Pure offline calculation. Only current, validated passive production is eligible.
export function calculateOffline(validated,now,policy,rates){
 const {save,capacities}=validated;
 if(!Number.isSafeInteger(now)||now<0||now>8640000000000000)throw new RangeError('Invalid current time');
 if(!Number.isFinite(policy.maxSeconds)||policy.maxSeconds<0||!Number.isFinite(policy.efficiency)||policy.efficiency<0||policy.efficiency>1)throw new RangeError('Invalid offline configuration');
 const clockRollback=now<save.savedAt;
 const elapsedSeconds=Math.max(0,(now-save.savedAt)/1000);
 const creditedSeconds=Math.min(elapsedSeconds,policy.maxSeconds);
 const balances={...save.resources}, rewards=[];
 for(const [id,rate] of Object.entries(rates)){
   if(!Number.isFinite(rate)||rate<0)throw new RangeError('Invalid offline rate');
   if(rate===0||capacities[id]===null||!Object.hasOwn(balances,id))continue;
   const potential=rate*creditedSeconds*policy.efficiency;
   const target=potential===0?balances[id]:Math.min(capacities[id],Math.round((balances[id]+potential)*1e9)/1e9);
   const earned=Math.max(0,target-balances[id]);
   balances[id]+=earned;
   rewards.push({id,rate,potential,earned,discarded:Math.max(0,potential-earned)});
 }
 return {save:{...save,resources:balances,savedAt:Math.max(now,save.savedAt)},summary:{elapsedSeconds,creditedSeconds,clockRollback,capped:elapsedSeconds>creditedSeconds,efficiency:policy.efficiency,rewards}};
}
