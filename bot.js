const {
  Client, GatewayIntentBits, Partials,
  EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle,
  StringSelectMenuBuilder, StringSelectMenuOptionBuilder,
  ChannelType, PermissionFlagsBits, AttachmentBuilder,
} = require("discord.js");
const https = require("https");
const http  = require("http");
const fs    = require("fs");
const path  = require("path");

// ══════════════════════════════════════════════
//  CONFIG — lido das variáveis de ambiente
//  Configure no painel do Discloud em "Environment"
// ══════════════════════════════════════════════
const CONFIG = {
  TOKEN:               process.env.TOKEN,
  GUILD_ID:            process.env.GUILD_ID,
  TICKET_CATEGORY_ID:  process.env.TICKET_CATEGORY_ID,
  STAFF_ROLE_ID:       process.env.STAFF_ROLE_ID,
  PANEL_CHANNEL_ID:    process.env.PANEL_CHANNEL_ID,
};

// ══════════════════════════════════════════════
//  JOGOS — coloque o ID do arquivo .zip no Drive
//  Link: drive.google.com/file/d/ESTE_ID/view
// ══════════════════════════════════════════════
const GAMES = [
  { name: "Anno 1800",                driveId: "1RlemEGEzCK-uq3Mrd_XW7HSU0nWaFf72" },
  { name: "Assassin's Creed Shadows", driveId: "1_lJTtpG7lKl1XE512E_qMR5FM_Qnpwd7" },
  { name: "Black Myth: Wukong",       driveId: "10n4dVJApNcl29Pc3Yhh3oXMCySmpovb5" },
  { name: "Dead Space",               driveId: "1sOusDR2bni9IW7w8oJ5VykP04GwWytv9" },
  { name: "DOOM: The Dark Ages",      driveId: "1pfw94KAiqwTGP6I-i5Li4O45untfChp5" },
  { name: "Far Cry 6",                driveId: "1Q3A_hGtPO_1VdnsnkOk6xikChOMmO_Sr" },
  { name: "F1 22",                    driveId: "1iiPVlQPaoC7o57zgaAfQ3woXxcMbpOBB" },
  { name: "FIFA 22",                  driveId: "1vZPVxwSucVugkFWKn2KfvTfwT161yONn" },
  { name: "LEGO Batman Legacy",       driveId: "1MjaqriKRHJoFfbtx1zrZ9Wqt93lVROCT" },
  { name: "Life is Strange",          driveId: "17ONwTu3F__7CsLf5QLpdVO1iW-KUYIvh" },
  { name: "Mafia: The Old Country",   driveId: "1prfCcDiqvGjNx4AXHhxYzAx1wLk5jrFF" },
  { name: "Planet Coaster",           driveId: "1jbvvGnxdM1oJb7LF_CNiiMAMG2qdqUXT" },
  { name: "Persona 5 Royal",          driveId: "1G4UmTXVJ_Ay4yMLYOTuilLIq2LODx5ki" },
  { name: "Pragmata",                 driveId: "1Smhe18NQV7v_GAs-vpILyRxuXUs-DZLl" },
  { name: "Resident Evil Requiem",    driveId: "1K7-e7v04IGwD3fqJ23Sb4H0IrfyjXNZe" },
  { name: "Sonic Colours Ultimate",   driveId: "1OthwGLF8_cUhgLTTtdjgR0x13MlvH4z9" },
  { name: "Sonic Frontiers",          driveId: "1vmEf4JrofGA7jqPPesS4oWPaEWKjn6U4" },
  { name: "Stellar Blade",            driveId: "1LL9RLGZnKJbMi3tAS9pDfQVCIn1pRLzC" },
];

