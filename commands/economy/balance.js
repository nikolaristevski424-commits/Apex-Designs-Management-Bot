const { SlashCommandBuilder } = require('discord.js');
const database = require('../../utils/database');
const embedManager = require('../../utils/embedManager');
const config = require('../../utils/configManager');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('balance')
    .setDescription('Check your credit balance')
    .addUserOption(opt => 
      opt.setName('user')
        .setDescription('User to check (admin only)')
        .setRequired(false)
    ),

  async execute(interaction) {
    const targetUser = interaction.options.getUser('user') || interaction.user;

    // If checking another user, verify admin
    if (targetUser.id !== interaction.user.id) {
      const permManager = require('../../utils/permissionManager');
      if (!permManager.isManagement(interaction.member)) {
        return interaction.reply({ 
          embeds: [embedManager.error('You do not have permission to view other users\' balances.')], 
          ephemeral: true 
        });
      }
    }

    const balance = database.getBalance(targetUser.id);
    const embed = embedManager.balance(targetUser, balance.balance, balance.earned, balance.spent);

    return interaction.reply({ embeds: [embed], ephemeral: true });
  }
};
