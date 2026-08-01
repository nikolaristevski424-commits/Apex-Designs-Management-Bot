const {getSlice,setSlice}=require('./storage');
const DEF={
  ticketCategoryId:null,
  logChannelId:null,
  paymentLogChannelId:null,
  vouchChannelId:null,
  portfolioChannelId:null,
  applicationsChannelId:null,
  staffRoleId:null,
  customerRoleId:null,
  paymentInfo:null,
  tosUrl:null,
  guidelines:null,
  designerCut:95,
  ticketCounter:0,
  configured:false,
  features:{
    pricing:true,
    payments:true,
    portfolio:true,
    economy:true,
    watermark:true,
    dashboard:true,
    infractions:true,
    memberJoin:true,
    orderLogging:true
  }
};
function getConfig(gId){return getSlice('config',gId,DEF);}
function updateConfig(gId,patch){const c={...getConfig(gId),...patch};setSlice('config',gId,c);return c;}
function nextTicket(gId){const c=getConfig(gId);c.ticketCounter=(c.ticketCounter||0)+1;setSlice('config',gId,c);return c.ticketCounter;}
module.exports={getConfig,updateConfig,nextTicket,DEF};
