const { SlashCommandBuilder } = require('discord.js');
const { getSlice, setSlice } = require('../../utils/storage');
const { DEFAULTS } = require('../../utils/prices');
const { isManager } = require('../../utils/permissions');
const { errorEmbed, successEmbed } = require('../../utils/embeds');
module.exports = { category: 'pricing', data: new SlashCommandBuilder().setName('removeprice').setDescription('Remove a service from the price list (managers only)').addStringOption(o=>o.setName('service').setDescription('Service name').setRequired(true)),
  async execute(i) {
    if (!isManager(i.member)) return i.reply({ embeds: [errorEmbed('Managers only.')], ephemeral: true });
    const svc = i.options.getString('service'); const prices = getSlice('prices', i.guild.id, DEFAULTS);
    if (!(svc in prices)) return i.reply({ embeds: [errorEmbed(`No service named **${svc}** found.`)], ephemeral: true });
    delete prices[svc]; setSlice('prices', i.guild.id, prices);
    return i.reply({ embeds: [successEmbed(`**${svc}** removed from price list.`)] });
  }
};
