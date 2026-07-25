// utils/ticketManager.js - Ticket creation, channel management, routing
const { ChannelType, PermissionFlagsBits } = require('discord.js');
const configManager = require('./configManager');
const database = require('./database');

class TicketManager {
  /**
   * Create a new ticket and its channel
   * @param {Guild} guild - Discord guild
   * @param {User} user - Ticket creator
   * @param {string} ticketType - 'support' or 'order'
   * @param {string} typeKey - Specific type (e.g., 'discord_bot', 'general_support')
   * @returns {Object} Ticket data with channel
   */
  async createTicket(guild, user, ticketType, typeKey) {
    const config = configManager;
    const ticketTypes = config.get('ticketTypes');
    const channels = config.get('channels.categories');

    // Validate ticket type configuration
    if (ticketType === 'order' && !ticketTypes.orders[typeKey]) {
      throw new Error(`Invalid order type: ${typeKey}`);
    }
    if (ticketType === 'support' && !ticketTypes.support[typeKey]) {
      throw new Error(`Invalid support type: ${typeKey}`);
    }

    const typeData = ticketTypes[ticketType === 'order' ? 'orders' : 'support'][typeKey];
    const categoryId = channels[typeData.category];

    if (!categoryId) {
      throw new Error(`Category not configured for ${typeData.category}`);
    }

    // Get category
    const category = guild.channels.cache.get(categoryId);
    if (!category || category.type !== ChannelType.GuildCategory) {
      throw new Error(`Category ${typeData.category} not found or invalid`);
    }

    // Generate ticket number
    const ticketId = `${ticketType.charAt(0).toUpperCase()}-${Date.now().toString().slice(-6)}`;

    // Create channel
    const channelName = `${typeData.emoji}-${user.username}-${ticketId}`.toLowerCase().slice(0, 100);
    const channel = await guild.channels.create({
      name: channelName,
      type: ChannelType.GuildText,
      parent: category,
      topic: `Ticket: ${ticketId} | Type: ${typeData.name} | User: ${user.username}`,
      permissionOverwrites: [
        {
          id: guild.id,
          deny: [PermissionFlagsBits.ViewChannel],
        },
        {
          id: user.id,
          allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory],
        },
        {
          id: typeData.supportRole || guild.id, // Support team if role exists
          allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory],
        },
      ],
    });

    // Save to database
    const ticketData = {
      ticketId,
      guildId: guild.id,
      channelId: channel.id,
      userId: user.id,
      ticketType,
      orderType: typeData.type || typeKey,
      status: 'open',
      claimedBy: null,
    };

    database.createTicket(ticketData);

    // Log action
    database.log(
      'info',
      `Ticket created: ${ticketId}`,
      'TICKET_CREATED',
      null,
      user.id,
      ticketId,
      JSON.stringify({ type: ticketType, typeKey, channelId: channel.id })
    );

    return { ticketId, channel, typeData };
  }

  /**
   * Close a ticket
   * @param {Guild} guild - Discord guild
   * @param {string} ticketId - Ticket ID
   * @param {User} closer - User closing the ticket
   */
  async closeTicket(guild, ticketId, closer) {
    const ticket = database.getTicket(ticketId);
    if (!ticket) throw new Error(`Ticket ${ticketId} not found`);

    const channel = guild.channels.cache.get(ticket.channelId);
    if (channel) {
      await channel.delete().catch(() => null);
    }

    database.updateTicketStatus(ticketId, 'closed');
    database.log(
      'info',
      `Ticket closed: ${ticketId}`,
      'TICKET_CLOSED',
      closer.id,
      ticket.userId,
      ticketId
    );
  }

  /**
   * Claim a ticket
   * @param {string} ticketId - Ticket ID
   * @param {User} claimer - Staff member claiming
   */
  async claimTicket(ticketId, claimer) {
    const ticket = database.getTicket(ticketId);
    if (!ticket) throw new Error(`Ticket ${ticketId} not found`);
    if (ticket.claimedBy) throw new Error(`Ticket already claimed by ${ticket.claimedBy}`);

    database.claimTicket(ticketId, claimer.id);
    database.log(
      'info',
      `Ticket claimed by ${claimer.username}`,
      'TICKET_CLAIMED',
      claimer.id,
      ticket.userId,
      ticketId
    );
  }

  /**
   * Unclaim a ticket
   * @param {string} ticketId - Ticket ID
   * @param {User} unclaimer - Staff member unclaiming
   */
  async unclaimTicket(ticketId, unclaimer) {
    const ticket = database.getTicket(ticketId);
    if (!ticket) throw new Error(`Ticket ${ticketId} not found`);

    database.claimTicket(ticketId, null);
    database.log(
      'info',
      `Ticket unclaimed by ${unclaimer.username}`,
      'TICKET_UNCLAIMED',
      unclaimer.id,
      ticket.userId,
      ticketId
    );
  }

  /**
   * Rename a ticket
   * @param {Guild} guild - Discord guild
   * @param {string} ticketId - Ticket ID
   * @param {string} newName - New name
   * @param {User} renamer - User renaming
   */
  async renameTicket(guild, ticketId, newName, renamer) {
    const ticket = database.getTicket(ticketId);
    if (!ticket) throw new Error(`Ticket ${ticketId} not found`);

    const channel = guild.channels.cache.get(ticket.channelId);
    if (channel) {
      await channel.setName(newName.toLowerCase().slice(0, 100)).catch(() => null);
    }

    database.log(
      'info',
      `Ticket renamed to: ${newName}`,
      'TICKET_RENAMED',
      renamer.id,
      ticket.userId,
      ticketId
    );
  }

  /**
   * Complete/mark a ticket as resolved
   * @param {string} ticketId - Ticket ID
   * @param {User} completer - User marking as complete
   */
  async completeTicket(ticketId, completer) {
    const ticket = database.getTicket(ticketId);
    if (!ticket) throw new Error(`Ticket ${ticketId} not found`);

    database.completeTicket(ticketId);
    database.log(
      'info',
      `Ticket marked as complete`,
      'TICKET_COMPLETED',
      completer.id,
      ticket.userId,
      ticketId
    );
  }
}

module.exports = new TicketManager();
