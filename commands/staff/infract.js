const { SlashCommandBuilder, userMention, MessageFlags, ContainerBuilder, MediaGalleryBuilder, TextDisplayBuilder, SeparatorBuilder } = require('discord.js');
const { getConfig } = require('../../utils/guildConfig');
const { isManager } = require('../../utils/permissions');

module.exports = {
  category: 'staff',
  data: new SlashCommandBuilder()
    .setName('infract')
    .setDescription('Issue an infraction to a user')
    .addUserOption(o => o.setName('user').setDescription('User to punish').setRequired(true))
    .addStringOption(o => o.setName('punishment').setDescription('Punishment').setRequired(true).addChoices(
      { name: 'Notice', value: 'Notice' },
      { name: 'Warning', value: 'Warning' },
      { name: 'Strike', value: 'Strike' },
      { name: 'Suspension', value: 'Suspension' },
      { name: 'Termination', value: 'Termination' }
    ))
    .addStringOption(o => o.setName('reason').setDescription('Reason').setRequired(true)),

  async execute(interaction) {
    if (!isManager(interaction.member)) {
      return interaction.reply({ content: 'Managers only.', ephemeral: true });
    }

    const cfg = getConfig(interaction.guild.id);
    const user = interaction.options.getUser('user');
    const punishment = interaction.options.getString('punishment');
    const reason = interaction.options.getString('reason');
    const infractionId = `#INF-${Date.now().toString().slice(-6)}`;

    const banner = 'https://cdn.discordapp.com/attachments/120000000000000000/120000000000000000/banner.png';
    const footer = 'https://cdn.discordapp.com/attachments/120000000000000000/120000000000000000/footer.png';

    const container = new ContainerBuilder().setAccentColor(0xf6ffa2);
    container.addMediaGalleryComponents(new MediaGalleryBuilder().addItems([{ media: { url: banner } }]));
    container.addTextDisplayComponents(
      new TextDisplayBuilder().setContent(`## Staff Punishment\nThis user has received a punishment from management.`),
      new TextDisplayBuilder().setContent(`**Staff Username** \`-\` ${userMention(user.id)}`)
    );
    container.addSeparatorComponents(new SeparatorBuilder());
    container.addTextDisplayComponents(new TextDisplayBuilder().setContent(`**Punishment** \`-\` ${punishment}`));
    container.addSeparatorComponents(new SeparatorBuilder());
    container.addTextDisplayComponents(new TextDisplayBuilder().setContent(`**Reason** \`-\` ${reason}`));
    container.addSeparatorComponents(new SeparatorBuilder());
    container.addTextDisplayComponents(new TextDisplayBuilder().setContent(`**Infraction ID** \`-\` ${infractionId}`));
    container.addMediaGalleryComponents(new MediaGalleryBuilder().addItems([{ media: { url: footer } }]));

    const targetChannel = interaction.client.channels.cache.get(cfg.logChannelId || cfg.paymentLogChannelId) || await interaction.client.channels.fetch(cfg.logChannelId || cfg.paymentLogChannelId).catch(() => null);
    if (targetChannel) {
      await targetChannel.send({ flags: MessageFlags.IsComponentsV2, components: [container], allowedMentions: { parse: [] } });
    }

    return interaction.reply({ content: `Successfully logged infract for **${user.tag}**. ID: \`${infractionId}\``, ephemeral: true });
  }
};
