import 'dotenv/config';
import express from 'express';
import { Telegraf } from 'telegraf';

const { BOT_TOKEN, WEBAPP_URL, PORT=3000 } = process.env;
const bot = new Telegraf(BOT_TOKEN);

bot.start((ctx) => {
  return ctx.reply('Запускаем мини-приложение 👇', {
    reply_markup: {
      keyboard: [[{
        text: 'Открыть шкалу',
        web_app: { url: WEBAPP_URL }
      }]],
      resize_keyboard: true
    }
  });
});

bot.on('message', async (ctx) => {
  const data = ctx.message?.web_app_data?.data;
  if (!data) return;
  try {
    const payload = JSON.parse(data);
    if (payload.type === 'deal') {
      const amount = Number(payload.amount || 0);
      const total  = Number(payload.monthly_sum || 0);
      await ctx.reply(
        `Зачли: ${amount.toLocaleString('ru-RU')} ✅\nИтого за месяц: ${total.toLocaleString('ru-RU')}`
      );
    }
  } catch(e) { console.error(e); }
});

const app = express();
app.get('/', (_,res)=>res.send('Bot is alive'));
app.listen(PORT, ()=>console.log('HTTP on', PORT));

bot.launch().then(()=>console.log('Bot started'));
process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
