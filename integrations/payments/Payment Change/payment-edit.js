require('dotenv').config();
const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const noblox = require('noblox.js');
const axios = require('axios');

async function getCsrfToken() {
    try {
        await axios.post(
            'https://auth.roblox.com/v2/login',
            {},
            { headers: { Cookie: `.ROBLOSECURITY=${process.env.ROBLOX_COOKIE}` } }
        );
    } catch (error) {
        if (error.response?.headers['x-csrf-token']) {
            return error.response.headers['x-csrf-token'];
        }
        console.error('Failed to retrieve CSRF token:', error.message);
        return null;
    }
}

async function getCollectibleIdFromAsset(assetId) {
    try {
        const { data } = await axios.get(
            `https://itemconfiguration.roblox.com/v1/collectibles/0/${assetId}`,
            {
                headers: {
                    Cookie: `.ROBLOSECURITY=${process.env.COOKIE}`,
                }
            }
        );

        if (!data.collectibleItemId) return null;
        return data.collectibleItemId;

    } catch (error) {
        return null;
    }
}

async function updateCollectible(price, assetId) {
    const collectibleId = await getCollectibleIdFromAsset(assetId);
    if (!collectibleId) return { success: false, reason: 'not_collectible' };

    const csrfToken = await getCsrfToken();
    if (!csrfToken) return { success: false, reason: 'csrf_failed' };

    try {
        const response = await axios.patch(
            `https://itemconfiguration.roblox.com/v1/collectibles/${collectibleId}`,
            {
                saleLocationConfiguration: { saleLocationType: 1, places: [] },
                saleStatus: 0,
                quantityLimitPerUser: 0,
                resaleRestriction: 2,
                priceInRobux: price,
                priceOffset: 0,
                isFree: false,
            },
            {
                headers: {
                    Cookie: `.ROBLOSECURITY=${process.env.COOKIE}`,
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': csrfToken,
                }
            }
        );

        return { success: response.status === 200 };

    } catch (error) {
        console.error('Update error:', error.response?.data || error.message);
        return { success: false, reason: 'patch_failed' };
    }
}

module.exports = {
    data: new SlashCommandBuilder()
        .setName('payment')
        .setDescription('Manage payment options')
        .addSubcommand(sub =>
            sub
                .setName('change')
                .setDescription('Change the price of a payment option')
                .addStringOption(opt =>
                    opt.setName('payment')
                        .setDescription('Select a payment option')
                        .setRequired(true)
                        .addChoices(
                            { name: 'Payment 1', value: 'ASSET_ID' },
                            { name: 'Payment 2', value: 'ASSET_ID' },
                            { name: 'Payment 3', value: 'ASSET_ID' },
                            { name: 'Payment 4', value: 'ASSET_ID' },
                            { name: 'Payment 5', value: 'ASSET_ID' },
                            { name: 'Payment 6', value: 'ASSET_ID' },
                            { name: 'Payment 7', value: 'ASSET_ID' },
                            { name: 'Payment 8', value: 'ASSET_ID' }, 
                            { name: 'Payment 9', value: 'ASSET_ID' },
                            { name: 'Payment 10', value: 'ASSET_ID' }
                        )
                )
                .addIntegerOption(opt =>
                    opt.setName('price')
                        .setDescription('New price in Robux')
                        .setRequired(true)
                )
        ),

    run: async ({ interaction }) => {
        try {
            const allowedRoleId = 'ALLOWED_ROLE_ID_HERE'; // Replace with your allowed role ID

            if (!interaction.member.roles.cache.has(allowedRoleId)) {
                return interaction.reply({
                    content: 'You do not have permission to use this command.',
                    ephemeral: true
                });
            }

            const assetId = interaction.options.getString('payment');
            const price = interaction.options.getInteger('price');

            await interaction.deferReply();

            const result = await updateCollectible(price, assetId);

            if (!result.success) {
                if (result.reason === 'not_collectible') {
                    return interaction.editReply({
                        content: 'This asset is not a collectible. Gamepasses cannot be updated with this endpoint.'
                    });
                }

                return interaction.editReply({
                    content: 'Failed to update price. Check console for details.'
                });
            }

            const productInfo = await noblox.getProductInfo(assetId);

            const button = new ButtonBuilder()
                .setLabel('Payment')
                .setStyle(ButtonStyle.Link)
                .setURL(`https://www.roblox.com/catalog/${assetId}`);

            await interaction.editReply({
                content: `You have successfully updated price for **[${productInfo.Name}](https://www.roblox.com/catalog/${assetId})** to **R$${price}**.`,
                components: [new ActionRowBuilder().addComponents(button)]
            });

        } catch (err) {
            console.error('Command error:', err);

            if (interaction.deferred || interaction.replied) {
                await interaction.editReply({
                    content: 'An unexpected error occurred.',
                    components: []
                });
            }
        }
    }
};
