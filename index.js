// index.js - Apex Designs Bot entry point
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { Client, GatewayIntentBits, Collection, Partials } = require('discord.js');

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent],
  partials: [Partials.Channel],
});

client.commands = new Collection();

// Load commands from centralized registry
try {
  const commands = require('./commands');
  for (const [name, cmd] of Object.entries(commands)) {
    if (cmd?.data?.name) {
      client.commands.set(cmd.data.name, cmd);
    }
  }
  console.log(`✅ Loaded ${client.commands.size} commands from registry.`);
} catch (e) {
  console.error('❌ Failed to load commands:', e.message);
}

// Load events from files if available, otherwise use inline handlers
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
} else {
  console.warn('⚠️ Events directory not found - skipping event loading.');
}

if (!process.env.DISCORD_TOKEN) { console.error('❌ DISCORD_TOKEN missing from .env'); process.exit(1); }

// Handle interactions (slash commands, buttons, modals, etc)
client.on('interactionCreate', async (i) => {
  try {
    if (i.isChatInputCommand()) {
      const cmd = i.client.commands.get(i.commandName);
      if (cmd) await cmd.execute(i);
    }
  } catch (err) {
    console.error('[Interaction]', err);
    const p = { content: '❌ Something went wrong — please try again.', ephemeral: true };
    if (i.deferred || i.replied) await i.followUp(p).catch(() => {});
    else await i.reply(p).catch(() => {});
  }
});

// Bot ready
client.once('ready', () => {
  console.log(`✅ Bot logged in as ${client.user.tag}`);
});

client.login(process.env.DISCORD_TOKEN);
