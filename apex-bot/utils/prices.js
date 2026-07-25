const {getSlice,setSlice}=require('./storage');
const DEFAULTS={'Logo Design':25,'Banner Design':15,'Discord Icon/PFP':10,'Server Branding Pack':60,'Thumbnail':12,'Overlay/Stream Pack':35,'Full Branding Suite':100};
const ADDONS={rush:{label:'Rush Order (24-48hr)',type:'percent',value:.3},revisions:{label:'Extra Revision Pack (+3)',type:'flat',value:10},source:{label:'Source Files (PSD/AI)',type:'flat',value:5},commercial:{label:'Commercial Use License',type:'flat',value:15}};
function getPrices(gId){return getSlice('prices',gId,DEFAULTS);}
function calculateQuote(prices,service,addons=[]){
  if(!(service in prices))throw new Error(`Unknown service: ${service}`);
  let total=prices[service];const bd=[`${service}: $${prices[service]}`];
  addons.map(k=>({k,a:ADDONS[k]})).filter(x=>x.a&&x.a.type==='flat').forEach(({a})=>{total+=a.value;bd.push(`${a.label}: +$${a.value}`);});
  addons.map(k=>({k,a:ADDONS[k]})).filter(x=>x.a&&x.a.type==='percent').forEach(({a})=>{const amt=total*a.value;total+=amt;bd.push(`${a.label}: +$${amt.toFixed(2)}`);});
  return{breakdown:bd,total};
}
module.exports={DEFAULTS,ADDONS,getPrices,calculateQuote};
