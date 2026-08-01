const { SlashCommandBuilder, EmbedBuilder, ButtonBuilder, ActionRowBuilder, ButtonStyle, MessageFlags } = require('discord.js');
const OrderCounter = require('../schemas/orderCounter');
const OrderStatus = require('../schemas/orderlog');

const CHANNEL_ID = 'CHANNEL_ID';

module.exports = {
    data: new SlashCommandBuilder()
        .setName('order-log')
        .setDescription('Log an order.')
        .addUserOption(o => o.setName('customer').setDescription('Customer').setRequired(true))
        .addStringOption(o =>
            o.setName('product')
                .setDescription('Product')
                .setRequired(true)
                .addChoices(
                    { name: 'Livery', value: 'Livery' },
                    { name: 'Logo', value: 'Logo' },
                    { name: 'Banner', value: 'Banner' },
                    { name: 'Clothing', value: 'Clothing' },
                    { name: 'ELS', value: 'ELS' },
                    { name: 'Bot', value: 'Bot' },
                    { name: 'Photography', value: 'Photography' }
                )
        )
        .addIntegerOption(o => o.setName('quantity').setDescription('Quantity').setRequired(true))
        .addIntegerOption(o => o.setName('price').setDescription('Price (valid integer)').setRequired(true)),

    run: async ({ interaction, client }) => {
        if (!interaction.member.roles.cache.has('CREATIVE_TEAM_ROLE_ID')) {
            await interaction.deferReply({ flags: 64 });
            return interaction.editReply({ content: 'You do not have permission to use this command.' });
        }

        const designer = interaction.user;
        const customer = interaction.options.getUser('customer');
        const product = interaction.options.getString('product');
        const quantity = interaction.options.getInteger('quantity');
        const price = interaction.options.getInteger('price');

        const roles = interaction.member.roles.cache;
        let cut = 0;
        if (roles.has('TRIAL_DESIGNER_ID_ROLE')) cut = 15;
        else if (roles.has('DESIGNER_ID_ROLE')) cut = 10;
        else if (roles.has('SENIOR_DESIGNER_ID_ROLE')) cut = 5;

        const numericPrice = Number(price) || 0;
        const after30Percent = numericPrice * 0.7;
        const designerEarning = Math.round(after30Percent * (1 - cut / 100));

        let counter = await OrderCounter.findById('orderId');
        if (!counter) counter = await OrderCounter.create({ _id: 'orderId', value: 1 });
        const orderId = counter.value;
        counter.value += 1;
        await counter.save();

        await OrderStatus.create({ order_id: orderId, paid: 'Not Paid' });

        const time = new Date().toLocaleTimeString('en-US', { hour12: true, timeZone: 'GMT' });

        const big = new EmbedBuilder()
        .setImage(banner)
        .setColor(0xf6ffa2);

        const embed = new EmbedBuilder()
            .setColor(0xf6ffa2)
            .setTitle('New Order Log')
            .setDescription(`A new **Order Log** has been submitted by **@${interaction.user.tag}**.`)
            .setImage(footerImg)
            .addFields(
                { name: 'Designer', value: `${designer}`, inline: true },
                { name: 'Customer', value: `${customer}`, inline: true },
                { name: 'Product', value: `${product}`, inline: true },
                { name: 'Quantity', value: `${quantity}`, inline: true },
                { name: 'Price with Tax', value: `R$${numericPrice}`, inline: true },
                { name: 'Designer Earning', value: `R$${designerEarning}`, inline: true }
            )
            .setFooter({ text: `Order ID: #${orderId} • ${time}` });

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId(`paid_${orderId}`)
                .setLabel('Mark As Paid')
                .setStyle(ButtonStyle.Secondary),
            new ButtonBuilder()
                .setCustomId(`void_${orderId}`)
                .setLabel('Void')
                .setStyle(ButtonStyle.Danger)
        );

        const channel = await client.channels.fetch(CHANNEL_ID);
        await interaction.deferReply({ flags: 64 });
        await channel.send({ embeds: [big, embed], components: [row] });
        await interaction.editReply({ content: 'Order logged.' });
    }
};
