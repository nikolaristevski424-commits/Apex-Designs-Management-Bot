// embeds/rules.js - Server rules embed

module.exports = {
  name: 'rules',
  channel: 'rulesChannel',
  embed: {
    title: '📋 Server Rules',
    description: 'Please read and follow these rules to maintain a professional environment.',
    color: 14295082,
    fields: [
      { name: '1️⃣ Be Professional', value: 'Keep conversations professional and respectful.', inline: false },
      { name: '2️⃣ No Spam', value: 'Do not spam messages, mentions, or reactions.', inline: false },
      { name: '3️⃣ Follow Discord TOS', value: 'Adhere to Discord\'s Terms of Service.', inline: false },
      { name: '4️⃣ Respect Staff', value: 'Listen to and respect all staff decisions.', inline: false },
      { name: '5️⃣ No Advertising', value: 'Do not advertise other servers or services without permission.', inline: false }
    ],
    footer: { text: 'Apex Designs • Stand Above The Rest.' }
  }
};
