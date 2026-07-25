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

// Load all commands from every subfolder
const cmdDir = path.join(__dirname, 'commands');
if (fs.existsSync(cmdDir)) {
  for (const folder of fs.readdirSync(cmdDir)) {
    const folderPath = path.join(cmdDir, folder);
    if (!fs.statSync(folderPath).isDirectory()) continue;
    for (const file of fs.readdirSync(folderPath).filter(f => f.endsWith('.js'))) {
      const cmd = require(path.join(folderPath, file));
      if (cmd?.data?.name) {
        client.commands.set(cmd.data.name, cmd);
      }
    }
  }
  console.log(`✅ Loaded ${client.commands.size} commands.`);
} else {
  console.warn('⚠️  Commands directory not found - skipping command loading.');
}

// Load events
const evtDir = path.join(__dirname, 'events');
if (fs.existsSync(evtDir)) {
  for (const file of fs.readdirSync(evtDir).filter(f => f.endsWith('.js'))) {
    const evt = require(path.join(evtDir, file));
    evt.once ? client.once(evt.name, (...a) => evt.execute(...a)) : client.on(evt.name, (...a) => evt.execute(...a));
  }
} else {
  console.warn('⚠️  Events directory not found - skipping event loading.');
}

if (!process.env.DISCORD_TOKEN) { console.error('❌ DISCORD_TOKEN missing from .env'); process.exit(1); }
client.login(process.env.DISCORD_TOKEN);
