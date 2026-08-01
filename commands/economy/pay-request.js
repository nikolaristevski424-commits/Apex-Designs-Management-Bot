const { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const database = require('../../utils/database');
const embedManager = require('../../utils/embedManager');
const permissionManager = require('../../utils/permissionManager');
const config = require('../../utils/configManager');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('pay-request')
    .setDescription('Create a payment request (staff only)')
    .addUserOption(opt => opt.setName('customer').setDescription('Customer').setRequired(true))
    .addIntegerOption(opt => opt.setName('amount').setDescription('Amount in credits').setRequired(true))
    .addStringOption(opt => opt.setName('reason').setDescription('Reason/description').setRequired(true))
    .addStringOption(opt => opt.setName('order-number').setDescription('Order number (optional)').setRequired(false)),

  async execute(interaction) {
    if (!permissionManager.hasPermission(interaction.member, 'payment.request')) {
      return interaction.reply({ 
        embeds: [embedManager.error('You do not have permission to create payment requests.')], 
        ephemeral: true 
      });
    }

    const customer = interaction.options.getUser('customer');
    const amount = interaction.options.getInteger('amount');
    const reason = interaction.options.getString('reason');
    const orderNumber = interaction.options.getString('order-number') || 'N/A';

    const paymentEmbed = embedManager.createEmbed(
      '💰 Payment Request',
      `A new payment request has been created.`,
      [
        { name: 'Customer', value: customer.toString(), inline: true },
        { name: 'Amount', value: `${amount} ${config.get('economy.currencyEmoji')}`, inline: true },
        { name: 'Order Number', value: orderNumber, inline: true },
        { name: 'Description', value: reason, inline: false },
        { name: 'Requested By', value: interaction.user.toString(), inline: true },
        { name: 'Request ID', value: `pr_${Date.now()}`, inline: true }
      ]
    );

    const buttons = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId(`approve_${customer.id}_${Date.now()}`).setLabel('Approve').setStyle(ButtonStyle.Success),
      new ButtonBuilder().setCustomId(`deny_${customer.id}_${Date.now()}`).setLabel('Deny').setStyle(ButtonStyle.Danger),
      new ButtonBuilder().setCustomId(`paid_${customer.id}_${Date.now()}`).setLabel('Mark Paid').setStyle(ButtonStyle.Primary)
    );

    const paymentChannel = interaction.guild.channels.cache.get(config.get(`channels.channels.paymentRequests`));
    if (paymentChannel) {
      await paymentChannel.send({ embeds: [paymentEmbed], components: [buttons] });
    }

    database.log('info', `Payment request created`, 'PAYMENT_REQUEST_CREATED', interaction.user.id, customer.id, null, 
      JSON.stringify({ amount, reason, orderNumber }));

    return interaction.reply({ 
      embeds: [embedManager.success(`Payment request created for ${customer.tag} (${amount} ${config.get('economy.currencyEmoji')})`)], 
      ephemeral: true 
    });
  }
};
