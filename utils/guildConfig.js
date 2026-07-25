const {getSlice,setSlice}=require('./storage');
const DEF={ticketCategoryId:null,logChannelId:null,vouchChannelId:null,portfolioChannelId:null,applicationsChannelId:null,staffRoleId:null,customerRoleId:null,paymentInfo:null,tosUrl:null,guidelines:null,ticketCounter:0,configured:false};
function getConfig(gId){return getSlice('config',gId,DEF);}
function updateConfig(gId,patch){const c={...getConfig(gId),...patch};setSlice('config',gId,c);return c;}
function nextTicket(gId){const c=getConfig(gId);c.ticketCounter=(c.ticketCounter||0)+1;setSlice('config',gId,c);return c.ticketCounter;}
module.exports={getConfig,updateConfig,nextTicket,DEF};
