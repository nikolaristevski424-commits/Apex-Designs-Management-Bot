// commands/tickets/support.js - Create a support ticket (v3.0)
const { SlashCommandBuilder, StringSelectMenuBuilder, ActionRowBuilder } = require('discord.js');
const ticketManager = require('../../utils/ticketManager');
const configManager = require('../../utils/configManager');
const embedManager = require('../../utils/embedManager');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('support')
    .setDescription('Create a new support ticket'),

  async execute(interaction) {
    try {
      const ticketTypes = configManager.get('ticketTypes.support');

      if (!ticketTypes || Object.keys(ticketTypes).length === 0) {
        return interaction.reply({
          embeds: [embedManager.error('No support types configured')],
          ephemeral: true,
        });
      }

      // Build select menu options from config
      const options = Object.entries(ticketTypes).map(([key, type]) => ({
        label: type.name,
        description: type.description,
        value: key,
        emoji: type.emoji,
      }));

      const selectMenu = new StringSelectMenuBuilder()
        .setCustomId(`support_type_select_${interaction.user.id}`)
        .setPlaceholder('Select support type...')
        .addOptions(options);

      const row = new ActionRowBuilder().addComponents(selectMenu);

      await interaction.reply({
        content: 'What do you need help with?',
        components: [row],
        ephemeral: true,
      });
    } catch (error) {
      console.error('Error in /support command:', error);
      await interaction.reply({
        embeds: [embedManager.error(`Failed to create support ticket: ${error.message}`)],
        ephemeral: true,
      });
    }
  },
};
