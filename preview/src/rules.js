// Shared by the classic-script HUD and the module-based screening player.
globalThis.ZeroRules=(()=>{
 const names=['探索','交涉','战斗']
 const attributes=[0,0,1,2,2]
 const cap=50
 function specialty(exp,stat){
  const index=attributes[stat]
  const points=Math.max(0,Math.min(cap,Number(exp?.[index])||0))
  return {specialty:names[index],factor:(100+points)/100}
 }
 function period(index,date=new Date()){
  const day=Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000)
  return index===0?day:index===1?Math.floor((day+3)/7):0
 }
 function migrate(s){
  if(!s||s.minutes==null)return
  const now=Date.now()
  for(const loan of Object.values(s.loans||{})){
   if(loan.until!=null){
    loan.expires=now+Math.max(0,loan.until-s.minutes)*60000
    delete loan.until
   }
  }
  for(const i of [0,1,2]){
   const interval=i===1?1:0, prior=Math.floor(s.minutes/(interval?10080:1440))
   if(i<2){
    const last=i?'lastTrip':'lastRead'
    if(s[last]===prior)s[last]=period(i)
    if(s.missions?.[i]===prior)s.missions[i]=period(i)
   }
   if(s.rounds?.[i+':'+prior])s.rounds[i+':'+period(interval)]=true
  }
  delete s.minutes
  delete s.move
 }
 return {names,attributes,cap,specialty,period,migrate}
})()