// ══════════════════════════════════════════════
//  UTILITÁRIOS
// ══════════════════════════════════════════════
function toSlug(name) {
  return name.toLowerCase().replace(/[^a-z0-9]/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
}

// ══════════════════════════════════════════════
//  GOOGLE DRIVE API — Service Account (JWT)
// ══════════════════════════════════════════════
const SA = {
  email: "tokengenerator@tokengenerator-498615.iam.gserviceaccount.com",
  key: "-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQDpwa1pBiPQ/OcT\nfZWL0L3sQijCa9y3s37vM4HvJd1xi890+0oiGteknlXixJ6KnKUQNXdiIfkezSHR\n366CuKXFYTiLpVZICOVi52CqVYRbvnOCM104nYVRbenwnL5HaPwBXq0YKerr/c4i\nhQdWKH7iYSmt87yPfKKsACnguN3me9TB1KInbdZsAaNwJVdpvF5GECPs/g8pscag\nV9VQ8/lkaGTLts2BkNTkyl2Ocz3eLUcglGl+fojiCHEFIlZs7euLgu0/QuXmcpdt\nacAgefWzHZlteAsD9veOdrJLwpo4a6sjBBWxRSUxunrb6RlSSHTRWJhIMHlDY9dM\n/XaM+dUlAgMBAAECggEAFVCr11/P9Eaba5OQB2fJabm+rbvYLIgZkwZHWt9BChGN\noUUoxWNdNo2Zl0wGiO0vwAKgGDqw1LYv10tmRlVACHeNCG7TJ05oXFRs5BtYLmV3\ncu/sGDWE6p/zLRWd5DUWhal0bzejTFGgclVfDeQzbcEeY9ZN42eiDb0WFH/G/DUx\n144fPsw97v6ZTMQVm2Tq4cp59xhdREhekppdPxFv16KwHFDQWYDsA3O2oOpLlFUN\nm5XHs9GC5YQzioUodg+qUHECf15jnxBPx+0RCnwMBy+AmHehVGlo0ou6bBSKsRH3\np/PMICUUuG3OgJ9WCBrrTmZToUnvvPh7fLchovINIQKBgQD72prZ62FMdKWlF3Hb\nAQ+rnu6enfnA6RI0mjZhzFItZhqnTBL4PN30loupjfd9qa7RMFC2pxzPYEzyaBmS\nS9MkCUr6HVvy36PfcCy2voLn6rWO8zi++G8qUtXETsNKOATxkmLcmspmj/QAZCfC\nQ90mZlkXZTev9gkmMwFfwiwK4wKBgQDtms3hugPExdDX0cmo+5YnOkOhV9PMKyJc\nb0z7KuZiZQGruH1AF8ABXE64mfmsYxMcdyUOnhkgXBLWvj8g3T5njAO7mSANhh/9\nNIyAqbcIKT2OE8Tf64qpbBkBh9Y9mQw4SIOTZJB4JDzB0UsqL57olA13pmrc4hQT\nPCSZRgT2VwKBgB+neSD8mY0PeCZIzRGWj46leh5LgrGBWb1syHsAQC/ejmkKgbPb\nipYMOd+ErV+I7STzqqFaXZ+e3ez1sokVqKL13AuVlxHuk90obyZEyZU2hb1CypYO\nCYLLSHzU3Wy9n7lxCaXqepfrbeKCtBCRkQEbigULvrUJ+lpnvLt5Xym7AoGAVuGw\nPsXh8uXSg9g2QRAdy6JGcIzI6XMsUVhxcbYyH/CHN99yDSmiD91M+7txzFM9/b6j\nUkEFNwvz54oRU1cTJpHQG5zWV5ufvtqkNbfZMabC11zrNGXQgjsAucqN0GBSU5JQ\namjvWr8FaGm7bmWTWcApXIMBuFsCtDXdvB4aWmkCgYEA8vDgbTlq07rmLKgl+KDV\ngBfYirB++/0cS4lPdT/H1vmsSmZb4bKs+XV7wMF2TpEMv64EoBKoT/IN3ll5hZGA\nQH9O5N9ti9SM3RqAx5M4HJaZ0dOH3hwjAdmI8WTfd+v12h5yYaw7YDAVfu1tcqui\nTVvAlmA9BVke1tRvOTnLIPI=\n-----END PRIVATE KEY-----\n",
};

const crypto = require("crypto");
let _saToken = null;
let _saExpiry = 0;

function getSAToken() {
  return new Promise((resolve, reject) => {
    const now = Math.floor(Date.now() / 1000);
    if (_saToken && now < _saExpiry - 30) return resolve(_saToken);

    const header  = Buffer.from(JSON.stringify({ alg: "RS256", typ: "JWT" })).toString("base64url");
    const payload = Buffer.from(JSON.stringify({
      iss: SA.email,
      scope: "https://www.googleapis.com/auth/drive.readonly",
      aud: "https://oauth2.googleapis.com/token",
      exp: now + 3600,
      iat: now,
    })).toString("base64url");

    const sig = crypto.createSign("RSA-SHA256")
      .update(`${header}.${payload}`)
      .sign(SA.key, "base64url");

    const jwt  = `${header}.${payload}.${sig}`;
    const body = `grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=${jwt}`;

    const req = https.request({
      hostname: "oauth2.googleapis.com",
      path: "/token",
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "Content-Length": Buffer.byteLength(body),
      },
    }, (res) => {
      let raw = "";
      res.on("data", c => raw += c);
      res.on("end", () => {
        try {
          const j = JSON.parse(raw);
          if (!j.access_token) return reject(new Error("Token SA invalido: " + raw));
          _saToken  = j.access_token;
          _saExpiry = now + 3600;
          console.log("[SA] Token obtido com sucesso");
          resolve(_saToken);
        } catch (e) { reject(e); }
      });
    });
    req.on("error", reject);
    req.write(body);
    req.end();
  });
}

