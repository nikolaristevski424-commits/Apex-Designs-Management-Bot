const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getConfig } = require('../../utils/guildConfig');
const { isManager } = require('../../utils/permissions');

module.exports = {
  category: 'utility',
  data: new SlashCommandBuilder()
    .setName('payment-request')
    .setDescription('Send a payment request to a customer')
    .addUserOption(o => o.setName('user').setDescription('Customer').setRequired(true))
    .addStringOption(o => o.setName('amount').setDescription('Amount due').setRequired(true))
    .addStringOption(o => o.setName('reason').setDescription('Reason').setRequired(true)),

  async execute(interaction) {
    if (!isManager(interaction.member)) {
      return interaction.reply({ content: 'Managers only.', ephemeral: true });
    }

    const cfg = getConfig(interaction.guild.id);
    const user = interaction.options.getUser('user');
    const channel = interaction.client.channels.cache.get(cfg.paymentLogChannelId || cfg.logChannelId) || await interaction.client.channels.fetch(cfg.paymentLogChannelId || cfg.logChannelId).catch(() => null);
    if (!channel) return interaction.reply({ content: 'No payment log channel configured.', ephemeral: true });

    const embed = new EmbedBuilder()
      .setTitle('Payment Request')
      .setDescription(`${user} please pay ${interaction.options.getString('amount')} for ${interaction.options.getString('reason')}.`)
      .setColor(0x2d2d31)
      .setFooter({ text: 'Apex Designs' });

    await channel.send({ embeds: [embed] });
    return interaction.reply({ content: 'Payment request sent.', ephemeral: true });
  }
};
