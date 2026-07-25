const {PermissionFlagsBits}=require('discord.js');
const {getConfig}=require('./guildConfig');
function isStaff(m){if(!m)return false;if(m.permissions.has(PermissionFlagsBits.Administrator))return true;const{staffRoleId}=getConfig(m.guild.id);return staffRoleId&&m.roles.cache.has(staffRoleId);}
function isManager(m){if(!m)return false;return m.permissions.has(PermissionFlagsBits.Administrator)||m.permissions.has(PermissionFlagsBits.ManageGuild);}
module.exports={isStaff,isManager};