// Retorna um stream do arquivo do Drive (sem salvar em disco)
function getDriveStream(fileId) {
  return new Promise(async (resolve, reject) => {
    try {
      const token = await getSAToken();
      console.log(`[DRIVE] Abrindo stream para ${fileId}...`);

      const req = https.request(`https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`, {
        method: "GET",
        headers: { "Authorization": `Bearer ${token}` },
      }, (res) => {
        console.log(`[DRIVE] Status: ${res.statusCode}`);
        if (res.statusCode === 401) { res.resume(); return reject(new Error("401 - Compartilhe o arquivo com: " + SA.email)); }
        if (res.statusCode === 403) { res.resume(); return reject(new Error("403 - Sem permissao no arquivo " + fileId)); }
        if (res.statusCode !== 200) { res.resume(); return reject(new Error(`HTTP ${res.statusCode}`)); }
        resolve(res); // retorna o stream diretamente
      });

      req.on("error", reject);
      req.setTimeout(300000, () => { req.destroy(); reject(new Error("Timeout 5min")); });
      req.end();
    } catch (e) { reject(e); }
  });
}

// ══════════════════════════════════════════════
//  CLIENTE
// ══════════════════════════════════════════════
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
  ],
  partials: [Partials.Channel],
});

const ticketData      = {};   // channelId → { userId, gameName, driveId, screenshotNotified }
const inactivityTimers = {};  // channelId → timeout

// ══════════════════════════════════════════════
//  READY
// ══════════════════════════════════════════════
client.once("ready", async () => {
  console.log(`[OK] Online como ${client.user.tag}`);
  await sendPanel();
});

// ══════════════════════════════════════════════
//  PAINEL
// ══════════════════════════════════════════════
async function sendPanel() {
  const guild   = client.guilds.cache.get(CONFIG.GUILD_ID);
  const channel = guild?.channels.cache.get(CONFIG.PANEL_CHANNEL_ID);
  if (!channel) return console.error("[ERRO] Canal do painel não encontrado");

  // Remove mensagens antigas do bot
  const old = await channel.messages.fetch({ limit: 10 });
  for (const m of old.values()) {
    if (m.author.id === client.user.id) await m.delete().catch(() => {});
  }

  const embed = new EmbedBuilder()
    .setTitle("THE EMPIRE • STEAM DIVISION")
    .setDescription("Welcome to the **Steam Vault**.\nPlease select a title from the dropdown menu to initiate a request.")
    .addFields(
      { name: "Network Status",      value: `Active Keys: **${GAMES.length}**\nHosted Titles: **${GAMES.length}**`, inline: true },
      { name: "Availability Legend", value: "🟢 Optimal Stock (≥10)\n🟡 Low Stock (<10)\n🔴 Depleted / Wait", inline: true },
      { name: "Operational Protocol", value: "**Lifespan:** Tickets expire after 20 minutes of inactivity.\n**Security:** Malicious use or spam triggers an automatic permanent ban." }
    )
    .setColor(0x2b2d31)
    .setFooter({ text: "The Empire • Free Panel" });

  // Divide em chunks de 25 (limite do Discord)
  const rows = [];
  for (let i = 0; i < GAMES.length; i += 25) {
    const chunk = GAMES.slice(i, i + 25);
    const select = new StringSelectMenuBuilder()
      .setCustomId(`game_${i}`)
      .setPlaceholder(`Select a game (${i + 1}–${i + chunk.length})`)
      .addOptions(chunk.map(g => new StringSelectMenuOptionBuilder().setLabel(g.name).setValue(g.name)));
    rows.push(new ActionRowBuilder().addComponents(select));
  }

  await channel.send({ embeds: [embed], components: rows });
  console.log("[OK] Painel enviado");
}

