import { SHOP } from './config.js';

// Banner badalna ho to sirf yahan likho. theme: navy | yellow | steel | red
// cta: 'whatsapp' (message ke saath), 'call', ya 'link' (href ke saath).
export const BANNERS = [
  {
    theme: 'navy',
    tag: 'सर्विस + धुलाई',
    title: 'बाइक की पूरी सर्विस, उचित मूल्य पर',
    text: 'हर तरह की मोटर साइकिल का सर्विस एवं धुलाई।',
    button: 'WhatsApp पर बुक करें',
    cta: 'whatsapp',
    message: 'नमस्ते, मुझे अपनी बाइक की सर्विस करवानी है।',
    image: '/gallery/bike-1.jpg',
  },
  {
    theme: 'yellow',
    tag: 'इंजन ऑयल',
    title: 'समय पर ऑयल बदलवाएँ, इंजन रखें दुरुस्त',
    text: '10W-30 और 20W-40 इंजन ऑयल, ऑयल फ़िल्टर के साथ।',
    button: 'कॉल करें',
    cta: 'call',
    image: '/gallery/filter.jpg',
  },
  {
    theme: 'steel',
    tag: 'ब्रेक · चेन · बैटरी',
    title: 'ज़रूरी पार्ट्स दुकान पर ही मिलेंगे',
    text: 'ब्रेक पैड, चेन-स्प्रोकेट, बैटरी, बल्ब और केबल।',
    button: 'पार्ट्स देखें',
    cta: 'link',
    href: '#parts',
    image: '/gallery/chain-sprocket.jpg',
  },
  {
    theme: 'red',
    tag: 'आज ही आइए',
    title: 'अपनी बाइक लाइए, बाकी हम संभाल लेंगे',
    text: `दुकान खुलने का समय: ${SHOP.hours}`,
    button: 'दुकान का पता',
    cta: 'link',
    href: '#visit',
  },
];
