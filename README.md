# 🎨 Apex Designs Bot

**All-in-one Discord bot for order management, payments, portfolio, vouches, staff tools, and Roblox integration.**

An advanced Discord bot for **Apex Designs** — a professional design services organization. Manage orders, track staff performance, process Roblox gamepass payments, showcase portfolio, and maintain customer reviews — all from Discord.

---

## ✨ Features

- **📦 Order Management** — Tickets, claims, invoices, and order tracking
- **💰 Payment Processing** — Roblox gamepass integration with automatic tax calculation
- **👤 Portfolio Showcase** — Display designs with vouches and reviews
- **⭐ Vouch System** — Customer reviews and designer ratings
- **👥 Staff Management** — Staff applications, leaderboards, and performance stats
- **💵 Dynamic Pricing** — Customizable quotes with addons and rush orders
- **📊 Dashboard Panel** — Beautiful Components V2 UI panels for all features
- **🔐 Permission System** — Role-based access control

---

## 🚀 Quick Start

### Prerequisites
- Node.js v16+ 
- Discord Bot Token
- Discord Server (Guild)

### Installation

```bash
# Clone the repo
git clone https://github.com/yourusername/apex-bot.git
cd apex-bot

# Install dependencies
npm install

# Create .env file
cp .env.example .env
```

### Environment Variables

Create a `.env` file in the root directory:

```env
DISCORD_TOKEN=your_bot_token_here
CLIENT_ID=your_bot_client_id
GUILD_ID=your_server_id  # Optional: for instant command deploy
```

### Deploy Commands

Register slash commands with Discord:

```bash
npm run deploy
```

### Start the Bot

```bash
npm start
```

---

## 📋 Commands

### Tickets
- `/order` — Create an order ticket
- `/claim` — Claim an order (staff)
- `/close` — Close a completed order
- `/reopen` — Reopen a closed ticket
- `/invoice` — Send payment invoice
- `/priority` — Set ticket priority
- `/queue` — View all open orders
- `/transcript` — Get ticket transcript

### Portfolio
- `/addportfolio` — Add design to portfolio
- `/portfolio` — View portfolio
- `/removeportfolio` — Remove from portfolio
- `/vouch` — Leave a review
- `/vouches` — View designer reviews

### Pricing
- `/setprice` — Set service price
- `/pricelist` — View all prices
- `/removeprice` — Remove a price
- `/quote` — Get custom quote

### Payments
- `/payment-request` — Send Roblox gamepass request
- `/orderlog` — Log completed order
- `/tax` — Calculate Roblox tax

### Staff
- `/addstaff` — Add staff member
- `/removestaff` — Remove staff member
- `/staffstats` — View staff performance
- `/dashboard` — View admin dashboard
- `/leaderboard` — Top staff by orders

### Roblox
- `/verify` — Link Discord to Roblox account
- `/whois` — Look up Roblox player info
- `/tax` — Calculate gamepass tax

### Utility
- `/panel` — Send interactive panels
- `/setup` — Configure bot for server
- `/help` — Bot help and commands
- `/about` — Bot information
- `/ping` — Bot latency
- `/faq` — Frequently asked questions
- `/setguidelines` — Set server guidelines

---

## ⚙️ Configuration

Run `/setup` to configure:
- Ticket category
- Log channel
- Vouch channel
- Portfolio channel
- Staff applications channel
- Staff role
- Customer role
- Payment instructions
- Terms of Service URL
- Designer payout percentage

---

## 🎯 Use Cases

**For Designers:**
- Track all incoming orders
- Manage client communications
- Process Roblox payments
- View performance stats

**For Customers:**
- Request designs easily
- Track order status
- Leave reviews
- View portfolio

**For Admins:**
- Configure pricing
- Manage staff
- Review analytics
- Set guidelines

---

## 📁 Project Structure

```
apex-bot/
├── commands/
│   ├── payments/      # Payment & order logging
│   ├── portfolio/     # Portfolio & vouches
│   ├── pricing/       # Pricing & quotes
│   ├── roblox/        # Roblox verification & tax
│   ├── staff/         # Staff management
│   ├── tickets/       # Order & ticket system
│   └── utility/       # Setup, panels, help
├── events/
│   ├── interactionCreate.js  # Button/modal/command handler
│   └── ready.js               # Bot ready event
├── utils/
│   ├── storage.js      # JSON data persistence
│   ├── guildConfig.js  # Server configuration
│   ├── permissions.js  # Role checks
│   ├── prices.js       # Pricing logic
│   ├── embeds.js       # Branded embeds
│   └── quoteSessions.js # Quote tracking
├── data/              # JSON data files (auto-generated)
├── banners/           # Custom banner images
├── index.js           # Bot entry point
└── deploy-commands.js # Command registration
```

---

## 🔧 Tech Stack

- **discord.js** v14 — Discord API wrapper
- **Node.js** — JavaScript runtime
- **dotenv** — Environment variable management
- **JSON** — Data persistence

---

## 🚢 Deployment

### Wispbyte (Recommended)

1. Push to GitHub:
```bash
git add .
git commit -m "Initial commit"
git push origin main
```

2. Connect to Wispbyte:
   - Link your GitHub repo
   - Set environment variables
   - Start the server

3. Wispbyte auto-deploys on git push with `AUTO_UPDATE=1`

### Self-Hosted

```bash
# Install globally or use process manager
npm install -g pm2

# Start bot
pm2 start index.js --name "apex-bot"
pm2 save
```

---

## 📝 License

ISC License — See LICENSE file

---

## 👨‍💻 Author

**Apex Designs** — Professional Design Services

---

## 🤝 Contributing

Pull requests are welcome! For major changes, open an issue first.

---

## 📞 Support

For issues or questions, open a GitHub issue or contact the development team.

---

**Made with ❤️ for Apex Designs**
