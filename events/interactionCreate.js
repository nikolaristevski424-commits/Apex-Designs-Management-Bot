// events/interactionCreate.js
const { Events, EmbedBuilder, MessageFlags } = require('discord.js');
const { errorEmbed, brandedEmbed, successEmbed, BRAND } = require('../utils/embeds');
const { getSlice, setSlice } = require('../utils/storage');
const { getConfig, updateConfig } = require('../utils/guildConfig');
const { isStaff } = require('../utils/permissions');
const qs = require('../utils/quoteSessions');
const { getPrices, calculateQuote } = require('../utils/prices');

let _panel;
const panel = () => _panel || (_panel = require('../commands/utility/panel'));

module.exports = {
  name: Events.InteractionCreate,
  async execute(interaction) {
    try {
      if (interaction.isChatInputCommand())  { await handleSlash(interaction); return; }
      if (interaction.isModalSubmit())        { await handleModal(interaction); return; }
      if (interaction.isButton())             { await handleButton(interaction); return; }
      if (interaction.isStringSelectMenu())   { await handleSelect(interaction); return; }
    } catch (err) {
      console.error('[IC]', err);
      const p = { embeds: [errorEmbed('Something went wrong — please try again.')], ephemeral: true };
      if (interaction.deferred || interaction.replied) await interaction.followUp(p).catch(() => {});
      else await interaction.reply(p).catch(() => {});
    }
  },
};

// ── slash commands ────────────────────────────────────────────────────────────
async function handleSlash(i) {
  const cmd = i.client.commands.get(i.commandName);
  if (cmd) await cmd.execute(i);
}

// ── modals ───────────────────────────────────────────────────────────────────
async function handleModal(i) {
  const id = i.customId;
  if (id === 'order_modal') {
    const { handleModalSubmit } = require('../commands/tickets/order');
    return handleModalSubmit(i);
  }
  if (id.startsWith('order_modal_panel__')) {
    const service = decodeURIComponent(id.replace('order_modal_panel__', ''));
    const { handlePanelModalSubmit } = require('../commands/tickets/order');
    return handlePanelModalSubmit(i, service);
  }
  if (id === 'application_modal') {
    return handleApplicationSubmit(i);
  }
  if (id === 'set_guidelines_modal') {
    const text = i.fields.getTextInputValue('guidelines_text');
    updateConfig(i.guild.id, { guidelines: text });
    return i.reply({ embeds: [successEmbed('Guidelines updated.')], ephemeral: true });
  }
}

