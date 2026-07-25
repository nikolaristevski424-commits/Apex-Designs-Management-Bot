const { SlashCommandBuilder } = require('discord.js');
const { getSlice, setSlice } = require('../../utils/storage');
const { isStaff } = require('../../utils/permissions');
const { errorEmbed, successEmbed } = require('../../utils/embeds');
async function claimOrder(gId, chId, staffId) {
  const orders = getSlice('orders', gId, {}); const o = orders[chId]; if (!o) return null;
  o.status = 'claimed'; o.claimedBy = staffId; setSlice('orders', gId, orders);
  const sd = getSlice('staff', gId, { staffIds: [], stats: {} }); if (!sd.stats[staffId]) sd.stats[staffId] = { claimed: 0, completed: 0 }; sd.stats[staffId].claimed++; setSlice('staff', gId, sd); return o;
}
module.exports = { category: 'tickets', claimOrder, data: new SlashCommandBuilder().setName('claim').setDescription('Claim the order in this ticket (staff only)'),
  async execute(i) {
    if (!isStaff(i.member)) return i.reply({ embeds: [errorEmbed('Staff only.')], ephemeral: true });
    const orders = getSlice('orders', i.guild.id, {}); const o = orders[i.channel.id];
    if (!o) return i.reply({ embeds: [errorEmbed('Not an order ticket.')], ephemeral: true });
    if (o.claimedBy) return i.reply({ embeds: [errorEmbed(`Already claimed by <@${o.claimedBy}>.`)], ephemeral: true });
    await claimOrder(i.guild.id, i.channel.id, i.user.id);
    await i.channel.setTopic(`Order #${o.ticketNumber} | Claimed by: ${i.user.tag}`).catch(() => {});
    return i.reply({ embeds: [successEmbed(`Order claimed by ${i.user}!`)] });
  }
};