// ══════════════════════════════════════════════
//  INTERAÇÕES
// ══════════════════════════════════════════════
client.on("interactionCreate", async (interaction) => {
  try {
    if (interaction.isStringSelectMenu() && interaction.customId.startsWith("game_")) {
      return await openTicket(interaction);
    }
    if (!interaction.isButton()) return;

    const id = interaction.customId;
    if (id === "approve")      return await handleApprove(interaction);
    if (id === "disapprove")   return await handleDisapprove(interaction);
    if (id === "itworked")     return await handleItWorked(interaction);
    if (id === "notworking")   return await handleNotWorking(interaction);
    if (id === "closeticket")  return await handleCloseTicket(interaction);
  } catch (err) {
    console.error("[ERRO]", err);
    if (!interaction.replied && !interaction.deferred)
      await interaction.reply({ content: "Erro interno. Tente novamente.", ephemeral: true });
  }
});

// ══════════════════════════════════════════════
//  ABRIR TICKET
// ══════════════════════════════════════════════
async function openTicket(interaction) {
  const gameName = interaction.values[0];
  const game = GAMES.find(g => g.name === gameName);
  if (!game) return interaction.reply({ content: "Jogo não encontrado.", ephemeral: true });

  const { guild, member } = interaction;
  const slug = toSlug(gameName);
  const userSlug = member.user.username.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 10);
  const channelName = `ticket-${slug}-${userSlug}`;

  // Verifica ticket duplicado
  const exists = guild.channels.cache.find(c => c.name === channelName && c.type === ChannelType.GuildText);
  if (exists) return interaction.reply({ content: `Você já tem um ticket aberto: ${exists}`, ephemeral: true });

  const ticketChannel = await guild.channels.create({
    name: channelName,
    type: ChannelType.GuildText,
    parent: CONFIG.TICKET_CATEGORY_ID,
    permissionOverwrites: [
      { id: guild.id,             deny:  [PermissionFlagsBits.ViewChannel] },
      { id: member.id,            allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.AttachFiles] },
      { id: CONFIG.STAFF_ROLE_ID, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ManageMessages] },
    ],
  });

  ticketData[ticketChannel.id] = { userId: member.id, gameName, driveId: game.driveId, screenshotNotified: false };
  resetTimer(ticketChannel);

  await interaction.reply({ content: `Ticket criado: ${ticketChannel}`, ephemeral: true });

  const embed = new EmbedBuilder()
    .setTitle(`${gameName.toUpperCase()} ACTIVATION REQUEST`)
    .setDescription(`👋 **Welcome, ${member}!**\n\n*Please provide the requested information within **20 minutes**, otherwise the ticket may be automatically closed.*`)
    .addFields(
      { name: "📸 REQUIRED SCREENSHOTS", value: "- Game folder\n- Game folder size\n- Windows Update Blocker *(Running status)*" },
      { name: "🔧 WINDOWS UPDATE BLOCKER (REQUIRED)", value: "Download: [Plugin link](https://www.sordum.org/9470/)" },
      { name: "⚠️ IMPORTANT", value: "Missing information or screenshots may result in delays or a timeout.\n*Please wait patiently. A staff member will assist you as soon as possible.*" }
    )
    .setColor(0x5865f2);

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId("closeticket").setLabel("Close Ticket").setStyle(ButtonStyle.Danger)
  );

  await ticketChannel.send({ content: `${member}`, embeds: [embed], components: [row] });
}

