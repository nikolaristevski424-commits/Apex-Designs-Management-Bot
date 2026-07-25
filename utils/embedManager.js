const { EmbedBuilder } = require('discord.js');
const config = require('./configManager');

class EmbedManager {
  createEmbed(title, description, fields = [], color = null) {
    const brandColor = color || config.get('branding.colorHex');
    const embed = new EmbedBuilder()
      .setColor(brandColor)
      .setTitle(title)
      .setDescription(description)
      .setFooter({ text: config.get('branding.footerText') })
      .setTimestamp();

    if (fields.length > 0) {
      embed.addFields(fields);
    }

    return embed;
  }

  error(message) {
    return new EmbedBuilder()
      .setColor(0x8a0f1a)
      .setTitle('❌ Error')
      .setDescription(message)
      .setFooter({ text: config.get('branding.footerText') });
  }

  success(message) {
    return new EmbedBuilder()
      .setColor(0x28a745)
      .setTitle('✅ Success')
      .setDescription(message)
      .setFooter({ text: config.get('branding.footerText') });
  }

  warning(title, description) {
    return new EmbedBuilder()
      .setColor(0xffc107)
      .setTitle(`⚠️ ${title}`)
      .setDescription(description)
      .setFooter({ text: config.get('branding.footerText') });
  }

  ticket(ticketNumber, type, user, status = 'Open') {
    return this.createEmbed(
      `🎫 Ticket #${ticketNumber}`,
      `**Type:** ${type}\n**User:** ${user}\n**Status:** ${status}`,
      [
        { name: 'Created', value: `<t:${Math.floor(Date.now() / 1000)}:R>`, inline: true },
        { name: 'Status', value: status, inline: true }
      ]
    );
  }

  balance(user, balance, earned, spent) {
    return this.createEmbed(
      `💎 Balance for ${user.username}`,
      `Current Balance: **${balance}** ${config.get('economy.currencyEmoji')}`,
      [
        { name: 'Earned', value: `${earned} ${config.get('economy.currencyEmoji')}`, inline: true },
        { name: 'Spent', value: `${spent} ${config.get('economy.currencyEmoji')}`, inline: true }
      ]
    );
  }
}

module.exports = new EmbedManager();
