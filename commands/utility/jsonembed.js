const { SlashCommandBuilder } = require('discord.js');
const embedManager = require('../../utils/embedManager');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('jsonembed')
    .setDescription('Send an embed using Discohook JSON')
    .addStringOption(opt => 
      opt.setName('json')
        .setDescription('Paste raw Discohook JSON code')
        .setRequired(true)
    )
    .addChannelOption(opt =>
      opt.setName('channel')
        .setDescription('Channel to send embed to (defaults to current)')
        .setRequired(false)
    ),

  async execute(interaction) {
    const jsonString = interaction.options.getString('json');
    const targetChannel = interaction.options.getChannel('channel') || interaction.channel;

    try {
      const data = JSON.parse(jsonString);
      const embeds = data.embeds || (data.messages && data.messages[0]?.embeds) || [];
      const content = data.content || '';

      if (embeds.length === 0 && !content) {
        return interaction.reply({ 
          embeds: [embedManager.error('Invalid Discohook JSON: no content or embeds found.')], 
          ephemeral: true 
        });
      }

      await targetChannel.send({
        content: content || null,
        embeds: embeds
      });

      return interaction.reply({ 
        embeds: [embedManager.success(`Embed sent to ${targetChannel.toString()}`)], 
        ephemeral: true 
      });

    } catch (error) {
      console.error('JSON Embed Error:', error);
      return interaction.reply({ 
        embeds: [embedManager.error(`Failed to parse JSON: ${error.message}`)], 
        ephemeral: true 
      });
    }
  }
};
