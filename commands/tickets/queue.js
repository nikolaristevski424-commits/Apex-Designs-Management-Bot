const { SlashCommandBuilder } = require('discord.js');
const { getSlice } = require('../../utils/storage');
const { brandedEmbed } = require('../../utils/embeds');
const EMOJI = { low:'🟢', normal:'🔵', high:'🟠', urgent:'🔴' };
module.exports = { category: 'tickets', data: new SlashCommandBuilder().setName('queue').setDescription('View the current order queue'),
  async execute(i) {
    const orders = getSlice('orders', i.guild.id, {});
    const open = Object.entries(orders).filter(([,o]) => o.status !== 'closed').sort((a,b) => new Date(a[1].createdAt)-new Date(b[1].createdAt));
    if (!open.length) return i.reply({ embeds: [brandedEmbed({ title: 'Order Queue', description: 'No open orders right now. 🎉' }).embed], ephemeral: true });
    const lines = open.map(([chId,o],idx) => `${idx+1}. ${EMOJI[o.priority]||EMOJI.normal} <#${chId}> — **${o.service}** — ${o.claimedBy ? `<@${o.claimedBy}>` : '**unclaimed**'}`);
    const { embed, files } = brandedEmbed({ bannerKey: 'ticket', title: `Order Queue (${open.length} open)`, description: lines.join('\n').slice(0,4000) });
    return i.reply({ embeds: [embed], files, ephemeral: true });
  }
};
