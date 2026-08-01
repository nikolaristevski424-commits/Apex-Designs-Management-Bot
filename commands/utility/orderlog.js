const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getConfig } = require('../../utils/guildConfig');
const { isManager } = require('../../utils/permissions');

module.exports = {
  category: 'utility',
  data: new SlashCommandBuilder()
    .setName('orderlog')
    .setDescription('Send an order completion log to the configured channel')
    .addStringOption(o => o.setName('status').setDescription('Order status').setRequired(true).addChoices(
      { name: 'Completed', value: 'completed' },
      { name: 'Paid', value: 'paid' },
      { name: 'Delivered', value: 'delivered' }
    ))
    .addStringOption(o => o.setName('details').setDescription('Order details').setRequired(true)),

  async execute(interaction) {
    if (!isManager(interaction.member)) {
      return interaction.reply({ content: 'Managers only.', ephemeral: true });
    }

    const cfg = getConfig(interaction.guild.id);
    const channel = interaction.client.channels.cache.get(cfg.paymentLogChannelId || cfg.logChannelId) || await interaction.client.channels.fetch(cfg.paymentLogChannelId || cfg.logChannelId).catch(() => null);
    if (!channel) return interaction.reply({ content: 'No log channel configured.', ephemeral: true });

    const embed = new EmbedBuilder()
      .setTitle('Order Log')
      .setDescription(interaction.options.getString('details'))
      .setColor(0x2d2d31)
      .addFields({ name: 'Status', value: interaction.options.getString('status') })
      .setFooter({ text: 'Apex Designs' });

    await channel.send({ embeds: [embed] });
    return interaction.reply({ content: 'Order log sent.', ephemeral: true });
  }
};
