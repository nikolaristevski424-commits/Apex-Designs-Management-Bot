const { SlashCommandBuilder, StringSelectMenuBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { getPrices, ADDONS } = require('../../utils/prices');
const { brandedEmbed } = require('../../utils/embeds');
const qs = require('../../utils/quoteSessions');
module.exports = { category: 'pricing', data: new SlashCommandBuilder().setName('quote').setDescription('Build a price estimate for your order'),
  async execute(i) {
    const prices = getPrices(i.guild.id);
    const svcMenu = new StringSelectMenuBuilder().setCustomId('quote_service').setPlaceholder('1️⃣ Choose a service…').addOptions(Object.entries(prices).slice(0,25).map(([s,p])=>({label:s,description:`$${p}`,value:s})));
    const addMenu = new StringSelectMenuBuilder().setCustomId('quote_addons').setPlaceholder('2️⃣ Add extras (optional)…').setMinValues(0).setMaxValues(Object.keys(ADDONS).length).addOptions(Object.entries(ADDONS).map(([k,a])=>({label:a.label,description:a.type==='percent'?`+${Math.round(a.value*100)}%`:`+$${a.value}`,value:k})));
    const calcBtn = new ButtonBuilder().setCustomId('quote_calculate').setLabel('Get My Quote').setStyle(ButtonStyle.Success).setEmoji('🧮');
    const { embed, files } = brandedEmbed({ bannerKey: 'pricelist', title: 'Quote Builder', description: 'Select a service and any extras, then hit **Get My Quote**.' });
    const reply = await i.reply({ embeds: [embed], files, components: [new ActionRowBuilder().addComponents(svcMenu), new ActionRowBuilder().addComponents(addMenu), new ActionRowBuilder().addComponents(calcBtn)], ephemeral: true, fetchReply: true });
    qs.set(reply.id, { service: null, addons: [] });
  }
};