// ── buttons ───────────────────────────────────────────────────────────────────
async function handleButton(i) {
  const id = i.customId;

  // ── ticket buttons ──────────────────────────────────────────────────────
  if (id.startsWith('ticket_claim_')) {
    if (!isStaff(i.member)) return i.reply({ embeds: [errorEmbed('Staff only.')], ephemeral: true });
    const chId = id.replace('ticket_claim_', '');
    const orders = getSlice('orders', i.guild.id, {});
    const o = orders[chId];
    if (!o) return i.reply({ embeds: [errorEmbed('Order not found.')], ephemeral: true });
    if (o.claimedBy) return i.reply({ embeds: [errorEmbed(`Already claimed by <@${o.claimedBy}>.`)], ephemeral: true });
    const { claimOrder } = require('../commands/tickets/claim');
    await claimOrder(i.guild.id, chId, i.user.id);
    await i.channel.setTopic(`Order #${o.ticketNumber} | Claimed by: ${i.user.tag}`).catch(() => {});
    return i.reply({ embeds: [successEmbed(`Order claimed by ${i.user}!`)] });
  }

  if (id.startsWith('ticket_close_')) {
    if (!isStaff(i.member)) return i.reply({ embeds: [errorEmbed('Staff only.')], ephemeral: true });
    const chId = id.replace('ticket_close_', '');
    const orders = getSlice('orders', i.guild.id, {});
    const o = orders[chId];
    if (!o) return i.reply({ embeds: [errorEmbed('Order not found.')], ephemeral: true });
    if (o.status === 'closed') return i.reply({ embeds: [errorEmbed('Already closed.')], ephemeral: true });
    await i.reply({ embeds: [brandedEmbed({ description: '🔒 Closing and generating transcript…' }).embed] });
    const { closeOrder } = require('../commands/tickets/close');
    return closeOrder(i, i.channel, o, 'Closed via button');
  }

  if (id.startsWith('ticket_delete_')) {
    if (!isStaff(i.member)) return i.reply({ embeds: [errorEmbed('Staff only.')], ephemeral: true });
    await i.reply({ embeds: [brandedEmbed({ description: '🗑️ Deleting in 5 seconds…' }).embed] });
    setTimeout(() => i.channel.delete().catch(() => {}), 5000);
    return;
  }

  // ── portfolio pagination ────────────────────────────────────────────────
  if (id.startsWith('portfolio_page_')) {
    const page = Math.max(0, parseInt(id.replace('portfolio_page_', ''), 10));
    const { buildPage } = require('../commands/portfolio/portfolio');
    const items = getSlice('portfolio', i.guild.id, []);
    return i.update(buildPage(items, page));
  }

  // ── quote calculator ────────────────────────────────────────────────────
  if (id === 'quote_calculate') {
    const session = qs.get(i.message.id);
    if (!session?.service) return i.reply({ embeds: [errorEmbed('Pick a service first.')], ephemeral: true });
    try {
      const { breakdown, total } = calculateQuote(getPrices(i.guild.id), session.service, session.addons || []);
      return i.reply({
        embeds: [new EmbedBuilder().setColor(BRAND.red).setTitle('Your Quote Estimate')
          .setDescription(`${breakdown.join('\n')}\n\n**Estimated Total: $${total.toFixed(2)}**\n\nRun \`/order\` to lock this in!`)
          .setFooter({ text: 'Apex Designs • Final price confirmed by your designer.' })],
        ephemeral: true,
      });
    } catch (err) {
      return i.reply({ embeds: [errorEmbed(err.message)], ephemeral: true });
    }
  }

  // ── panel navigation ────────────────────────────────────────────────────
  if (id === 'panel_order_nav') {
    const cfg = getConfig(i.guild.id);
    return i.reply({ ...panel().buildOrderPanel(i.guild, cfg), ephemeral: true });
  }
  if (id === 'panel_pricelist_nav') {
    return i.reply({ ...panel().buildPricePanel(i.guild), ephemeral: true });
  }
  if (id === 'panel_vouches_nav') {
    return i.reply({ ...panel().buildVouchesPanel(i.guild), ephemeral: true });
  }
  if (id === 'panel_quote_nav') {
    return require('../commands/pricing/quote').execute(i);
  }
  if (id === 'panel_help') {
    return require('../commands/utility/help').execute(i);
  }
  if (id === 'panel_order_status') {
    return require('../commands/tickets/queue').execute(i);
  }
  if (id === 'panel_leaderboard') {
    return require('../commands/staff/leaderboard').execute(i);
  }
  if (id === 'panel_tos') {
    const cfg = getConfig(i.guild.id);
    return i.reply({
      embeds: [brandedEmbed({ title: '📄 Terms of Service', description: cfg.tosUrl ? `[View our Terms of Service](${cfg.tosUrl})` : 'No ToS URL configured yet. Managers: re-run `/setup` to add one.' }).embed],
      ephemeral: true,
    });
  }
  if (id === 'panel_guidelines') {
    const cfg = getConfig(i.guild.id);
    const text = cfg.guidelines || 'No server guidelines have been set yet.\nStaff: use `/setguidelines` to add them.';
    return i.reply({
      embeds: [brandedEmbed({ title: '📋 Server Guidelines', description: text.slice(0, 4000) }).embed],
      ephemeral: true,
    });
  }
  if (id === 'panel_applications') {
    const { ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder } = require('discord.js');
    const modal = new ModalBuilder().setCustomId('application_modal').setTitle('Apex Designs — Staff Application');
    modal.addComponents(
      new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('app_why').setLabel('Why do you want to join Apex Designs?').setStyle(TextInputStyle.Paragraph).setRequired(true)),
      new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('app_skills').setLabel('Skills & design experience').setStyle(TextInputStyle.Paragraph).setRequired(true)),
      new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('app_hours').setLabel('Hours available per week').setStyle(TextInputStyle.Short).setRequired(true)),
      new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('app_sample').setLabel('Portfolio link / sample work (URL)').setStyle(TextInputStyle.Short).setRequired(false)),
    );
    return i.showModal(modal);
  }
  if (id === 'panel_staff_refresh') {
    if (!isStaff(i.member)) return i.reply({ embeds: [errorEmbed('Staff only.')], ephemeral: true });
    return i.update(panel().buildStaffPanel(i.guild));
  }  if (id.startsWith('panel_vouch_view_')) {
    const uid = id.replace('panel_vouch_view_', '');
    const vouches = getSlice('vouches', i.guild.id, {});
    const d = vouches[uid] || { count: 0, totalRating: 0, entries: [] };
    const avg = d.count ? (d.totalRating / d.count).toFixed(1) : '0.0';
    const recent = d.entries.slice(0, 5).map(e => `⭐${e.rating} — "${e.comment.slice(0, 80)}" — <@${e.from}>`).join('\n') || 'No reviews yet.';
    const { embed, files } = brandedEmbed({ bannerKey: 'vouch', title: `Reviews for <@${uid}>`, fields: [{ name: 'Total', value: String(d.count), inline: true }, { name: 'Average', value: `⭐ ${avg}/5`, inline: true }, { name: 'Recent', value: recent.slice(0, 1000) }] });
    return i.reply({ embeds: [embed], files, ephemeral: true });
  }

  // ── Roblox payment Paid / Decline ─────────────────────────────────────────
  if (id.startsWith('payment_paid_') || id.startsWith('payment_decline_')) {
    if (!isStaff(i.member)) return i.reply({ embeds: [errorEmbed('Only Apex Designs staff can process payments.')], ephemeral: true });
    const isPaid = id.startsWith('payment_paid_');
    const reqNumber = parseInt(id.split('_')[2], 10);
    const { EmbedBuilder: EB, ActionRowBuilder: AR, ButtonBuilder: BB, ButtonStyle: BS } = require('discord.js');

    const payments = getSlice('payment_requests', i.guild.id, { count: 0, requests: {} });
    const req = payments.requests[reqNumber];
    if (!req) return i.reply({ embeds: [errorEmbed('Payment request not found.')], ephemeral: true });
    if (req.status !== 'awaiting') return i.reply({ embeds: [errorEmbed(`Already marked as **${req.status}**.`)], ephemeral: true });

    req.status = isPaid ? 'paid' : 'declined';
    req.processedBy = i.user.id;
    req.processedAt = new Date().toISOString();
    setSlice('payment_requests', i.guild.id, payments);

    const cfg = getConfig(i.guild.id);
    const color = isPaid ? 0x2ecc71 : 0xe74c3c;
    const statusText = isPaid ? '✅ Paid' : '❌ Declined';

    // Update original embed status field + disable buttons
    const oldEmbed = EB.from(i.message.embeds[0]);
    const updatedFields = (oldEmbed.data.fields || []).map(f => f.name === 'Status' ? { ...f, value: statusText } : f);
    oldEmbed.setFields(updatedFields).setColor(color);
    const disabledRow = new AR().addComponents(
      new BB().setCustomId('noop_paid').setLabel(isPaid ? 'Paid ✅' : 'Paid').setStyle(BS.Success).setDisabled(true),
      new BB().setLabel('Pay Now').setStyle(BS.Link).setURL(req.paymentLink).setEmoji('💸').setDisabled(true),
      new BB().setCustomId('noop_decline').setLabel(isPaid ? 'Decline' : 'Declined ❌').setStyle(BS.Danger).setDisabled(true),
    );
    await i.update({ embeds: [oldEmbed], components: [disabledRow] });

    if (isPaid) {
      // Log to payment log channel
      const logChId = cfg.paymentLogChannelId || cfg.logChannelId;
      const logCh = logChId ? i.guild.channels.cache.get(logChId) : null;
      if (logCh) {
        await logCh.send({ embeds: [new EB().setColor(0x2ecc71)
          .setTitle(`✅ Payment #${reqNumber} Confirmed`)
          .addFields(
            { name: 'Order Type', value: req.type, inline: true },
            { name: 'Customer', value: `<@${req.customerId}>`, inline: true },
            { name: 'Designer', value: `<@${req.designerId}>`, inline: true },
            { name: 'Amount Paid', value: `${req.price.toLocaleString()} Robux`, inline: true },
            { name: 'Designer Payout', value: `${req.designerPayout.toLocaleString()} Robux`, inline: true },
            { name: 'Processed by', value: i.user.tag, inline: true },
          ).setTimestamp().setFooter({ text: `Apex Designs • Payment Request #${reqNumber}` })] }).catch(() => {});
      }
      // DM the customer
      const customer = await i.client.users.fetch(req.customerId).catch(() => null);
      if (customer) await customer.send({ embeds: [new EB().setColor(0x2ecc71).setTitle('✅ Payment Received — Apex Designs')
        .setDescription(`Your payment of **${req.price.toLocaleString()} Robux** for **${req.type}** has been confirmed! Your designer will begin work shortly.`)
        .setTimestamp().setFooter({ text: 'Apex Designs • Stand Above The Rest.' })] }).catch(() => {});
      // Update staff stats
      const sd = getSlice('staff', i.guild.id, { stats: {} });
      if (!sd.stats[req.designerId]) sd.stats[req.designerId] = { claimed: 0, completed: 0, totalEarned: 0 };
      sd.stats[req.designerId].totalEarned = (sd.stats[req.designerId].totalEarned || 0) + req.designerPayout;
      setSlice('staff', i.guild.id, sd);
    }
    return;
  }
}

