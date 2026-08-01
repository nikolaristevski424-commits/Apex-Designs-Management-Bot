const { Events } = require('discord.js');

const GUILD_ID = '1498443060076347465';
const WELCOME_CHANNEL_ID = '1498445644724175010';
const WELCOME_ROLE_ID = '1522028446060908617';
const DASHBOARD_URL = 'https://discord.com/channels/1498443060076347465/1498445613669286008';

module.exports = {
  name: Events.GuildMemberAdd,
  async execute(member) {
    try {
      const guild = member.guild;

      const welcomeChannel = guild.channels.cache.get(WELCOME_CHANNEL_ID)
        || await guild.channels.fetch(WELCOME_CHANNEL_ID).catch(() => null);
      if (!welcomeChannel) return console.error(`Welcome channel ${WELCOME_CHANNEL_ID} not found`);

      const role = guild.roles.cache.get(WELCOME_ROLE_ID)
        || await guild.roles.fetch(WELCOME_ROLE_ID).catch(() => null);
      if (role) {
        await member.roles.add(role).catch(err => console.error('Failed to assign role:', err));
      } else {
        console.error(`Welcome role ${WELCOME_ROLE_ID} not found`);
      }

      const memberCount = guild.memberCount;

      const payload = {
        content: `Welcome to **${guild.name}**, <@${member.user.id}>! We are happy to have you here.`,
        components: [
          {
            type: 1,
            components: [
              {
                type: 2,
                style: 2,
                label: memberCount.toString(),
                emoji: { id: '1522319350122545163', name: 'star' },
                custom_id: 'member_count',
                disabled: true
              },
              {
                type: 2,
                style: 5,
                label: 'Dashboard',
                url: DASHBOARD_URL
              }
            ]
          }
        ]
      };

      await welcomeChannel.send(payload);
      console.log(`Welcome message sent for ${member.user.tag}`);

    } catch (error) {
      console.error('Welcome message error:', error);
    }
  }
};
