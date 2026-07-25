// commands/roblox/tax.js
// Roblox takes a 30% marketplace fee on gamepass purchases.
// "After tax"  = what the designer RECEIVES  (70% of purchase price)
// "Before tax" = what the customer must PAY   (after_tax / 0.7)
const { SlashCommandBuilder } = require('discord.js');
const { brandedEmbed } = require('../../utils/embeds');

const ROBLOX_TAX = 0.30; // 30% Roblox marketplace fee

module.exports = {
  category: 'roblox',
  data: new SlashCommandBuilder()
    .setName('tax')
    .setDescription('Roblox tax calculator — figure out what to charge so you receive the right amount')
    .addSubcommand(sub => sub
      .setName('receive')
      .setDescription('How much must the customer pay so I receive X Robux?')
      .addIntegerOption(o => o.setName('amount').setDescription('Robux you want to RECEIVE (after Roblox takes 30%)').setRequired(true).setMinValue(1)))
    .addSubcommand(sub => sub
      .setName('charge')
      .setDescription('If customer pays X Robux, how much will I receive?')
      .addIntegerOption(o => o.setName('amount').setDescription('Robux the customer will PAY').setRequired(true).setMinValue(1))),

  async execute(i) {
    const sub = i.options.getSubcommand();
    const amount = i.options.getInteger('amount');

    let beforeTax, afterTax, taxAmount;

    if (sub === 'receive') {
      // Designer wants to receive `amount` → calculate what customer pays
      afterTax = amount;
      beforeTax = Math.ceil(amount / (1 - ROBLOX_TAX)); // round up so designer gets at least that
      taxAmount = beforeTax - afterTax;
    } else {
      // Customer pays `amount` → calculate what designer receives
      beforeTax = amount;
      afterTax = Math.floor(amount * (1 - ROBLOX_TAX));
      taxAmount = beforeTax - afterTax;
    }

    const { embed, files } = brandedEmbed({
      title: '🎮 Roblox Tax Calculator',
      description: [
        `**Input:** \`${beforeTax.toLocaleString()}\` Robux *(customer pays)*`,
        `**Tax (30%):** \`${taxAmount.toLocaleString()}\` Robux *(Roblox keeps)*`,
        `**Output:** \`${afterTax.toLocaleString()}\` Robux *(you receive)*`,
        ``,
        `-# Set your gamepass price to **${beforeTax.toLocaleString()} Robux** so you receive **${afterTax.toLocaleString()} Robux** after Roblox's 30% fee.`,
      ].join('\n'),
    });

    return i.reply({ embeds: [embed], files, ephemeral: true });
  },
};
