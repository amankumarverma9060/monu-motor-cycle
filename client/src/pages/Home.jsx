import HeaderAccount from '../components/HeaderAccount.jsx';
import ReviewsSection from '../components/ReviewsSection.jsx';
import BookingForm from '../components/BookingForm.jsx';
import MapSection from '../components/MapSection.jsx';
import Banner from '../components/Banner.jsx';
import { BANNERS } from '../banners.js';
import { Link } from 'react-router-dom';
import { SHOP } from '../config.js';
import { GALLERY } from '../gallery.js';
import '../gallery.css';

const SERVICES = [
  ['सर्विसिंग', 'General service', 'हर तरह की मोटर साइकिल की पूरी सर्विस।'],
  ['धुलाई', 'Bike wash', 'पूरी बाइक की सफाई और धुलाई।'],
  ['इंजन ऑयल', 'Engine oil change', '10W-30 और 20W-40 ऑयल, ऑयल फ़िल्टर के साथ।'],
  ['ब्रेक', 'Brake work', 'फ्रंट डिस्क ब्रेक पैड और रियर ड्रम ब्रेक शू।'],
  ['चेन और स्प्रोकेट', 'Chain & sprocket', 'चेन क्लीन-लूब और स्प्रोकेट किट बदलना।'],
  ['क्लच और केबल', 'Clutch & cables', 'क्लच प्लेट सेट, क्लच और एक्सीलरेटर केबल।'],
  ['बैटरी और लाइट', 'Battery & lights', '12V बैटरी, हेडलाइट और इंडिकेटर बल्ब।'],
  ['कूलेंट और फ़िल्टर', 'Coolant & filters', 'कूलेंट, एयर फ़िल्टर और स्पार्क प्लग।'],
];

const waLink = `https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent('नमस्ते, मुझे अपनी बाइक की सर्विस करवानी है।')}`;

export default function Home() {
  return (
    <>
      <header className="top">
        <a className="top-name" href="#">{SHOP.nameHi} {SHOP.nameHi2}</a>
        <img className="top-logo" src="/mahadev.webp" alt="हर हर महादेव" width="64" height="64" />
        <nav className="top-right" aria-label="Main">
          <a className="top-link" href="#services">सेवाएँ</a>
          <a className="top-link" href="#parts">पार्ट्स</a>
          <a className="top-link" href="#visit">संपर्क</a>
          <HeaderAccount />
          <a className="top-link" href="#reviews">रिव्यू</a>

          <a className="btn btn-yellow" href={`tel:+91${SHOP.phone}`}>कॉल करें</a>
        </nav>
      </header>
      <main>
        <section className="hero">
          <div className="sign" role="img" aria-label={SHOP.nameEn}>
            <p className="sign-owner">प्रो. – {SHOP.owner} &nbsp; हर हर महादेव</p>
            <h1>
              <span className="sign-navy">{SHOP.nameHi}</span>
              <span className="sign-yellow">{SHOP.nameHi2}</span>
            </h1>
            <p className="sign-note">हमारे यहाँ सभी प्रकार के मोटर साइकिल का सर्विस एवं धुलाई उचित मूल्य पर किया जाता है।</p>
          </div>
          <div className="hero-actions">
            <a className="btn btn-navy" href={waLink} target="_blank" rel="noreferrer">WhatsApp पर सर्विस बुक करें</a>
            <a className="btn btn-outline" href="#services">हमारी सेवाएँ देखें</a>
          </div>
        </section>

        <Banner item={BANNERS[0]} />
        <section className="wrap about">
          <img src="/shop.jpg" alt="मोनू मोटर साइकिल सर्विस सेन्टर की दुकान, सामने इंजन ऑयल की बोतलें" width="450" height="600" loading="lazy" />
          <div>
            <h2>हमारी दुकान</h2>
            <p>यहाँ हर तरह की मोटर साइकिल की सर्विसिंग और धुलाई होती है। इंजन ऑयल, शॉक एब्ज़ॉर्बर ऑयल और ब्रेक-क्लच फ्लूइड दुकान पर ही मिल जाते हैं।</p>
            <a className="btn btn-navy" href={`tel:+91${SHOP.phone}`}>अभी कॉल करें</a>
          </div>
        </section>


        <Banner item={BANNERS[1]} />
        <section id="services" className="wrap">
          <h2>हमारी सेवाएँ</h2>
          <ul className="services">
            {SERVICES.map(([hi, en, desc]) => (
              <li key={en}>
                <h3>{hi}</h3>
                <span className="en">{en}</span>
                <p>{desc}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="parts" className="wrap">
          <ul className="gallery">
            {GALLERY.map((g) => (
              <li key={g.src}>
                <figure>
                  <img src={g.src} alt={g.label} loading="lazy" />
                  <figcaption>{g.label}</figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </section>


        <Banner item={BANNERS[2]} />
        <section className="wrap owner">
          <img src="/owner.jpg" alt={`${SHOP.owner}, प्रोपराइटर`} width="200" height="200" loading="lazy" />
          <div>
            <h2>हमारे मालिक</h2>
            <h3>{SHOP.owner}</h3>
            <p>प्रोपराइटर, {SHOP.nameHi} {SHOP.nameHi2}</p>
            <a className="btn btn-yellow" href={`tel:+91${SHOP.phone}`}>बात करें {SHOP.phone}</a>
          </div>
        </section>


        <BookingForm />
        <Banner item={BANNERS[3]} />
        <MapSection />
        <ReviewsSection />
        <section id="visit" className="wrap visit">
          <h2>दुकान पर आइए</h2>
          <dl>
            <dt>मालिक</dt><dd>{SHOP.owner}</dd>
            <dt>फ़ोन</dt><dd><a href={`tel:+91${SHOP.phone}`}>{SHOP.phone}</a></dd>
            <dt>समय</dt><dd>{SHOP.hours}</dd>
            <dt>पता</dt><dd>{SHOP.address}</dd>
          </dl>
        </section>
      </main>

      <footer className="foot">
        <div className="foot-grid">
          <div>
            <h3>{SHOP.nameHi} {SHOP.nameHi2}</h3>
            <p>सभी प्रकार की मोटर साइकिल का सर्विस एवं धुलाई, उचित मूल्य पर।</p>
            <p className="foot-om">हर हर महादेव</p>
          </div>
          <nav aria-label="Quick links">
            <h4>जल्दी खोजें</h4>
            <a href="#services">हमारी सेवाएँ</a>
            <a href="#parts">बाइक और पार्ट्स</a>
            <a href="#visit">दुकान पर आइए</a>
          </nav>
          <div>
            <h4>संपर्क करें</h4>
            <a href={`tel:+91${SHOP.phone}`}>{SHOP.phone}</a>
            <a href={`https://wa.me/${SHOP.whatsapp}`} target="_blank" rel="noreferrer">WhatsApp पर मैसेज करें</a>
            <span>{SHOP.hours}</span>
            <span>{SHOP.address}</span>
          </div>
        </div>
        <div className="foot-bottom">
          <span>
            © {new Date().getFullYear()} {SHOP.nameEn}. सर्वाधिकार सुरक्षित।
          </span>
          <br />
          <span style={{ fontSize: "0.85em", opacity: 0.8 }}>
            Developed by <strong>Aman Kumar Verma Urf golu</strong>
          </span>
          <br />
          <Link to="/admin">Owner login</Link>
          <br />
        </div>
      </footer>
    </>
  );
}
