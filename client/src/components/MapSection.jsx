import { SHOP } from '../config.js';
import '../features.css';

export default function MapSection() {
  const q = encodeURIComponent(SHOP.mapQuery);
  return (
    <section id="map" className="wrap">
      <h2>दुकान का पता</h2>
      <p className="map-addr">{SHOP.address}</p>
      <div className="map-frame">
        <iframe
          title="मोनू मोटर साइकिल सर्विस सेन्टर का नक्शा"
          src={`https://www.google.com/maps?q=${q}&output=embed`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </div>
      <div className="map-actions">
        <a className="btn btn-navy" href={`https://www.google.com/maps/search/?api=1&query=${q}`} target="_blank" rel="noreferrer">Google Maps पर रास्ता देखें</a>
        <a className="btn btn-yellow" href={`tel:+91${SHOP.phone}`}>कॉल करें {SHOP.phone}</a>
      </div>
    </section>
  );
}
