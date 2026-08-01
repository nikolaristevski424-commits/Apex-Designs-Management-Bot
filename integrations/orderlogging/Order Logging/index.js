// ADD THIS ABOVE YOUR LOGIN

const ALLOWED_ROLE = 'ALLOWED_ROLE_ID' // input

client.on('interactionCreate', async (interaction) => {
    if (!interaction.isButton()) return;

    if (interaction.customId.includes('_')) {

        const [action, idStr] = interaction.customId.split('_');
        const id = Number(idStr);


        if (action === 'void') {

          let member = interaction.member;
        if (!member) {
            member = await interaction.guild.members.fetch(interaction.user.id).catch(() => null);
        }
        if (!member) {
            return interaction.reply({ content: 'Cannot find member.', ephemeral: true });
        }

        if (!member.roles.cache.has(ALLOWED_ROLE)) {
            return interaction.reply({ content: 'You are not allowed to use this button.', ephemeral: true });
        }

    const msg = await interaction.message.fetch();

    const embeds = msg.embeds.map((e, i) => i === 1 ? EmbedBuilder.from(e) : e);

    const replaceButtons = (msg, newButtons) =>
        msg.components.map(root =>
            traverseAndReplace(root, node =>
                node?.data?.type === 1
                    ? new ActionRowBuilder().addComponents(newButtons)
                    : node
            )
        );

            await OrderStatus.deleteOne({ order_id: id });

            await msg.edit({
                embeds,
                components: replaceButtons(msg, [
                    new ButtonBuilder().setCustomId(`unvoid_${id}`).setLabel('Unvoid').setStyle(ButtonStyle.Secondary).setEmoji('<:void:1455663457125924937>')
                ])
            });

            return interaction.deferUpdate();
        }

        if (action === 'unvoid') {

          let member = interaction.member;
        if (!member) {
            member = await interaction.guild.members.fetch(interaction.user.id).catch(() => null);
        }
        if (!member) {
            return interaction.reply({ content: 'Cannot find member.', ephemeral: true });
        }

        if (!member.roles.cache.has(ALLOWED_ROLE)) {
            return interaction.reply({ content: 'You are not allowed to use this button.', ephemeral: true });
        }

    const msg = await interaction.message.fetch();

    const embeds = msg.embeds.map((e, i) => i === 1 ? EmbedBuilder.from(e) : e);

    const replaceButtons = (msg, newButtons) =>
        msg.components.map(root =>
            traverseAndReplace(root, node =>
                node?.data?.type === 1
                    ? new ActionRowBuilder().addComponents(newButtons)
                    : node
            )
        );


            const latest = await OrderStatus.findOne().sort({ order_id: -1 }).lean();
            const highestExisting = latest ? latest.order_id : 0;
            let restoredId = id;
            if (highestExisting > id) {
                let counterDoc = await OrderCounter.findById('orderId');
                if (!counterDoc) counterDoc = await OrderCounter.create({ _id: 'orderId', value: 1 });
                restoredId = counterDoc.value;
                counterDoc.value += 1;
                await counterDoc.save();
            }

            await OrderStatus.create({ order_id: restoredId, paid: 'Not Paid' });

            await msg.edit({
                embeds,
                components: replaceButtons(msg, [
                  new ButtonBuilder().setCustomId(`paid_${restoredId}`).setLabel('Mark As Paid').setStyle(ButtonStyle.Secondary).setEmoji('<:badgecheck:1458539410839568488>'),
                  new ButtonBuilder().setCustomId(`void_${restoredId}`).setLabel('Void').setStyle(ButtonStyle.Danger).setEmoji('<:void:1455663457125924937>')
                ])
            });

            return interaction.deferUpdate();
        }

        if (action === 'paid') {

          let member = interaction.member;
        if (!member) {
            member = await interaction.guild.members.fetch(interaction.user.id).catch(() => null);
        }
        if (!member) {
            return interaction.reply({ content: 'Cannot find member.', ephemeral: true });
        }

        if (!member.roles.cache.has(ALLOWED_ROLE)) {
            return interaction.reply({ content: 'You are not allowed to use this button.', ephemeral: true });
        }

    const msg = await interaction.message.fetch();

    const embeds = msg.embeds.map((e, i) => i === 1 ? EmbedBuilder.from(e) : e);

    const replaceButtons = (msg, newButtons) =>
        msg.components.map(root =>
            traverseAndReplace(root, node =>
                node?.data?.type === 1
                    ? new ActionRowBuilder().addComponents(newButtons)
                    : node
            )
        );

            await OrderStatus.updateOne({ order_id: id }, { paid: 'Paid' });

            await msg.edit({
                embeds,
                components: replaceButtons(msg, [
                    new ButtonBuilder().setCustomId(`paid_done_${id}`).setLabel('Mark as Paid').setStyle(ButtonStyle.Secondary).setDisabled(true).setEmoji('<:badgecheck:1458539410839568488>'),
                    new ButtonBuilder().setCustomId(`void_${restoredId}`).setLabel('Void').setStyle(ButtonStyle.Danger).setEmoji('<:void:1455663457125924937>').setDisabled(true)
                ])
            });

            return interaction.deferUpdate();
        }
    }
})