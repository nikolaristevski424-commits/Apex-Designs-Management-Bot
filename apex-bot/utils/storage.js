const fs=require('fs'),path=require('path');
const DIR=path.join(__dirname,'..','data');
const fp=n=>path.join(DIR,`${n}.json`);
function ensure(n,d={}){if(!fs.existsSync(DIR))fs.mkdirSync(DIR,{recursive:true});if(!fs.existsSync(fp(n)))fs.writeFileSync(fp(n),JSON.stringify(d,null,2));}
function read(n,d={}){ensure(n,d);try{return JSON.parse(fs.readFileSync(fp(n),'utf8'));}catch{return d;}}
function write(n,data){ensure(n,{});fs.writeFileSync(fp(n),JSON.stringify(data,null,2));return data;}
function getSlice(store,guildId,def){const all=read(store,{});if(!all[guildId]){all[guildId]=JSON.parse(JSON.stringify(def));write(store,all);}return all[guildId];}
function setSlice(store,guildId,slice){const all=read(store,{});all[guildId]=slice;write(store,all);return slice;}
module.exports={read,write,getSlice,setSlice};
