const { SlashCommandBuilder, AttachmentBuilder } = require('discord.js');
const { getSlice } = require('../../utils/storage');
const { isStaff } = require('../../utils/permissions');
const { errorEmbed, successEmbed } = require('../../utils/embeds');
const { buildTranscript } = require('./close');
module.exports = { category: 'tickets', data: new SlashCommandBuilder().setName('transcript').setDescription('Generate a transcript without closing the ticket (staff only)'),
  async execute(i) {
    if (!isStaff(i.member)) return i.reply({ embeds: [errorEmbed('Staff only.')], ephemeral: true });
    const orders = getSlice('orders', i.guild.id, {}); const o = orders[i.channel.id];
    if (!o) return i.reply({ embeds: [errorEmbed('Not an order ticket.')], ephemeral: true });
    await i.deferReply({ ephemeral: true });
    const txt = await buildTranscript(i.channel);
    return i.editReply({ embeds: [successEmbed('Transcript generated.')], files: [new AttachmentBuilder(Buffer.from(txt,'utf8'),{ name: `transcript-${o.ticketNumber}.txt` })] });
  }
};
