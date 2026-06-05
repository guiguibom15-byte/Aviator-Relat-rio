const puppeteer = require('puppeteer');
const axios = require('axios');

// 🔴 CONFIGURAÇÕES DO SEU TELEGRAM (Troque pelos seus dados)
const TELEGRAM_TOKEN = "8778622244:AAF7iDOZQ6szXAF2w9Ju-LxfnIOlFlCVqqU";
const TELEGRAM_CHAT_ID = "6948144637";
const URL_JOGO = "https://game.p-j-0-h.com/aviator/index.html?user=3120613671&token=v1%7ERjrYI7BefHRZy31WnXq34r26hKNhOccp09hWIrsaLO864KpQ77o5vdOTmipSG0BZcDoSaDkeOjIupLGa1_dnt3C9Hw-4s&lang=pt&currency=BRL&operator=zf948fxfxinr&return_url=https%3A%2F%2Fuoogoal.com%2Flaunch&ws=api.p-j-0-h.com%2Fparties%2Fmain%2Faviator&apihost=p-j-0-h.com&gid=1&tid=4377517&uid=4-1dIyuoNtnBdepxIhfRPcgEOVBBh5Iz04JKvF_3Iwf0Kff3GvFI_71K2XzV4WYENZtjEJ7LUc4mO8S-sRyABGfCttwo_iaZXzDTGAyriltpTX74RQPZyu_wHUCgZPRTwIDje4iCPKV7Eahd3W-Ydl2Y4YKJItttuKEfjEcuTmvcU30tu62P7OHEFzYvw68ajYNIq12KfyLZi8HVXzRQi5QO8A1w&x-tid=4377517&gdid=6770&vv=2bed654";

async function iniciarBot() {
    const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] });
    const page = await browser.newPage();
    await page.goto(URL_JOGO);
    console.log("🤖 Robô monitorando e preparando relatórios para o Telegram...");

    let ultimaVelaSalva = "";
    let relatorioHora = [];

    // Captura as velas a cada 1.5 segundos
    setInterval(async () => {
        try {
            const dados = await page.evaluate(() => {
                const el = document.querySelector('.payouts-block .payout, .stats-list .bubble');
                return el ? el.innerText.trim() : null;
            });

            if (dados && dados !== ultimaVelaSalva) {
                ultimaVelaSalva = dados;
                const valor = parseFloat(dados.replace('x', ''));
                const hora = new Date().toLocaleTimeString('pt-BR', { timeZone: 'America/Sao_Paulo' });
                
                relatorioHora.push({ vela: valor, hora: hora });
                console.log(`Registrado: ${valor}x às ${hora}`);
            }
        } catch (e) {}
    }, 1500);

    // Checa a cada minuto se o relógio bateu 00 minutos (Hora Cheia)
    setInterval(async () => {
        const agora = new Date();
        if (agora.getMinutes() === 0 && relatorioHora.length > 0) {
            let msg = `📊 *Relatório das ${agora.getHours()}:00*\n\n`;
            
            relatorioHora.forEach(item => {
                let emoji = item.vela >= 10.0 ? "💖" : (item.vela >= 2.0 ? "🟣" : "🔵");
                msg += `${emoji} *${item.vela.toFixed(2)}x* ➔ 🕒 ${item.hora}\n`;
            });

            try {
                await axios.post(`https://api.telegram.org/bot${TELEGRAM_TOKEN}/sendMessage`, {
                    chat_id: TELEGRAM_CHAT_ID,
                    text: msg,
                    parse_mode: 'Markdown'
                });
                relatorioHora = []; // Limpa para a próxima hora
            } catch (err) {}
        }
    }, 60000);
}
iniciarBot();
