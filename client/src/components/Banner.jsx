import { SHOP } from '../config.js';
import '../banner.css';

function link(b) {
  if (b.cta === 'call') return { href: `tel:+91${SHOP.phone}` };
  if (b.cta === 'whatsapp') {
    return {
      href: `https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(b.message || 'नमस्ते')}`,
      target: '_blank',
      rel: 'noreferrer',
    };
  }
  return { href: b.href || '#' };
}

export default function Banner({ item }) {
  if (!item) return null;
  return (
    <section className={`banner banner-${item.theme || 'navy'}`} aria-label={item.title}>
      <div className="banner-inner">
        {item.image && <img src={item.image} alt="" width="110" height="110" loading="lazy" />}
        <div className="banner-text">
          {item.tag && <span className="banner-tag">{item.tag}</span>}
          <h2>{item.title}</h2>
          {item.text && <p>{item.text}</p>}
        </div>
        <a className="btn banner-btn" {...link(item)}>{item.button}</a>
      </div>
    </section>
  );
}