// ── select menus ──────────────────────────────────────────────────────────────
async function handleSelect(i) {
  const id = i.customId;
  
  // ── ticket creation (v3.0) ────────────────────────────────────────────────
  if (id.startsWith('order_type_select_')) {
    try {
      const ticketManager = require('../utils/ticketManager');
      const embedManager = require('../utils/embedManager');
      const typeKey = i.values[0];
      
      await i.deferReply({ ephemeral: true });
      const { ticketId, channel, typeData } = await ticketManager.createTicket(i.guild, i.user, 'order', typeKey);
      
      await i.editReply({
        embeds: [embedManager.success(`Order ticket created: ${channel}`)],
      });
      
      // Post initial message in ticket channel
      const { ButtonBuilder, ActionRowBuilder, ButtonStyle } = require('discord.js');
      const btns = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId(`claim_${ticketId}`).setLabel('Claim').setStyle(ButtonStyle.Success).setEmoji('🎯'),
        new ButtonBuilder().setCustomId(`close_${ticketId}`).setLabel('Close').setStyle(ButtonStyle.Danger).setEmoji('🔒'),
      );
      await channel.send({
        embeds: [embedManager.createEmbed(
          `${typeData.emoji} ${typeData.name}`,
          `${i.user} has created an order ticket.`,
          [],
          0xd81c2a
        )],
        components: [btns],
      });
      return;
    } catch (error) {
      console.error('Error creating order ticket:', error);
      return i.reply({ embeds: [require('../utils/embeds').errorEmbed(`Failed to create ticket: ${error.message}`)], ephemeral: true });
    }
  }
  
  if (id.startsWith('support_type_select_')) {
    try {
      const ticketManager = require('../utils/ticketManager');
      const embedManager = require('../utils/embedManager');
      const typeKey = i.values[0];
      
      await i.deferReply({ ephemeral: true });
      const { ticketId, channel, typeData } = await ticketManager.createTicket(i.guild, i.user, 'support', typeKey);
      
      await i.editReply({
        embeds: [embedManager.success(`Support ticket created: ${channel}`)],
      });
      
      // Post initial message in ticket channel
      const { ButtonBuilder, ActionRowBuilder, ButtonStyle } = require('discord.js');
      const btns = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId(`claim_${ticketId}`).setLabel('Claim').setStyle(ButtonStyle.Success).setEmoji('🎯'),
        new ButtonBuilder().setCustomId(`close_${ticketId}`).setLabel('Close').setStyle(ButtonStyle.Danger).setEmoji('🔒'),
      );
      await channel.send({
        embeds: [embedManager.createEmbed(
          `${typeData.emoji} ${typeData.name}`,
          `${i.user} needs support.`,
          [],
          0xd81c2a
        )],
        components: [btns],
      });
      return;
    } catch (error) {
      console.error('Error creating support ticket:', error);
      return i.reply({ embeds: [require('../utils/embeds').errorEmbed(`Failed to create ticket: ${error.message}`)], ephemeral: true });
    }
  }
  
  // ── legacy select handlers ────────────────────────────────────────────────
  if (id === 'quote_service') {
    const s = qs.get(i.message.id); s.service = i.values[0]; qs.set(i.message.id, s);
    return i.deferUpdate();
  }
  if (id === 'quote_addons') {
    const s = qs.get(i.message.id); s.addons = i.values; qs.set(i.message.id, s);
    return i.deferUpdate();
  }
  if (id === 'panel_order_select') {
    const cfg = getConfig(i.guild.id);
    if (!cfg.configured || !cfg.ticketCategoryId) return i.reply({ embeds: [errorEmbed('Bot not configured yet. Ask an admin to run `/setup`.')], ephemeral: true });
    const service = i.values[0];
    const { buildPanelModal } = require('../commands/tickets/order');
    return i.showModal(buildPanelModal(service));
  }
}

