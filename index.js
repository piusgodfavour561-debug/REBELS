require('dotenv').config();
const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const OpenAI = require('openai');

const clientOpenAI = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const BOT_NAME = "REBELS";

const client = new Client({
  authStrategy: new LocalAuth(),
  puppeteer: { headless: true, args: ['--no-sandbox', '--disable-setuid-sandbox'] }
});

client.on('qr', (qr) => {
  console.log('Scan this QR for WhatsApp:');
  qrcode.generate(qr, { small: true });
});

client.on('ready', () => {
  console.log('✅ REBELS Bot Ready! Private + Group');
});

client.on('message', async (msg) => {
  if (msg.from === 'status@broadcast') return;

  const chat = await msg.getChat();
  const isGroup = chat.isGroup;
  const body = msg.body.trim();

  let question = "";

  if (isGroup) {
    const lowerBody = body.toLowerCase();
    if (lowerBody.startsWith('rebels,') || lowerBody.startsWith('rebels ') || lowerBody.startsWith('!ai ')) {
      question = body.replace(/^(rebels,|rebels|!ai)\s*/i, '');
    } else {
      return;
    }
  } else {
    if (body.startsWith('!')) return;
    question = body;
  }

  if (!question) return;

  try {
    const response = await clientOpenAI.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: "Your name is REBELS. You are the Rebels Clan AI assistant. Reply naturally in English or Pidgin according to user language. Keep answers short and fun." },
        { role: "user", content: question }
      ]
    });
    const answer = response.choices[0].message.content;
    msg.reply(answer);
  } catch (e) {
    console.log("ERROR:", e);
    msg.reply("❌ AI response problem. Try again.");
  }
});

client.initialize();
