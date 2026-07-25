const{Events,ActivityType}=require('discord.js');
module.exports={name:Events.ClientReady,once:true,execute(client){
  console.log(`✅ Apex Designs bot online as ${client.user.tag}`);
  client.user.setPresence({activities:[{name:'custom orders | /order',type:ActivityType.Watching}],status:'online'});
}};
