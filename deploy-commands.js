// deploy-commands.js — run once to register slash commands with Discord
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { REST, Routes } = require('discord.js');

const commands = [];
try {
  const cmdRegistry = require('./commands');
  for (const [name, cmd] of Object.entries(cmdRegistry)) {
    if (cmd?.data) {
      commands.push(cmd.data.toJSON());
    }
  }
  console.log(`✅ Loaded ${commands.length} commands for deployment.`);
} catch (e) {
  console.error('❌ Failed to load commands:', e.message);
}

if (!process.env.DISCORD_TOKEN || !process.env.CLIENT_ID) { console.error('❌ Missing DISCORD_TOKEN or CLIENT_ID'); process.exit(1); }

const rest = new REST().setToken(process.env.DISCORD_TOKEN);
(async () => {
  try {
    console.log(`Deploying ${commands.length} commands…`);
    if (process.env.GUILD_ID) {
      await rest.put(Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID), { body: commands });
      console.log(`✅ ${commands.length} commands registered to guild ${process.env.GUILD_ID} (instant).`);
    } else {
      await rest.put(Routes.applicationCommands(process.env.CLIENT_ID), { body: commands });
      console.log(`✅ ${commands.length} global commands registered (up to 1 hour to appear).`);
    }
  } catch (e) { console.error('❌ Deploy failed:', e); }
})();
