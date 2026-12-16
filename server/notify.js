const num = (v) => String(v || '').replace(/[^\d]/g, '');

export async function sendOwner(text) {
    const { OWNER_WHATSAPP, CALLMEBOT_KEY } = process.env;
    if (!OWNER_WHATSAPP || !CALLMEBOT_KEY) { console.warn('WhatsApp alert not configured'); return false; }
    const url = `https://api.callmebot.com/whatsapp.php?phone=${encodeURIComponent('+' + num(OWNER_WHATSAPP))}&text=${encodeURIComponent(text)}&apikey=${encodeURIComponent(CALLMEBOT_KEY)}`;
    try {
        const r = await fetch(url);
        if (!r.ok) console.error('WhatsApp alert failed, status', r.status);
        return r.ok;
    } catch (e) {
        console.error('WhatsApp alert failed:', e.message);
        return false;
    }
}

function supplierLink(part) {
    const s = num(process.env.SUPPLIER_WHATSAPP);
    if (!s) return '';
    const msg = `Garage Reorder Alert: ${part.name} stock low (${part.stock} left). Please send ${part.reorderQty} units.`;
    return `https://wa.me/${s}?text=${encodeURIComponent(msg)}`;
}

// Low hote hi ek baar alert; stock wapas upar jaye to reset.
export async function checkAndAlert(part) {
    const low = part.stock <= part.reorderLevel;
    if (low && !part.lowAlertSent) {
        const link = supplierLink(part);
        const text =
            `STOCK KAM HAI\n${part.name}: ${part.stock} bacha (alert level ${part.reorderLevel})\nMangwana hai: ${part.reorderQty} units` +
            (link ? `\n\nSupplier ko bhejne ke liye tap karo:\n${link}` : '');
        if (await sendOwner(text)) { part.lowAlertSent = true; await part.save(); }
    } else if (!low && part.lowAlertSent) {
        part.lowAlertSent = false;
        await part.save();
    }
}