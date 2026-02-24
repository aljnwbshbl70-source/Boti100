const { default: makeWASocket, useMultiFileAuthState } = require('@whiskeysockets/baileys');

async function startBot() {
    const { state, saveCreds } = await useMultiFileAuthState('auth_info');
    const sock = makeWASocket({ auth: state, printQRInTerminal: true });

    sock.ev.on('creds.update', saveCreds);

    sock.ev.on('messages.upsert', async m => {
        const msg = m.messages[0];
        if (!msg.message || msg.key.fromMe) return;

        const text = msg.message.conversation || msg.message.extendedTextMessage?.text || "";
        const chatId = msg.key.remoteJid;

        // 1. نظام صيد الفائزين من رسائل الفعاليات
        if (text.includes("الفـ") && text.includes("🏆:")) {
            const winnerName = text.match(/▕(.*?)↬/)?.[1];
            if (winnerName) {
                // هنا نضع التفاعل بالقلب ❤️‍🩹
                await sock.sendMessage(chatId, { react: { text: "❤️‍🩹", key: msg.key } });
                console.log(`تم حفظ الفائز: ${winnerName}`);
                // ملاحظة: هنا سنضيف لاحقاً نظام الحفظ في قاعدة بيانات مجانية (Database)
            }
        }

        // 2. نظام قراءة النتائج النهائية (المنشن)
        if (text.includes("إعلان نتائج فعالية")) {
            const mentions = text.match(/@\d+/g); // لصيد المنشن
            const names = text.match(/【(.*?)】/g); // لصيد الألقاب
            await sock.sendMessage(chatId, { react: { text: "✅", key: msg.key } });
        }
    });
}

startBot();
                                              
