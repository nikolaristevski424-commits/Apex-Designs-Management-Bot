const { SlashCommandBuilder } = require('discord.js');
const { getSlice, setSlice } = require('../../utils/storage');
const { DEFAULTS } = require('../../utils/prices');
const { isManager } = require('../../utils/permissions');
const { errorEmbed, successEmbed } = require('../../utils/embeds');
module.exports = { category: 'pricing', data: new SlashCommandBuilder().setName('setprice').setDescription('Add or update a service price (managers only)').addStringOption(o=>o.setName('service').setDescription('Service name').setRequired(true)).addNumberOption(o=>o.setName('price').setDescription('Price in USD').setRequired(true).setMinValue(0)),
  async execute(i) {
    if (!isManager(i.member)) return i.reply({ embeds: [errorEmbed('Managers only.')], ephemeral: true });
    const prices = getSlice('prices', i.guild.id, DEFAULTS); prices[i.options.getString('service')] = i.options.getNumber('price'); setSlice('prices', i.guild.id, prices);
    return i.reply({ embeds: [successEmbed(`**${i.options.getString('service')}** set to $${i.options.getNumber('price')}.`)] });
  }
};
