const { SlashCommandBuilder } = require('discord.js');
const OrderCounter = require('../schemas/orderCounter');
const OrderStatus = require('../schemas/orderlog');

const MANAGER_ROLE = 'PAYOUT_MANAGER_ROLE_ID';

module.exports = {
  data: new SlashCommandBuilder()
    .setName('order')
    .setDescription('Order system admin tools')
    .addSubcommand(sub =>
      sub
        .setName('reset')
        .setDescription('Delete all order ID counts and reset count for week.')
    ),

  run: async ({ interaction }) => {
    const sub = interaction.options.getSubcommand();

    if (sub !== 'reset') return;

    if (!interaction.member.roles.cache.has(MANAGER_ROLE)) {
      return interaction.reply({
        content: 'You do not have permission to use this command.',
        ephemeral: true
      });
    }

    await interaction.deferReply({ ephemeral: true });

    try {
      await OrderStatus.deleteMany({});
      await OrderCounter.deleteMany({});

      await OrderCounter.create({
        _id: 'orderId',
        value: 1
      });

      await interaction.editReply(
        'All orders deleted and order counter reset back to **#1**.'
      );

    } catch (err) {
      console.error(err);
      await interaction.editReply(
        'Failed to reset orders. Check console for details.'
      );
    }
  }
};
