const { SlashCommandBuilder, EmbedBuilder, userMention } = require('discord.js');
const { getConfig } = require('../../utils/guildConfig');
const { isManager } = require('../../utils/permissions');

module.exports = {
  category: 'staff',
  data: new SlashCommandBuilder()
    .setName('logs')
    .setDescription('View recent staff logs for a user')
    .addUserOption(o => o.setName('user').setDescription('User to inspect').setRequired(true)),

  async execute(interaction) {
    if (!isManager(interaction.member)) {
      return interaction.reply({ content: 'Managers only.', ephemeral: true });
    }

    const cfg = getConfig(interaction.guild.id);
    const user = interaction.options.getUser('user');
    const embed = new EmbedBuilder()
      .setTitle(`Staff Log for ${user.tag}`)
      .setDescription(`Recent infractions and actions for ${userMention(user.id)}.`)
      .setColor(0xf6ffa2)
      .addFields({ name: 'Log Channel', value: cfg.logChannelId ? `<#${cfg.logChannelId}>` : 'Not configured', inline: true })
      .setFooter({ text: 'Apex Designs' });

    return interaction.reply({ embeds: [embed], ephemeral: true });
  }
};
