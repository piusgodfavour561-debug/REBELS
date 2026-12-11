const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');

const client = new Client({
  authStrategy: new LocalAuth(),
  puppeteer: { headless: true, args: ['--no-sandbox', '--disable-setuid-sandbox'] }
});

client.on('qr', (qr) => {
  console.log('Scan this QR for WhatsApp:');
  qrcode.generate(qr, { small: true });
});

client.on('ready', () => {
  console.log('✅ REBELS AI Bot Ready! FREE - No Key');
});

async function getAIReply(question) {
  try {
    const prompt = encodeURIComponent(`Your name is REBELS. You are Rebels Clan AI assistant. Reply naturally in English or Pidgin. Keep answers short and fun. User: ${question}`);
    const res = await fetch(`https://text.pollinations.ai/${prompt}`);
    const text = await res.text();
    return text || "I hear you, try again.";
  } catch (e) {
    console.log("AI ERROR:", e);
    return "❌ AI response problem. Try again.";
  }
}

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
    } else { return; }
  } else {
    if (body.startsWith('!')) return;
    question = body;
  }

  if (!question) return;

  const answer = await getAIReply(question);
  msg.reply(answer);
});

client.initialize();
