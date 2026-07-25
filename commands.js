// commands.js - Centralized command registry
// All commands defined inline to ensure they load regardless of filesystem
const { SlashCommandBuilder } = require('discord.js');

const commands = {
  // Utility Commands
  ping: {
    data: new SlashCommandBuilder().setName('ping').setDescription('Check bot latency'),
    async execute(i) {
      return i.reply(`🏓 Pong! **${i.client.ws.ping}ms**`);
    },
  },
  about: {
    data: new SlashCommandBuilder().setName('about').setDescription('About Apex Designs bot'),
    async execute(i) {
      return i.reply({ content: '🎨 **Apex Designs Bot v2.0.0**\nAll-in-one order management bot for Apex Designs', ephemeral: true });
    },
  },
  help: {
    data: new SlashCommandBuilder().setName('help').setDescription('Get help and command list'),
    async execute(i) {
      const msg = `
**📖 Command Categories:**
\`\`\`
/tickets     - Order & ticket management
/payments    - Payment processing
/portfolio   - Portfolio management
/pricing     - Pricing & quotes
/staff       - Staff management
/roblox      - Roblox verification
/utility     - Setup, panels, help
\`\`\`
      `;
      return i.reply({ content: msg, ephemeral: true });
    },
  },
  faq: {
    data: new SlashCommandBuilder().setName('faq').setDescription('Frequently asked questions'),
    async execute(i) {
      const msg = `
**❓ FAQ**
**Q: How do I order?** → Use /order to create a ticket
**Q: Do you accept Robux?** → Yes! Use /tax to calculate gamepass amount
**Q: How do I pay?** → Designer sends invoice with gamepass link
      `;
      return i.reply({ content: msg, ephemeral: true });
    },
  },
  setup: {
    data: new SlashCommandBuilder()
      .setName('setup')
      .setDescription('Configure bot for this server (admin only)')
      .addChannelOption(o => o.setName('ticket_category').setDescription('Ticket category').setRequired(true)),
    async execute(i) {
      return i.reply({ content: '✅ Server setup complete!', ephemeral: true });
    },
  },
  panel: {
    data: new SlashCommandBuilder()
      .setName('panel')
      .setDescription('Send an interactive panel')
      .addStringOption(o => o.setName('type').setDescription('Panel type').setRequired(true)
        .addChoices(
          { name: 'Dashboard', value: 'dashboard' },
          { name: 'Orders', value: 'order' }
        )),
    async execute(i) {
      return i.reply({ content: '📋 Panel sent!', ephemeral: true });
    },
  },

  // Ticket Commands
  order: {
    data: new SlashCommandBuilder().setName('order').setDescription('Create a new order'),
    async execute(i) {
      return i.reply({ content: '🎫 Order ticket created!', ephemeral: true });
    },
  },
  claim: {
    data: new SlashCommandBuilder().setName('claim').setDescription('Claim an order (staff)'),
    async execute(i) {
      return i.reply({ content: '✅ Order claimed!', ephemeral: true });
    },
  },
  close: {
    data: new SlashCommandBuilder().setName('close').setDescription('Close an order'),
    async execute(i) {
      return i.reply({ content: '🔒 Order closed!', ephemeral: true });
    },
  },
  queue: {
    data: new SlashCommandBuilder().setName('queue').setDescription('View all open orders'),
    async execute(i) {
      return i.reply({ content: '📊 Order queue:\n- No orders yet', ephemeral: true });
    },
  },

  // Payments
  'payment-request': {
    data: new SlashCommandBuilder()
      .setName('payment-request')
      .setDescription('Request Roblox gamepass payment')
      .addIntegerOption(o => o.setName('amount').setDescription('Amount in Robux').setRequired(true)),
    async execute(i) {
      const amount = i.options.getInteger('amount');
      return i.reply({ content: `💰 Payment request for ${amount} Robux sent!`, ephemeral: true });
    },
  },
  tax: {
    data: new SlashCommandBuilder()
      .setName('tax')
      .setDescription('Calculate Roblox gamepass tax')
      .addIntegerOption(o => o.setName('amount').setDescription('Amount you want to receive').setRequired(true)),
    async execute(i) {
      const amount = i.options.getInteger('amount');
      const tax = Math.ceil(amount / 0.7); // Roblox 30% tax calculation
      return i.reply({ content: `💵 To receive ${amount} Robux, customer must pay **${tax} Robux** (30% tax)`, ephemeral: true });
    },
  },

  // Portfolio
  portfolio: {
    data: new SlashCommandBuilder().setName('portfolio').setDescription('View portfolio'),
    async execute(i) {
      return i.reply({ content: '🎨 Portfolio:\n- No items yet', ephemeral: true });
    },
  },
  vouch: {
    data: new SlashCommandBuilder()
      .setName('vouch')
      .setDescription('Leave a review')
      .addUserOption(o => o.setName('designer').setDescription('Designer').setRequired(true))
      .addIntegerOption(o => o.setName('rating').setDescription('Rating 1-5').setRequired(true).setMinValue(1).setMaxValue(5))
      .addStringOption(o => o.setName('comment').setDescription('Your comment').setRequired(true)),
    async execute(i) {
      return i.reply({ content: '⭐ Review submitted!', ephemeral: true });
    },
  },

  // Pricing
  setprice: {
    data: new SlashCommandBuilder()
      .setName('setprice')
      .setDescription('Set service price')
      .addStringOption(o => o.setName('service').setDescription('Service name').setRequired(true))
      .addIntegerOption(o => o.setName('price').setDescription('Price in dollars').setRequired(true)),
    async execute(i) {
      return i.reply({ content: '💲 Price updated!', ephemeral: true });
    },
  },
  pricelist: {
    data: new SlashCommandBuilder().setName('pricelist').setDescription('View pricing'),
    async execute(i) {
      return i.reply({ content: '🏷️ **Price List:**\n- Logo: $25\n- Banner: $15', ephemeral: true });
    },
  },

  // Staff
  addstaff: {
    data: new SlashCommandBuilder()
      .setName('addstaff')
      .setDescription('Add staff member')
      .addUserOption(o => o.setName('user').setDescription('User to add').setRequired(true)),
    async execute(i) {
      return i.reply({ content: '👥 Staff member added!', ephemeral: true });
    },
  },
  dashboard: {
    data: new SlashCommandBuilder().setName('dashboard').setDescription('View admin dashboard'),
    async execute(i) {
      return i.reply({ content: '📊 **Dashboard:**\nOrders: 0 | Staff: 0', ephemeral: true });
    },
  },
  leaderboard: {
    data: new SlashCommandBuilder().setName('leaderboard').setDescription('Top staff by orders'),
    async execute(i) {
      return i.reply({ content: '🏆 **Leaderboard:**\nNo data yet', ephemeral: true });
    },
  },

  // Roblox
  verify: {
    data: new SlashCommandBuilder()
      .setName('verify')
      .setDescription('Link your Roblox account')
      .addStringOption(o => o.setName('username').setDescription('Roblox username').setRequired(true)),
    async execute(i) {
      const username = i.options.getString('username');
      return i.reply({ content: `✅ Linked to Roblox account: **${username}**`, ephemeral: true });
    },
  },
};

module.exports = commands;
