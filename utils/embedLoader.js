// embedLoader.js - Load and manage modular embeds
const fs = require('fs');
const path = require('path');
const config = require('./configManager');

class EmbedLoader {
  constructor(client) {
    this.client = client;
    this.embeds = {};
    this.loadAll();
  }

  loadAll() {
    const embedsPath = path.join(__dirname, '../embeds');
    if (!fs.existsSync(embedsPath)) return;

    const files = fs.readdirSync(embedsPath).filter(f => f.endsWith('.js'));

    for (const file of files) {
      try {
        const embed = require(path.join(embedsPath, file));
        this.embeds[embed.name] = embed;
      } catch (e) {
        console.error(`Failed to load embed ${file}:`, e.message);
      }
    }

    console.log(`✅ Loaded ${Object.keys(this.embeds).length} modular embeds.`);
  }

  async postEmbed(name) {
    const embed = this.embeds[name];
    if (!embed) return console.error(`Embed ${name} not found`);

    const channelKey = embed.channel;
    const channelId = config.get(`channels.channels.${channelKey}`);
    
    if (!channelId) {
      console.warn(`Channel ID not configured for ${embed.name}`);
      return;
    }

    const channel = this.client.channels.cache.get(channelId);
    if (!channel) {
      console.error(`Channel ${channelId} not found`);
      return;
    }

    try {
      await channel.send({
        embeds: [embed.embed],
        components: embed.buttons ? [/* Convert to ActionRow if needed */] : []
      });
      console.log(`✅ Posted embed: ${name}`);
    } catch (e) {
      console.error(`Failed to post embed ${name}:`, e.message);
    }
  }

  getEmbed(name) {
    return this.embeds[name];
  }
}

module.exports = EmbedLoader;
