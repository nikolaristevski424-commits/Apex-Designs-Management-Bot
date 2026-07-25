const {EmbedBuilder,AttachmentBuilder}=require('discord.js');
const path=require('path');
const BRAND={red:0xd81c2a,black:0x0a0a0b,silver:0xaaacb0};
const BANNER_DIR=path.join(__dirname,'..','banners');
const BANNERS={welcome:'welcome_banner.png',ticket:'ticket_banner.png',pricelist:'pricelist_banner.png',portfolio:'portfolio_banner.png',vouch:'vouch_banner.png',staff:'staff_banner.png'};
function brandedEmbed({bannerKey=null,color=BRAND.red,...o}={}){
  const e=new EmbedBuilder().setColor(color);
  if(o.title)e.setTitle(o.title);if(o.description)e.setDescription(o.description);
  if(o.fields)e.addFields(o.fields);
  e.setFooter(o.footer||{text:'Apex Designs • Stand Above The Rest.'}).setTimestamp();
  if(o.thumbnail)e.setThumbnail(o.thumbnail);
  const files=[];
  if(bannerKey&&BANNERS[bannerKey]){const fn=BANNERS[bannerKey];const att=new AttachmentBuilder(path.join(BANNER_DIR,fn),{name:fn});e.setImage(`attachment://${fn}`);files.push(att);}
  return{embed:e,files};
}
function errorEmbed(msg){return new EmbedBuilder().setColor(0x8a0f1a).setTitle('⚠️ Error').setDescription(msg).setFooter({text:'Apex Designs'});}
function successEmbed(msg){return new EmbedBuilder().setColor(BRAND.red).setDescription(`✅ ${msg}`);}
module.exports={BRAND,brandedEmbed,errorEmbed,successEmbed};
