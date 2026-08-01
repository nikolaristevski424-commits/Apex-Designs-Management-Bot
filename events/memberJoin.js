const { Events } = require('discord.js');
const { getConfig } = require('../utils/guildConfig');

module.exports = {
  name: Events.GuildMemberAdd,
  async execute(member) {
    const cfg = getConfig(member.guild.id);
    const welcomeChannel = member.guild.channels.cache.get(cfg.welcomeChannelId || cfg.logChannelId) || await member.guild.channels.fetch(cfg.welcomeChannelId || cfg.logChannelId).catch(() => null);
    if (!welcomeChannel) return;

    const welcomeRoleId = cfg.welcomeRoleId || null;
    if (welcomeRoleId) {
      const role = member.guild.roles.cache.get(welcomeRoleId) || await member.guild.roles.fetch(welcomeRoleId).catch(() => null);
      if (role) await member.roles.add(role).catch(() => {});
    }

    await welcomeChannel.send(`Welcome to **${member.guild.name}**, <@${member.user.id}>!`);
  }
};
