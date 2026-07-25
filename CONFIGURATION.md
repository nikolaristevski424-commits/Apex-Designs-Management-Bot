# Apex Designs Bot v3.0 - Configuration Guide

## Overview
The bot is now fully configurable through JSON files with **zero hardcoding**. All IDs, roles, channels, and settings are managed centrally.

---

## Configuration Files

### 1. `config/settings.json`
**Global bot settings** - Branding, currency, database paths

```json
{
  "bot": { "name", "prefix", "version" },
  "branding": { "color", "colorHex", "footerText", "watermarkImage" },
  "economy": { "currencyName", "currencyEmoji", "startingBalance" },
  "logging": { "enabled", "logLevels", "databasePath" }
}
```

### 2. `config/channels.json`
**All channel IDs** - Categories, logs, transcripts, applications

Replace empty strings with actual Discord channel/category IDs.

```json
{
  "categories": {
    "support": "CHANNEL_ID",
    "orders": "CHANNEL_ID",
    "partnership": "CHANNEL_ID",
    "archive": "CHANNEL_ID",
    "closed": "CHANNEL_ID"
  },
  "channels": {
    "ticketLogs": "CHANNEL_ID",
    "transcripts": "CHANNEL_ID",
    "paymentRequests": "CHANNEL_ID",
    "paymentLogs": "CHANNEL_ID",
    "orderLogs": "CHANNEL_ID",
    "staffLogs": "CHANNEL_ID",
    "welcomeChannel": "CHANNEL_ID",
    "rulesChannel": "CHANNEL_ID"
  }
}
```

### 3. `config/roles.json`
**All role IDs and permissions** - Departments, staff roles, permissions

```json
{
  "roles": {
    "executive": "ROLE_ID",
    "management": "ROLE_ID",
    "leadDesigner": "ROLE_ID",
    "designer": "ROLE_ID",
    "botDeveloper": "ROLE_ID",
    ...
  },
  "permissions": {
    "executive": ["*"],
    "management": ["ticket.manage", "economy.adjust", ...],
    ...
  }
}
```

### 4. `config/ticketTypes.json`
**Order and support ticket types** - Departments, emojis, descriptions

```json
{
  "orderTypes": {
    "discord_bot": {
      "name": "Discord Bot Development",
      "emoji": "🤖",
      "department": "botDeveloper",
      "description": "Custom Discord bot development"
    },
    ...
  },
  "supportTypes": {
    "general": { ... },
    "report": { ... },
    "appeal": { ... },
    "partnership": { ... }
  }
}
```

---

## How to Configure

### Step 1: Get Discord IDs
1. Enable "Developer Mode" in Discord settings
2. Right-click any channel/role and select "Copy ID"

### Step 2: Update Configuration Files
Edit each file in `config/` and replace empty strings with actual IDs:

```bash
# Example:
# From: "support": ""
# To:   "support": "1234567890123456789"
```

### Step 3: Deploy Commands
```bash
npm run deploy
```

### Step 4: Start Bot
```bash
npm start
```

---

## Commands

### Economy
- `/balance [user]` — Check credits
- `/adjust-balance <user> <amount> <action> <reason>` — Add/remove/set credits (exec only)
- `/pay-request <customer> <amount> <reason>` — Create payment request

### Tickets
- `/order` — Create order ticket
- `/support` — Create support ticket
- `/ticket-info` — View ticket details

### Utility
- `/jsonembed <json>` — Send embed from Discohook JSON
- `/help` — Show all commands

---

## Adding Custom Commands

1. Create file in `commands/<category>/commandname.js`:

```javascript
const { SlashCommandBuilder } = require('discord.js');
const config = require('../../utils/configManager');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('mycommand')
    .setDescription('My custom command'),

  async execute(interaction) {
    // Access config: config.get('channels.channels.ticketLogs')
    // Access database: interaction.client.database
    return interaction.reply('Hello!');
  }
};
```

2. Run `npm run deploy`

---

## Adding Modular Embeds

1. Create file in `embeds/embedname.js`:

```javascript
module.exports = {
  name: 'myembed',
  channel: 'welcomeChannel', // Key from channels.json
  embed: {
    title: 'My Embed',
    description: 'Description here',
    color: 14295082,
    fields: [ ... ]
  }
};
```

2. Post embed with command or event:
```javascript
client.embedLoader.postEmbed('myembed');
```

---

## Database

SQLite databases auto-create in `data/`:
- `economy.db` — User balances & transactions
- `logs.db` — All bot actions
- `tickets.db` — Ticket data

Access via:
```javascript
const balance = client.database.getBalance(userId);
client.database.log('info', 'Message', 'ACTION', staffId, userId);
```

---

## Permission System

Permissions are checked via config. Example:

```javascript
const permManager = require('./utils/permissionManager');

if (!permManager.canClaimTickets(member)) {
  // User doesn't have permission
}
```

---

## Features

✅ Centralized configuration  
✅ SQLite database for economy  
✅ Modular commands & embeds  
✅ Role-based permissions  
✅ Complete logging system  
✅ No hardcoded IDs anywhere  
✅ Production-ready error handling  

---

## Support
For issues or questions, check logs in `data/logs.db` and console output.
