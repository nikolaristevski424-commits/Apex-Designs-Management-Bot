const { SlashCommandBuilder } = require('discord.js');
const { getSlice, setSlice } = require('../../utils/storage');
const { getConfig } = require('../../utils/guildConfig');
const { isStaff } = require('../../utils/permissions');
const { errorEmbed, brandedEmbed } = require('../../utils/embeds');
module.exports = { category: 'tickets', data: new SlashCommandBuilder().setName('invoice').setDescription('Send a payment invoice in this ticket (staff only)').addStringOption(o=>o.setName('amount').setDescription('Amount due, e.g. $45').setRequired(true)).addStringOption(o=>o.setName('notes').setDescription('Extra notes').setRequired(false)),
  async execute(i) {
    if (!isStaff(i.member)) return i.reply({ embeds: [errorEmbed('Staff only.')], ephemeral: true });
    const orders = getSlice('orders', i.guild.id, {}); const o = orders[i.channel.id];
    if (!o) return i.reply({ embeds: [errorEmbed('Not an order ticket.')], ephemeral: true });
    const amount = i.options.getString('amount'); const notes = i.options.getString('notes');
    const cfg = getConfig(i.guild.id); o.invoiceAmount = amount; setSlice('orders', i.guild.id, orders);
    const { embed, files } = brandedEmbed({ bannerKey: 'ticket', title: `Invoice — Order #${String(o.ticketNumber).padStart(4,'0')}`, description: `Hey <@${o.customerId}>, here's your invoice!`, fields: [{ name: 'Service', value: o.service, inline: true }, { name: 'Amount Due', value: amount, inline: true }, { name: 'Payment Info', value: cfg.paymentInfo||'Ask staff for payment details.' }, ...(notes?[{name:'Notes',value:notes}]:[]) ] });
    return i.reply({ embeds: [embed], files });
  }
};