// ══════════════════════════════════════════════
//  DETECTAR SCREENSHOTS
// ══════════════════════════════════════════════
client.on("messageCreate", async (msg) => {
  if (msg.author.bot) return;
  const data = ticketData[msg.channelId];
  if (!data) return;

  // Reinicia timer de inatividade
  const ch = msg.guild?.channels.cache.get(msg.channelId);
  if (ch) resetTimer(ch);

  // Só notifica staff uma vez por ciclo
  if (msg.author.id !== data.userId || msg.attachments.size === 0 || data.screenshotNotified) return;
  data.screenshotNotified = true;

  const embed = new EmbedBuilder()
    .setTitle("Verification Requirements")
    .setDescription(
      `Screenshots received from <@${data.userId}>.\n\n` +
      `👍 Please wait for <@&${CONFIG.STAFF_ROLE_ID}> to assist you with your token. ⏳\n\n` +
      `❌ Spamming may result in ticket closure.`
    )
    .addFields({ name: "Game", value: data.gameName })
    .setColor(0xffa500);

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId("approve").setLabel("Approve ✅").setStyle(ButtonStyle.Success),
    new ButtonBuilder().setCustomId("disapprove").setLabel("Disapprove ❌").setStyle(ButtonStyle.Danger)
  );

  await msg.channel.send({ content: `<@&${CONFIG.STAFF_ROLE_ID}>`, embeds: [embed], components: [row] });
});

// ══════════════════════════════════════════════
//  APROVAR
// ══════════════════════════════════════════════
async function handleApprove(interaction) {
  if (!interaction.member.roles.cache.has(CONFIG.STAFF_ROLE_ID))
    return interaction.reply({ content: "Sem permissão.", ephemeral: true });

  const data = ticketData[interaction.channelId];
  if (!data) return interaction.reply({ content: "Ticket não encontrado.", ephemeral: true });

  await interaction.deferUpdate();

  await interaction.channel.send({
    embeds: [new EmbedBuilder()
      .setTitle("Screenshots Verified ✅")
      .setDescription(
        "Your screenshots look great! Everything checks out.\n\n" +
        `👍 Please wait for <@&${CONFIG.STAFF_ROLE_ID}> to assist you with your token. ⏳\n\n` +
        "❌ Spamming may result in ticket closure.\nThank you for your patience! 🙂"
      )
      .setColor(0x57f287)
    ]
  });

  await sendToken(interaction.channel, data);
}

// ══════════════════════════════════════════════
//  REPROVAR
// ══════════════════════════════════════════════
async function handleDisapprove(interaction) {
  if (!interaction.member.roles.cache.has(CONFIG.STAFF_ROLE_ID))
    return interaction.reply({ content: "Sem permissão.", ephemeral: true });

  const data = ticketData[interaction.channelId];
  if (!data) return;

  await interaction.deferUpdate();
  data.screenshotNotified = false; // Permite nova tentativa

  await interaction.channel.send({
    content: `<@${data.userId}>`,
    embeds: [new EmbedBuilder()
      .setTitle("Screenshots Rejected ❌")
      .setDescription(
        "Your screenshots did not meet the requirements.\n\nPlease re-read the instructions and try again.\n\n" +
        "Required:\n- Game folder screenshot\n- Game folder size screenshot\n- Windows Update Blocker running status"
      )
      .setColor(0xed4245)
    ]
  });
}

