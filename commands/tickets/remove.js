const { SlashCommandBuilder } = require('discord.js');
const { getSlice } = require('../../utils/storage');
const { isStaff } = require('../../utils/permissions');
const { errorEmbed, successEmbed } = require('../../utils/embeds');
module.exports = { category: 'tickets', data: new SlashCommandBuilder().setName('remove').setDescription('Remove a user from this ticket (staff only)').addUserOption(o=>o.setName('user').setDescription('User to remove').setRequired(true)),
  async execute(i) {
    if (!isStaff(i.member)) return i.reply({ embeds: [errorEmbed('Staff only.')], ephemeral: true });
    const orders = getSlice('orders', i.guild.id, {}); const o = orders[i.channel.id];
    if (!o) return i.reply({ embeds: [errorEmbed('Not an order ticket.')], ephemeral: true });
    const user = i.options.getUser('user');
    if (user.id === o.customerId) return i.reply({ embeds: [errorEmbed('Cannot remove the customer from their own ticket.')], ephemeral: true });
    await i.channel.permissionOverwrites.delete(user.id).catch(() => {});
    return i.reply({ embeds: [successEmbed(`${user} removed.`)] });
  }
};
