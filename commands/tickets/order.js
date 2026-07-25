// commands/tickets/order.js - Create an order ticket (v3.0)
const { SlashCommandBuilder, StringSelectMenuBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const ticketManager = require('../../utils/ticketManager');
const configManager = require('../../utils/configManager');
const embedManager = require('../../utils/embedManager');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('order')
    .setDescription('Create a new order ticket for Apex Designs services'),

  async execute(interaction) {
    try {
      const ticketTypes = configManager.get('ticketTypes.orders');

      if (!ticketTypes || Object.keys(ticketTypes).length === 0) {
        return interaction.reply({
          embeds: [embedManager.error('No order types configured')],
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
        .setCustomId(`order_type_select_${interaction.user.id}`)
        .setPlaceholder('Select order type...')
        .addOptions(options);

      const row = new ActionRowBuilder().addComponents(selectMenu);

      await interaction.reply({
        content: 'Select the type of order you want to create:',
        components: [row],
        ephemeral: true,
      });
    } catch (error) {
      console.error('Error in /order command:', error);
      await interaction.reply({
        embeds: [embedManager.error(`Failed to create order: ${error.message}`)],
        ephemeral: true,
      });
    }
  },
};

module.exports = {
  category: 'tickets', createOrderTicket,
  data: new SlashCommandBuilder().setName('order').setDescription('Start a new custom order with Apex Designs'),
  async execute(i) {
    const cfg = getConfig(i.guild.id);
    if (!cfg.configured || !cfg.ticketCategoryId) return i.reply({ embeds: [errorEmbed('Run `/setup` first.')], ephemeral: true });
    const modal = new ModalBuilder().setCustomId('order_modal').setTitle('New Apex Designs Order');
    modal.addComponents(modalFields(false).map(f => new ActionRowBuilder().addComponents(f)));
    return i.showModal(modal);
  },
  async handleModalSubmit(i) {
    await createOrderTicket(i, { service: i.fields.getTextInputValue('order_service'), details: i.fields.getTextInputValue('order_details'), budget: i.fields.getTextInputValue('order_budget'), deadline: i.fields.getTextInputValue('order_deadline') || 'Not specified' });
  },
  buildPanelModal(service) {
    const modal = new ModalBuilder().setCustomId(`order_modal_panel__${encodeURIComponent(service)}`).setTitle(`Order — ${service}`.slice(0, 45));
    modal.addComponents(modalFields(true).map(f => new ActionRowBuilder().addComponents(f)));
    return modal;
  },
  async handlePanelModalSubmit(i, service) {
    await createOrderTicket(i, { service, details: i.fields.getTextInputValue('order_details'), budget: i.fields.getTextInputValue('order_budget'), deadline: i.fields.getTextInputValue('order_deadline') || 'Not specified' });
  },
};