// ══════════════════════════════════════════════
//  ENVIAR TOKEN (baixa do Drive sem axios)
// ══════════════════════════════════════════════
async function sendToken(channel, data) {
  try {
    await channel.send("⏳ Generating your token, please wait...");

    const token = await getSAToken();

    // Checa tamanho do arquivo
    const metaReq = await new Promise((resolve, reject) => {
      const req = https.request(
        `https://www.googleapis.com/drive/v3/files/${data.driveId}?fields=size`,
        { headers: { "Authorization": `Bearer ${token}` } },
        (res) => {
          let raw = "";
          res.on("data", c => raw += c);
          res.on("end", () => {
            try { resolve(JSON.parse(raw)); } catch(e) { reject(e); }
          });
        }
      );
      req.on("error", reject);
      req.end();
    });

    const fileSize = parseInt(metaReq.size || "0");
    const DISCORD_LIMIT = 24 * 1024 * 1024; // 24MB
    console.log(`[DRIVE] Tamanho: ${(fileSize/1024/1024).toFixed(1)}MB`);

    const embed = new EmbedBuilder()
      .setTitle("Token Received!")
      .setColor(0x57f287)
      .setFooter({ text: `Game: ${data.gameName}` });

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId("itworked").setLabel("It worked! ✅").setStyle(ButtonStyle.Success),
      new ButtonBuilder().setCustomId("notworking").setLabel("Not working ❌").setStyle(ButtonStyle.Danger)
    );

    const steps =
      "**Follow these steps carefully:**\n\n" +
      "**Step 1:** Make sure your antivirus is **disabled or set to allow the game folder** before proceeding.\n\n" +
      "**Step 2:** Extract the contents of the zip file into your game's root folder (where the .exe is).\n\n" +
      "**Step 3:** Run the game's main executable **as Administrator**.\n\n" +
      "**Step 4:** If the game launches successfully, click **It worked** below.\n" +
      "If you encounter any issues, click **Not working** and describe the problem.\n\n" +
      "**IMPORTANT:** *Do not share the token file with anyone.*";

    if (fileSize <= DISCORD_LIMIT) {
      // Arquivo pequeno — envia direto pelo Discord via stream
      const driveStream = await getDriveStream(data.driveId);
      const fileName = `${toSlug(data.gameName)}_token.zip`;
      embed.setDescription(steps);
      await channel.send({
        content: `<@${data.userId}> Ticket successfully extracted!`,
        files: [{ attachment: driveStream, name: fileName }],
        embeds: [embed],
        components: [row],
      });
    } else {
      // Arquivo grande — servidor HTTP do Railway faz o proxy
      const RAILWAY_URL = process.env.RAILWAY_PUBLIC_DOMAIN
        ? `https://${process.env.RAILWAY_PUBLIC_DOMAIN}`
        : process.env.PUBLIC_URL || "http://localhost:3000";

      const downloadLink = `${RAILWAY_URL}/download/${data.driveId}/${toSlug(data.gameName)}.zip`;

      embed.setDescription(
        "**Follow these steps carefully:**\n\n" +
        "**Step 1:** Make sure your antivirus is **disabled or set to allow the game folder** before proceeding.\n\n" +
        `**Step 2:** [**Click here to download your token**](${downloadLink}) and extract into your game's root folder (where the .exe is).\n\n` +
        "**Step 3:** Run the game's main executable **as Administrator**.\n\n" +
        "**Step 4:** If the game launches successfully, click **It worked** below.\n" +
        "If you encounter any issues, click **Not working** and describe the problem.\n\n" +
        "**IMPORTANT:** *Do not share this link with anyone.*"
      );

      await channel.send({
        content: `<@${data.userId}> Ticket successfully extracted!`,
        embeds: [embed],
        components: [row],
      });
    }

    console.log("[OK] Token enviado: " + data.gameName);
  } catch (err) {
    console.error("[ERRO] sendToken:", err.message);
    await channel.send("❌ Failed to generate token. Error: " + err.message);
  }
}

// ══════════════════════════════════════════════
//  IT WORKED
// ══════════════════════════════════════════════
async function handleItWorked(interaction) {
  const data = ticketData[interaction.channelId];
  if (!data) return;
  if (interaction.user.id !== data.userId)
    return interaction.reply({ content: "Apenas o dono do ticket pode confirmar.", ephemeral: true });

  await interaction.deferUpdate();
  await interaction.channel.send({
    embeds: [new EmbedBuilder()
      .setTitle("Activation Successful! 🎮")
      .setDescription(`Thank you, <@${data.userId}>!\n\nEnjoy **${data.gameName}**!\n\nThis ticket will close in 5 seconds.`)
      .setColor(0x57f287)
    ]
  });
  setTimeout(() => deleteChannel(interaction.channel), 5000);
}

