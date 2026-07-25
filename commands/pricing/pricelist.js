const { SlashCommandBuilder } = require('discord.js');
const { getPrices } = require('../../utils/prices');
const { brandedEmbed } = require('../../utils/embeds');
module.exports = { category: 'pricing', data: new SlashCommandBuilder().setName('pricelist').setDescription('View the Apex Designs price list'),
  async execute(i) {
    const prices = getPrices(i.guild.id);
    const lines = Object.entries(prices).map(([s,p]) => `**${s}** — $${p}`);
    const { embed, files } = brandedEmbed({ bannerKey: 'pricelist', title: 'Apex Designs — Price List', description: lines.join('\n'), fields: [{ name: 'Ready to order?', value: 'Run `/order` to start, or `/quote` to build an estimate.' }] });
    return i.reply({ embeds: [embed], files });
  }
};
