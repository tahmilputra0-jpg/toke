// asci.js — semua ASCII art & teks console, dipanggil dari v10.js
module.exports = {
    // ASCII art ditampilkan saat token VALID (buyer sejati)
    ASCII_BUYER: `
⠀⠀⠀⠀⠀⠀⠀⠀⢀⠄⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀
⠀⠀⠀⠀⠀⠀⠠⠋⠀⠀⠀⠀⠀⠀⡆⠀⠀⠀⠀⡄⠀
⠀⠀⠀⠀⢀⠊⠀⠀⠀⠀⠀⠀⠀⣝⠀⠀⠀⠀⠀⠧⠀
⠀⠀⠀⡀⠂⠀⠀⠀⠀⠀⠀⠠⢃⠄⠀⠀⡇⠀⠀⠡⠀
⠀⠀⡐⠀⠀⠀⠀⠀⠀⠀⠔⠁⡌⠀⠀⢰⠋⠁⠀⠀⡇
⠀⡊⠀⠀⠀⠀⢀⠠⠂⠁⠀⠀⠅⠀⠀⡁⠀⠀⠀⡜⠀
⢠⠉⠓⠂⡔⠉⠀⠀⠀⠀⠀⠀⢣⣀⣀⡠⠜⠉⠀⠀⠀
⠸⡀⡐⠁⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀
⠀⠉⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀
`,

    // ASCII art ditampilkan saat token INVALID
    ASCII_APOPPISH: `
𝘼𝙋𝙊𝙋𝙋𝙄𝙎𝙃 𝘾𝙍𝘼𝙎𝙃𝙀𝙍 
⠀⠀⠀⠀⠀⠀⠀⢀⡤⠤⣄⠀⠀⠀⠀⠀⠀⠀
⠀⠀⠀⠀⠀⠀⠀⣾⠀⠀⢸⡇⠀⠀⠀⠀⠀⠀
⠀⠀⠀⠀⠀⠀⠀⡏⠀⠀⢸⡇⠀⠀⠀⠀⠀⠀
⠀⠀⠀⠀⠀⠀⠀⡇⠀⠀⢸⡇⠀⠀⠀⠀⠀⠀
⠀⠀⠀⠀⠀⠀⢸⡇⠀⠀⢸⡇⠀⠀⠀⠀⠀⠀
⠀⠀⠀⢀⡾⠋⠻⡇⠀⠀⢸⣧⣀⡀⠀⠀⠀⠀
⠀⠀⢀⣾⠁⠀⠀⡇⠀⠀⢸⠁⠀⢹⣀⠀⠀⠀
⢀⡴⠋⡟⠀⠀⢠⡇⠀⠀⢸⠀⠀⠀⡇⠉⢆⠀
⡎⠀⠀⡇⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢻⠀⠈⣆
⢷⡀⠀⠁⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢸
⠀⠻⣦⡀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢀⣾
⠀⠀⠈⠻⣄⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣠⠞⠁
⠀⠀⠀⠀⠈⣷⠀⠀⠀⠀⠀⠀⠀⠀⢰⠋⠀⠀
⠀⠀⠀⠀⠀⣿⠀⠀⠀⠀⠀⠀⠀⠀⡏⠀⠀⠀
⠀⠀⠀⠀⠀⠛⠒⠒⠒⠒⠒⠒⠒⠚⠃⠀⠀⠀
`,

    // Teks console saat bot start
    BANNER_START: (botName, signature, version, dev) => `
  DEVELOPER : ${dev}
  SIGNATURE : ${signature}
  VERSION   : ${version}
  BOT       : ${botName}
`,

    // Teks console saat token valid
    MSG_VALID: "  ✅TOKEN TERVERIVIKASI - Buyer Sejati ini\n",

    // Teks console saat token invalid
    MSG_INVALID: "  🚫 TOKEN TIDAK TERDAFTAR\n",

    // Teks console saat WhatsApp connected
    MSG_WA_CONNECTED: "\n╭──────────────────────╮\n│  WHATSAPP CONNECTED\n╰──────────────────────╯\n",

    // Teks console saat WhatsApp disconnect
    MSG_WA_DISCONNECTED: "\n╭──────────────────────╮\n│ WHATSAPP DISCONNECTED\n╰──────────────────────╯\n",

    // Teks console saat reconnect
    MSG_RECONNECTING: "\n╭──────────────────────╮\n│ RECONNECTING AGAIN\n╰──────────────────────╯\n",

    // Teks footer sukses kirim bug
    MSG_BUG_SUCCESS: "Succes Send Bug By Takashi"
};