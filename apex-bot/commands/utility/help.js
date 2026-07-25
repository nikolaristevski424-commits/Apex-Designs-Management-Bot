const { SlashCommandBuilder } = require('discord.js');
const { brandedEmbed } = require('../../utils/embeds');
const CATS = { tickets:'🎫 Orders & Tickets', pricing:'💰 Pricing', portfolio:'🖼️ Portfolio & Vouches', staff:'🛠️ Staff', roblox:'🎮 Roblox', payments:'💸 Payments', utility:'⚙️ Utility' };
module.exports = { category: 'utility', data: new SlashCommandBuilder().setName('help').setDescription('List all Apex Designs bot commands'),
  async execute(i) {
    const grouped = {};
    i.client.commands.forEach(cmd => { const c=cmd.category||'utility'; if(!grouped[c])grouped[c]=[]; grouped[c].push(`\`/${cmd.data.name}\` — ${cmd.data.description}`); });
    const fields = Object.entries(grouped).map(([cat,lines])=>({ name: CATS[cat]||cat, value: lines.join('\n').slice(0,1000) }));
    const { embed, files } = brandedEmbed({ bannerKey: 'welcome', title: 'Apex Designs — Command List', description: 'All commands organized by category.', fields });
    return i.reply({ embeds: [embed], files, ephemeral: true });
  }
};
