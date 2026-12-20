import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { SHOP } from '../config.js';
import '../features.css';
import '../reviews.css';
import '../customer.css';

export function Stars({ value }) {
  return (
    <span className="stars" role="img" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => <span key={n} className={n <= Math.round(value) ? 'on' : ''}>★</span>)}
    </span>
  );
}

const EMPTY = { name: '', rating: 0, comment: '', website: '' };

export default function ReviewsSection() {
  const [data, setData] = useState({ summary: { avg: 0, count: 0 }, reviews: [] });
  const [f, setF] = useState(EMPTY);
  const [hover, setHover] = useState(0);
  const [st, setSt] = useState({ busy: false, ok: false, err: '' });

  useEffect(() => { api('/reviews').then(setData).catch(() => {}); }, []);

  const submit = async (e) => {
    e.preventDefault();
    setSt({ busy: true, ok: false, err: '' });
    try {
      await api('/reviews', { method: 'POST', body: f, as: 'customer' });
      setF(EMPTY);
      setSt({ busy: false, ok: true, err: '' });
    } catch (x) {
      setSt({ busy: false, ok: false, err: x.message });
    }
  };

  const { summary, reviews } = data;
  return (
    <section id="reviews" className="wrap">
      <h2>ग्राहकों की राय</h2>

      {summary.count > 0 && (
        <div className="review-summary">
          <span className="review-score">{summary.avg.toFixed(1)}</span>
          <Stars value={summary.avg} />
          <span>{summary.count} ग्राहकों के रिव्यू</span>
        </div>
      )}

      {reviews.length > 0 && (
        <ul className="review-list">
          {reviews.map((r) => (
            <li key={r._id}>
              <Stars value={r.rating} />
              {r.comment && <p>{r.comment}</p>}
              <small>{r.name} · {new Date(r.createdAt).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}{r.verified && <span className="badge-g">✔ Google से लॉगिन</span>}</small>
            </li>
          ))}
        </ul>
      )}

      <form className="review-form" onSubmit={submit}>
        <h3>अपना रिव्यू दीजिए</h3>
        {st.ok && <p className="ok" role="status">धन्यवाद! आपका रिव्यू मिल गया है। मालिक के देखने के बाद यहाँ दिखेगा।</p>}
        <div role="radiogroup" aria-label="स्टार रेटिंग" className="star-pick">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              type="button" key={n} role="radio" aria-checked={f.rating === n} aria-label={`${n} स्टार`}
              className={n <= (hover || f.rating) ? 'on' : ''}
              onClick={() => setF({ ...f, rating: n })}
              onMouseEnter={() => setHover(n)} onMouseLeave={() => setHover(0)}
            >★</button>
          ))}
        </div>
        <label>आपका नाम<input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} maxLength="60" required autoComplete="name" /></label>
        <label>आपका अनुभव (ज़रूरी नहीं)<textarea value={f.comment} onChange={(e) => setF({ ...f, comment: e.target.value })} maxLength="500" /></label>
        <div className="hp" aria-hidden="true"><label>Website<input tabIndex="-1" autoComplete="off" value={f.website} onChange={(e) => setF({ ...f, website: e.target.value })} /></label></div>
        {st.err && <p className="err" role="alert">{st.err}</p>}
        <div className="review-actions">
          <button className="btn btn-navy" disabled={st.busy || !f.rating}>{st.busy ? 'भेज रहे हैं…' : 'रिव्यू भेजें'}</button>
          {SHOP.googleReviewUrl && <a className="btn btn-yellow" href={SHOP.googleReviewUrl} target="_blank" rel="noreferrer">Google पर भी रिव्यू दें</a>}
        </div>
      </form>
    </section>
  );
}