// ── application submit ────────────────────────────────────────────────────────
async function handleApplicationSubmit(i) {
  const cfg = getConfig(i.guild.id);
  const why    = i.fields.getTextInputValue('app_why');
  const skills = i.fields.getTextInputValue('app_skills');
  const hours  = i.fields.getTextInputValue('app_hours');
  const sample = i.fields.getTextInputValue('app_sample') || 'Not provided';
  const { embed, files } = brandedEmbed({
    bannerKey: 'staff',
    title: '📝 New Staff Application',
    fields: [
      { name: 'Applicant', value: `${i.user} (${i.user.tag})`, inline: true },
      { name: 'Applied', value: `<t:${Math.floor(Date.now() / 1000)}:F>`, inline: true },
      { name: 'Why they want to join', value: why.slice(0, 500) },
      { name: 'Skills & experience', value: skills.slice(0, 500) },
      { name: 'Hours/week', value: hours, inline: true },
      { name: 'Portfolio / sample', value: sample.slice(0, 300) },
    ],
  });
  const targetId = cfg.applicationsChannelId || cfg.logChannelId;
  const target = targetId ? i.guild.channels.cache.get(targetId) : null;
  if (target) {
    await target.send({ embeds: [embed], files });
    return i.reply({ embeds: [successEmbed('Your application has been submitted! We\'ll be in touch.')], ephemeral: true });
  }
  return i.reply({ embeds: [embed], files, ephemeral: true });
}
