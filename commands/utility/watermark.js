const { SlashCommandBuilder, AttachmentBuilder } = require('discord.js');
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');
const https = require('https');

module.exports = {
  category: 'utility',
  data: new SlashCommandBuilder()
    .setName('watermark')
    .setDescription('Add a watermark to an uploaded image')
    .addAttachmentOption(option =>
      option.setName('image').setDescription('The image to watermark').setRequired(true)
    ),

  async execute(interaction) {
    const attachment = interaction.options.getAttachment('image');
    if (!attachment?.contentType?.startsWith('image/')) {
      return interaction.reply({ content: 'Please upload a valid image.', ephemeral: true });
    }

    await interaction.deferReply();
    try {
      const imageBuffer = await new Promise((resolve, reject) => {
        https.get(attachment.url, res => {
          const chunks = [];
          res.on('data', chunk => chunks.push(chunk));
          res.on('end', () => resolve(Buffer.concat(chunks)));
          res.on('error', reject);
        }).on('error', reject);
      });

      const watermarkPath = path.join(__dirname, '..', '..', 'integrations', 'watermark', 'Watermark', 'commands', 'images', 'watermark.png');
      const watermarkBuffer = fs.readFileSync(watermarkPath);

      const metadata = await sharp(imageBuffer).metadata();
      const watermarkResized = await sharp(watermarkBuffer)
        .resize(metadata.width, metadata.height, { fit: 'cover' })
        .ensureAlpha()
        .png()
        .toBuffer();

      const watermarkedBuffer = await sharp(imageBuffer)
        .ensureAlpha()
        .composite([{ input: watermarkResized, blend: 'over', opacity: 0.9 }])
        .png()
        .toBuffer();

      const file = new AttachmentBuilder(watermarkedBuffer, { name: 'watermarked.png' });
      await interaction.editReply({ files: [file] });
    } catch (error) {
      console.error('Watermark error:', error);
      await interaction.editReply({ content: 'Failed to apply watermark.', ephemeral: true });
    }
  }
};
