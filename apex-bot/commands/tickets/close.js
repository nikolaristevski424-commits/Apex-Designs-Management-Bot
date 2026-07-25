const { SlashCommandBuilder, AttachmentBuilder, ButtonBuilder, ButtonStyle, ActionRowBuilder } = require('discord.js');
const { getSlice, setSlice } = require('../../utils/storage');
const { getConfig } = require('../../utils/guildConfig');
const { isStaff } = require('../../utils/permissions');
const { errorEmbed, brandedEmbed } = require('../../utils/embeds');
async function buildTranscript(channel) {
  let msgs = []; let last;
  for (let i = 0; i < 10; i++) { const b = await channel.messages.fetch({ limit: 100, before: last }); if (!b.size) break; msgs = msgs.concat([...b.values()]); last = b.last().id; if (b.size < 100) break; }
  msgs.reverse(); return msgs.map(m => `[${m.createdAt.toISOString().slice(0,19)}] ${m.author.tag}: ${m.content||'[embed/file]'}`).join('\n') || 'No messages.';
}
async function closeOrder(interaction, channel, order, reason) {
  const cfg = getConfig(interaction.guild.id);
  const txt = await buildTranscript(channel);
  const att = new AttachmentBuilder(Buffer.from(txt,'utf8'), { name: `transcript-order-${order.ticketNumber}.txt` });
  const orders = getSlice('orders', interaction.guild.id, {}); orders[channel.id].status = 'closed'; orders[channel.id].closedAt = new Date().toISOString(); orders[channel.id].closedReason = reason||'None'; setSlice('orders', interaction.guild.id, orders);
  if (order.claimedBy) { const sd = getSlice('staff', interaction.guild.id, { stats: {} }); if (!sd.stats[order.claimedBy]) sd.stats[order.claimedBy] = { claimed: 0, completed: 0 }; sd.stats[order.claimedBy].completed++; setSlice('staff', interaction.guild.id, sd); }
  if (cfg.logChannelId) { const lc = interaction.guild.channels.cache.get(cfg.logChannelId); if (lc) lc.send({ embeds: [brandedEmbed({ title: `🔒 Order #${order.ticketNumber} Closed`, description: `Closed by ${interaction.user.tag}\nReason: ${reason||'None'}`, fields: [{ name: 'Customer', value: `<@${order.customerId}>`, inline: true }, { name: 'Service', value: order.service, inline: true }, { name: 'Claimed by', value: order.claimedBy ? `<@${order.claimedBy}>` : 'Unclaimed', inline: true }] }).embed], files: [att] }).catch(() => {}); }
  await channel.permissionOverwrites.edit(order.customerId, { SendMessages: false }).catch(() => {});
  await channel.setName(`closed-${channel.name}`.slice(0,95)).catch(() => {});
  const delBtn = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId(`ticket_delete_${channel.id}`).setLabel('Delete Channel').setStyle(ButtonStyle.Danger).setEmoji('🗑️'));
  await channel.send({ embeds: [brandedEmbed({ title: 'Order Closed', description: `Closed by ${interaction.user}.\nReason: ${reason||'None'}\n\nStaff can delete this channel below.` }).embed], components: [delBtn] });
}
module.exports = { category: 'tickets', closeOrder, buildTranscript, data: new SlashCommandBuilder().setName('close').setDescription('Close this order ticket (staff only)').addStringOption(o => o.setName('reason').setDescription('Reason for closing').setRequired(false)),
  async execute(i) {
    if (!isStaff(i.member)) return i.reply({ embeds: [errorEmbed('Staff only.')], ephemeral: true });
    const orders = getSlice('orders', i.guild.id, {}); const o = orders[i.channel.id];
    if (!o) return i.reply({ embeds: [errorEmbed('Not an order ticket.')], ephemeral: true });
    if (o.status === 'closed') return i.reply({ embeds: [errorEmbed('Already closed.')], ephemeral: true });
    await i.reply({ embeds: [brandedEmbed({ description: '🔒 Closing and generating transcript…' }).embed] });
    return closeOrder(i, i.channel, o, i.options.getString('reason'));
  }
};