// ══════════════════════════════════════════════
//  NOT WORKING
// ══════════════════════════════════════════════
async function handleNotWorking(interaction) {
  const data = ticketData[interaction.channelId];
  if (!data) return;
  if (interaction.user.id !== data.userId)
    return interaction.reply({ content: "Apenas o dono do ticket pode reportar.", ephemeral: true });

  await interaction.reply({
    content: `<@${data.userId}> Please describe your issue and <@&${CONFIG.STAFF_ROLE_ID}> will assist you shortly.`,
  });
}

// ══════════════════════════════════════════════
//  FECHAR TICKET
// ══════════════════════════════════════════════
async function handleCloseTicket(interaction) {
  const data    = ticketData[interaction.channelId];
  const isOwner = data && interaction.user.id === data.userId;
  const isStaff = interaction.member.roles.cache.has(CONFIG.STAFF_ROLE_ID);

  if (!isOwner && !isStaff)
    return interaction.reply({ content: "Sem permissão para fechar este ticket.", ephemeral: true });

  await interaction.reply("Closing ticket in 3 seconds...");
  setTimeout(() => deleteChannel(interaction.channel), 3000);
}

// ══════════════════════════════════════════════
//  TIMER & DELETE
// ══════════════════════════════════════════════
function resetTimer(channel) {
  clearTimeout(inactivityTimers[channel.id]);
  inactivityTimers[channel.id] = setTimeout(async () => {
    const data = ticketData[channel.id];
    if (data) await channel.send(`⏰ Ticket closed due to inactivity. <@${data.userId}>`).catch(() => {});
    await deleteChannel(channel);
  }, 20 * 60 * 1000);
}

async function deleteChannel(channel) {
  clearTimeout(inactivityTimers[channel.id]);
  delete ticketData[channel.id];
  delete inactivityTimers[channel.id];
  await channel.delete().catch(err => console.error("[ERRO] Delete:", err));
}

// ══════════════════════════════════════════════
//  SERVIDOR HTTP — proxy de download sem expor Drive
// ══════════════════════════════════════════════
const PORT = process.env.PORT || 3000;

http.createServer(async (req, res) => {
  // Rota: /download/FILE_ID/nome.zip
  const match = req.url.match(/^\/download\/([^/]+)\/(.+)$/);
  if (!match) {
    res.writeHead(404);
    return res.end("Not found");
  }

  const fileId   = match[1];
  const fileName = match[2];

  try {
    const token = await getSAToken();
    const driveReq = https.request(
      `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`,
      { headers: { "Authorization": `Bearer ${token}` } },
      (driveRes) => {
        if (driveRes.statusCode !== 200) {
          res.writeHead(driveRes.statusCode);
          return res.end("Drive error: " + driveRes.statusCode);
        }
        res.writeHead(200, {
          "Content-Type": "application/zip",
          "Content-Disposition": `attachment; filename="${fileName}"`,
          "Content-Length": driveRes.headers["content-length"] || "",
        });
        driveRes.pipe(res);
      }
    );
    driveReq.on("error", (err) => {
      res.writeHead(500);
      res.end("Erro: " + err.message);
    });
    driveReq.setTimeout(300000, () => { driveReq.destroy(); });
    driveReq.end();
  } catch (err) {
    res.writeHead(500);
    res.end("Erro: " + err.message);
  }
}).listen(PORT, () => console.log(`[HTTP] Servidor rodando na porta ${PORT}`));

// ══════════════════════════════════════════════
//  START
// ══════════════════════════════════════════════
client.login(CONFIG.TOKEN);

// ══════════════════════════════════════════════
//  ANTI-CRASH — evita que o bot caia por erros
// ══════════════════════════════════════════════
process.on("unhandledRejection", (reason, promise) => {
  console.error("[ANTI-CRASH] unhandledRejection:", reason);
});

process.on("uncaughtException", (err) => {
  console.error("[ANTI-CRASH] uncaughtException:", err);
});

client.on("error", (err) => {
  console.error("[DISCORD] Erro no cliente:", err);
});

client.on("warn", (info) => {
  console.warn("[DISCORD] Aviso:", info);
});

client.on("disconnect", () => {
  console.warn("[DISCORD] Bot desconectado, reconectando...");
  client.login(CONFIG.TOKEN).catch(err => console.error("[DISCORD] Erro ao reconectar:", err));
});
