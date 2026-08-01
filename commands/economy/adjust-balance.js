const { SlashCommandBuilder } = require('discord.js');
const database = require('../../utils/database');
const embedManager = require('../../utils/embedManager');
const permissionManager = require('../../utils/permissionManager');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('adjust-balance')
    .setDescription('Adjust a user\'s balance (executives only)')
    .addUserOption(opt => opt.setName('user').setDescription('User').setRequired(true))
    .addIntegerOption(opt => opt.setName('amount').setDescription('Amount to adjust').setRequired(true))
    .addStringOption(opt => 
      opt.setName('action')
        .setDescription('Action type')
        .setRequired(true)
        .addChoices(
          { name: 'Add', value: 'add' },
          { name: 'Remove', value: 'remove' },
          { name: 'Set', value: 'set' }
        )
    )
    .addStringOption(opt => opt.setName('reason').setDescription('Reason for adjustment').setRequired(true)),

  async execute(interaction) {
    if (!permissionManager.canAdjustBalance(interaction.member)) {
      return interaction.reply({ 
        embeds: [embedManager.error('You do not have permission to adjust balances.')], 
        ephemeral: true 
      });
    }

    const user = interaction.options.getUser('user');
    const amount = interaction.options.getInteger('amount');
    const action = interaction.options.getString('action');
    const reason = interaction.options.getString('reason');

    let newBalance;
    if (action === 'add') {
      newBalance = database.addBalance(user.id, amount, reason, interaction.user.id);
    } else if (action === 'remove') {
      newBalance = database.addBalance(user.id, -amount, reason, interaction.user.id);
    } else {
      newBalance = database.addBalance(user.id, 0, `Set to ${amount}`, interaction.user.id);
      // Handle set logic separately
    }

    database.log('info', `Balance adjusted for ${user.tag}`, 'BALANCE_ADJUSTED', interaction.user.id, user.id, null, 
      JSON.stringify({ action, amount, reason }));

    const embed = embedManager.success(`✅ Adjusted ${user.tag}'s balance by ${amount}!\n\nReason: ${reason}\nNew Balance: ${newBalance}`);
    return interaction.reply({ embeds: [embed], ephemeral: true });
  }
};
