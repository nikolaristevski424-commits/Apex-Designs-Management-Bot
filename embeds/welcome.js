// embeds/welcome.js - Example modular embed
// Format: Unique name, JSON structure, and target channel

module.exports = {
  name: 'welcome',
  channel: 'welcomeChannel', // Key from config/channels.json
  embed: {
    title: 'Welcome to Apex Designs',
    description: 'We are a premier design studio specializing in custom Discord bots, server setup, and creative design services.',
    color: 14295082,
    fields: [
      {
        name: '📋 Getting Started',
        value: 'Check out the **#rules** channel and familiarize yourself with our guidelines.',
        inline: false
      },
      {
        name: '🎫 Create an Order',
        value: 'Use the buttons below or run `/order` to get started on your custom project.',
        inline: false
      }
    ],
    footer: { text: 'Apex Designs • Stand Above The Rest.' },
    timestamp: true
  },
  buttons: [
    {
      customId: 'create_order',
      label: 'Create Order',
      style: 'Primary',
      emoji: '🎫'
    },
    {
      customId: 'support',
      label: 'Support',
      style: 'Secondary',
      emoji: '❓'
    }
  ]
};
