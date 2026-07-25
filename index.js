// index.js - Apex Designs Bot v3.0 - Advanced System
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { Client, GatewayIntentBits, Collection, Partials, Events } = require('discord.js');

// Load utilities
const config = require('./utils/configManager');
const database = require('./utils/database');
const commandLoader = require('./utils/commandLoader');
const EmbedLoader = require('./utils/embedLoader');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.DirectMessages
  ],
  partials: [Partials.Channel, Partials.Message],
});

client.commands = new Collection();
client.config = config;
client.database = database;
let embedLoader;

// Load commands dynamically
try {
  const commands = commandLoader();
  for (const [name, cmd] of Object.entries(commands)) {
    if (cmd?.data?.name) {
      client.commands.set(cmd.data.name, cmd);
    }
  }
  console.log(`✅ Loaded ${client.commands.size} commands.`);
} catch (e) {
  console.error('❌ Failed to load commands:', e.message);
}

// Load events
const evtDir = path.join(__dirname, 'events');
if (fs.existsSync(evtDir)) {
  for (const file of fs.readdirSync(evtDir).filter(f => f.endsWith('.js'))) {
    try {
      const evt = require(path.join(evtDir, file));
      evt.once ? client.once(evt.name, (...a) => evt.execute(...a)) : client.on(evt.name, (...a) => evt.execute(...a));
    } catch (e) {
      console.error(`Failed to load event ${file}:`, e.message);
    }
  }
  console.log('✅ Events loaded.');
}

// Interaction handler
client.on(Events.InteractionCreate, async (interaction) => {
  try {
    if (interaction.isChatInputCommand()) {
      const cmd = client.commands.get(interaction.commandName);
      if (!cmd) return;
      
      await cmd.execute(interaction);
    } else if (interaction.isButton()) {
      // Button handling
      database.log('info', `Button clicked: ${interaction.customId}`, 'BUTTON_CLICKED', interaction.user.id);
    } else if (interaction.isStringSelectMenu()) {
      // Select menu handling
    } else if (interaction.isModalSubmit()) {
      // Modal submission handling
    }
  } catch (error) {
    console.error('[Interaction Error]', error);
    const embed = require('./utils/embedManager').error('An error occurred processing your request.');
    const response = { embeds: [embed], ephemeral: true };
    
    if (interaction.deferred || interaction.replied) {
      await interaction.followUp(response).catch(() => {});
    } else {
      await interaction.reply(response).catch(() => {});
    }
  }
});

// Ready event
client.on(Events.ClientReady, () => {
  console.log(`✅ Bot logged in as ${client.user.tag}`);
  embedLoader = new EmbedLoader(client);
  
  client.user.setActivity(`/help | Apex Designs v3.0`, { type: 'WATCHING' });
});

// Verify token exists
if (!process.env.DISCORD_TOKEN) {
  console.error('❌ DISCORD_TOKEN missing from .env');
  process.exit(1);
}

// Login
client.login(process.env.DISCORD_TOKEN);
