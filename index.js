const TelegramBot = require("node-telegram-bot-api");
const fs = require("fs");

const TOKEN = ""; // 🔴 tokenni qo‘y
const ADMIN_ID = 434636; // 🔴 o‘z IDingni qo‘y

const bot = new TelegramBot(TOKEN, { polling: true });

// 📂 DB
let movies = {};
try {
  movies = JSON.parse(fs.readFileSync("movies.json"));
} catch {
  movies = {};
}

let lastVideo = null;

// 🎥 VIDEO QABUL (ADMIN)
bot.on("video", (msg) => {
  if (msg.from.id !== ADMIN_ID) return;

  lastVideo = msg.video.file_id;

  console.log("\n🎬 VIDEO KELDI");
  console.log("FILE ID:", lastVideo);
  console.log("👉 Endi yozing: /set 12 | Kino nomi | Info");
});

// 🔢 SAQLASH
bot.onText(/\/set (.+)/, (msg, match) => {
  if (msg.from.id !== ADMIN_ID) return;

  if (!lastVideo) {
    return bot.sendMessage(msg.chat.id, "❌ Avval video yuboring");
  }

  const parts = match[1].split("|").map(i => i.trim());

  const id = parts[0];
  const title = parts[1] || "Nomsiz";

  // 🔥 QOLGAN HAMMASINI BIRGA OLADI (multi-line)
  const desc = parts.slice(2).join("\n") || "Izoh yo‘q";

  movies[id] = {
    file_id: lastVideo,
    title,
    desc,
  };

  fs.writeFileSync("movies.json", JSON.stringify(movies, null, 2));

  bot.sendMessage(msg.chat.id, `✅ Saqlandi!\nID: ${id}`);

  lastVideo = null;
});

// 🚀 START
bot.onText(/\/start/, (msg) => {
  bot.sendMessage(
    msg.chat.id,
    "🎬 Movie Tube\n\nKino kodini yuboring (masalan: 12)"
  );
});

// 🎬 USER
bot.on("message", (msg) => {
  const chatId = msg.chat.id;
  const text = msg.text;

  if (!text) return;
  if (text.startsWith("/")) return;

  const movie = movies[text];

  if (!movie) {
    return bot.sendMessage(chatId, "❌ Kino topilmadi");
  }

  const caption = `
🎬 ${movie.title}

${movie.desc}
`;

  bot.sendVideo(chatId, movie.file_id, {
    caption,
    supports_streaming: true,
  });
});