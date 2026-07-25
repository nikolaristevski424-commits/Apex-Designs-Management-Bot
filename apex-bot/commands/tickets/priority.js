const { SlashCommandBuilder } = require('discord.js');
const { getSlice, setSlice } = require('../../utils/storage');
const { isStaff } = require('../../utils/permissions');
const { errorEmbed, successEmbed } = require('../../utils/embeds');
const LABELS = { low:'🟢 Low', normal:'🔵 Normal', high:'🟠 High', urgent:'🔴 Urgent' };
module.exports = { category: 'tickets', data: new SlashCommandBuilder().setName('priority').setDescription('Set order priority (staff only)').addStringOption(o=>o.setName('level').setDescription('Priority level').setRequired(true).addChoices({name:'Low',value:'low'},{name:'Normal',value:'normal'},{name:'High',value:'high'},{name:'Urgent',value:'urgent'})),
  async execute(i) {
    if (!isStaff(i.member)) return i.reply({ embeds: [errorEmbed('Staff only.')], ephemeral: true });
    const orders = getSlice('orders', i.guild.id, {}); const o = orders[i.channel.id];
    if (!o) return i.reply({ embeds: [errorEmbed('Not an order ticket.')], ephemeral: true });
    const lvl = i.options.getString('level'); o.priority = lvl; setSlice('orders', i.guild.id, orders);
    return i.reply({ embeds: [successEmbed(`Priority set to ${LABELS[lvl]}.`)] });
  }
};
