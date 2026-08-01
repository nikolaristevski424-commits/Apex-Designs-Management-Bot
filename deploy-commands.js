// deploy-commands.js — run once to register slash commands with Discord
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { REST, Routes } = require('discord.js');

const commands = [];
try {
  const loadCommands = require('./utils/commandLoader');
  const cmdRegistry = loadCommands();
  for (const cmd of Object.values(cmdRegistry)) {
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
    console.log(`\n🚀 Deploying ${commands.length} commands…\n`);
    if (process.env.GUILD_ID) {
      console.log(`Guild ID found: ${process.env.GUILD_ID}`);
      await rest.put(Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID), { body: commands });
      console.log(`\n✅ SUCCESS! ${commands.length} commands registered to your test server (instant).\n`);
    } else {
      await rest.put(Routes.applicationCommands(process.env.CLIENT_ID), { body: commands });
      console.log(`\n✅ SUCCESS! ${commands.length} global commands registered (up to 1 hour to appear).\n`);
    }
  } catch (e) { 
    console.error('❌ Deploy failed:', e.message); 
    console.error('Details:', e);
    process.exit(1);
  }
})();
