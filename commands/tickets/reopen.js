const { SlashCommandBuilder } = require('discord.js');
const { getSlice, setSlice } = require('../../utils/storage');
const { isStaff } = require('../../utils/permissions');
const { errorEmbed, brandedEmbed } = require('../../utils/embeds');
module.exports = { category: 'tickets', data: new SlashCommandBuilder().setName('reopen').setDescription('Reopen a closed order ticket (staff only)'),
  async execute(i) {
    if (!isStaff(i.member)) return i.reply({ embeds: [errorEmbed('Staff only.')], ephemeral: true });
    const orders = getSlice('orders', i.guild.id, {}); const o = orders[i.channel.id];
    if (!o) return i.reply({ embeds: [errorEmbed('Not an order ticket.')], ephemeral: true });
    if (o.status !== 'closed') return i.reply({ embeds: [errorEmbed('This ticket is not closed.')], ephemeral: true });
    o.status = o.claimedBy ? 'claimed' : 'open'; delete o.closedAt; delete o.closedReason; setSlice('orders', i.guild.id, orders);
    await i.channel.permissionOverwrites.edit(o.customerId, { SendMessages: true }).catch(() => {});
    if (i.channel.name.startsWith('closed-')) await i.channel.setName(i.channel.name.replace('closed-','')).catch(() => {});
    const { embed, files } = brandedEmbed({ bannerKey: 'ticket', title: 'Order Reopened', description: `Reopened by ${i.user}. <@${o.customerId}>, you can send messages again.` });
    return i.reply({ embeds: [embed], files });
  }
};
