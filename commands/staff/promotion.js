const { SlashCommandBuilder, userMention, MessageFlags, ContainerBuilder, MediaGalleryBuilder, TextDisplayBuilder, SeparatorBuilder } = require('discord.js');
const { getConfig } = require('../../utils/guildConfig');
const { isManager } = require('../../utils/permissions');

module.exports = {
  category: 'staff',
  data: new SlashCommandBuilder()
    .setName('promotion')
    .setDescription('Issue a promotion announcement')
    .addUserOption(o => o.setName('user').setDescription('User to promote').setRequired(true))
    .addRoleOption(o => o.setName('role').setDescription('New role').setRequired(true))
    .addStringOption(o => o.setName('reason').setDescription('Reason').setRequired(true)),

  async execute(interaction) {
    if (!isManager(interaction.member)) {
      return interaction.reply({ content: 'Managers only.', ephemeral: true });
    }

    const cfg = getConfig(interaction.guild.id);
    const user = interaction.options.getUser('user');
    const role = interaction.options.getRole('role');
    const reason = interaction.options.getString('reason');
    const banner = 'https://cdn.discordapp.com/attachments/120000000000000000/120000000000000000/banner.png';
    const footer = 'https://cdn.discordapp.com/attachments/120000000000000000/120000000000000000/footer.png';

    const container = new ContainerBuilder().setAccentColor(0xf6ffa2);
    container.addMediaGalleryComponents(new MediaGalleryBuilder().addItems([{ media: { url: banner } }]));
    container.addTextDisplayComponents(
      new TextDisplayBuilder().setContent(`## Staff Promotion\nThis user has been promoted by management.`),
      new TextDisplayBuilder().setContent(`**Staff Username** \`-\` ${userMention(user.id)}`)
    );
    container.addSeparatorComponents(new SeparatorBuilder());
    container.addTextDisplayComponents(new TextDisplayBuilder().setContent(`**New Rank** \`-\` ${role.name}`));
    container.addSeparatorComponents(new SeparatorBuilder());
    container.addTextDisplayComponents(new TextDisplayBuilder().setContent(`**Reason** \`-\` ${reason}`));
    container.addMediaGalleryComponents(new MediaGalleryBuilder().addItems([{ media: { url: footer } }]));

    const targetChannel = interaction.client.channels.cache.get(cfg.logChannelId || cfg.paymentLogChannelId) || await interaction.client.channels.fetch(cfg.logChannelId || cfg.paymentLogChannelId).catch(() => null);
    if (targetChannel) {
      await targetChannel.send({ flags: MessageFlags.IsComponentsV2, components: [container], allowedMentions: { parse: [] } });
    }

    return interaction.reply({ content: `Successfully announced promotion for **${user.tag}**.`, ephemeral: true });
  }
};
