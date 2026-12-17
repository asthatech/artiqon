import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getStoreProducts, getReviews } from "../lib/api";
import ProductCard from "../components/ProductCard";
import Img from "../components/Img";
import Reveal from "../components/Reveal";
import Newsletter from "../components/Newsletter";
import { useSite } from "../context/SiteContext";
import { BRAND, CATEGORIES, FAQS } from "../config";
import { px, STOCK, pics } from "../lib/stock";
import { usePageMeta } from "../lib/seo";
import { getVault } from "../lib/api";
import { liveUnits } from "../lib/vault";

const Stars = ({ n = 5 }) => <span className="stars" aria-label={`${n} out of 5 stars`}>{"★".repeat(n)}{"☆".repeat(5 - n)}</span>;

export default function Home() {
  usePageMeta("", "Time capsule letters, custom letters, forever flowers and handmade keepsakes by Astha Bansal, for every age. Write it today, open it a year from now. Delivered across India.");
  const { settings } = useSite();
  const [products, setProducts] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [open, setOpen] = useState(0);
  const [vaultPeek, setVaultPeek] = useState([]);

  useEffect(() => {
    let alive = true;
    getStoreProducts().then((p) => alive && setProducts(p)).catch(() => alive && setProducts([]));
    getReviews().then((r) => alive && setReviews(r)).catch(() => {});
    getVault().then((u) => alive && setVaultPeek(liveUnits(u).slice(0, 4))).catch(() => {});
    return () => { alive = false; };
  }, []);

  const featured = (products || []).filter((p) => p.featured).slice(0, 4);
  const shown = featured.length ? featured : (products || []).slice(0, 4);
  const seasonal = settings.seasonalTag ? (products || []).filter((p) => p.collection === settings.seasonalTag).slice(0, 4) : [];
  const hero = settings.heroImages?.length >= 2 ? settings.heroImages : [px(STOCK.letter[0], 1000), px(STOCK.bouquetLetter[0], 600)];
  const insta = settings.instaTiles?.length ? settings.instaTiles : pics("bouquet", 4, 1, 600).map((image) => ({ image, link: `https://instagram.com/${BRAND.instagram}` }));
  const words = settings.heroTitle.trim().split(" ");
  const lastWord = words.pop();

  return (
    <>
      <section className="hero">
        <div>
          <p className="hero-brand">Artiqon <span className="hand">by Astha Bansal</span></p>
          <span className="label">Letters, poems & forever flowers · made to order</span>
          <h1>{words.join(" ")} <em>{lastWord}</em></h1>
          <p className="lead">{settings.heroSub}</p>
          <div className="hero-cta">
            <Link to="/shop?cat=time-capsule" className="btn">Write a time capsule letter</Link>
            <Link to="/shop?cat=pipe-cleaner-flowers" className="btn ghost">Shop forever flowers</Link>
          </div>
          <ul className="hero-facts">
            <li>For every age, every gender</li>
            <li>Gift-ready packaging</li>
            <li>Delivered across India</li>
          </ul>
        </div>
        <div className="hero-art">
          <div className="hero-main"><Img src={hero[0]} alt="A handwritten letter sealed with wax" eager /></div>
          <div className="hero-inset"><Img src={hero[1]} alt="A handmade bouquet" eager /></div>
          <span className="hero-cap">A time capsule letter, sealed and dated</span>
        </div>
      </section>

      <section className="doors">
        {[
          ["For someone you miss", "Open-when letters and memory poems for the people far away.", "/shop?cat=time-capsule"],
          ["For a celebration", "Bouquet letters, forever flowers and gift boxes.", "/shop?cat=bouquet-letters"],
          ["For your future self", "Write today. Open in a year, three or five.", "/shop?cat=time-capsule&q=future"],
        ].map(([t, d, to]) => (
          <Link to={to} className="door" key={t}><h3>{t}</h3><p>{d}</p><span className="arrow-link">Explore</span></Link>
        ))}
      </section>

      {settings.promoActive && (
        <div className="promo">
          <div className="promo-in">
            <div><span className="label">Now on</span><h2>{settings.promoTitle}</h2><p>{settings.promoText}</p></div>
            <Link to={settings.promoLink || "/shop"} className="btn light">{settings.promoCta || "Shop now"}</Link>
          </div>
        </div>
      )}

      <section className="section">
        <Reveal className="head">
          <div><span className="label">Collections</span><h2>What are you looking for?</h2></div>
          <Link to="/shop" className="arrow-link">View all collections</Link>
        </Reveal>
        <div className="tiles">
          {CATEGORIES.filter((c) => c.home).map((c) => (
            <Link to={`/shop?cat=${c.id}`} className="tile" key={c.id}>
              <Img src={c.image} alt="" label={c.label} />
              <span><b>{c.label}</b><small>{c.blurb}</small></span>
            </Link>
          ))}
        </div>
      </section>

      {seasonal.length > 0 && (
        <div className="band"><section className="section">
          <Reveal className="head"><div><span className="label">Seasonal</span><h2>{settings.seasonalTitle || settings.seasonalTag}</h2></div>
            <Link to={`/shop?collection=${encodeURIComponent(settings.seasonalTag)}`} className="arrow-link">See the collection</Link></Reveal>
          <div className="pgrid">{seasonal.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        </section></div>
      )}

      {vaultPeek.length > 0 && (
        <section className="section">
          <Reveal className="head">
            <div><span className="label">The Bouquet Vault</span><h2>One of one. Then gone.</h2></div>
            <Link to="/vault" className="arrow-link">Enter the vault</Link>
          </Reveal>
          <div className="peek-row">
            {vaultPeek.map((u) => (
              <Link to="/vault" key={u.id} className="peek"><Img src={u.photo} alt={u.name} label={u.name} /><span>{u.name}</span></Link>
            ))}
          </div>
        </section>
      )}

      <section className="section">
        <Reveal className="head">
          <div><span className="label">Favourites</span><h2>Most loved pieces</h2></div>
          <Link to="/shop" className="arrow-link">Shop all</Link>
        </Reveal>
        {products === null ? <p className="muted">Loading…</p> : shown.length === 0 ? (
          <p className="muted">New pieces are being added. Check back soon.</p>
        ) : <div className="pgrid">{shown.map((p) => <ProductCard key={p.id} p={p} />)}</div>}
      </section>

      <div className="band"><section className="section">
        <div className="split">
          <Reveal className="pic"><Img src={px(STOCK.letter[1], 900)} alt="A handwritten letter sealed with wax" /></Reveal>
          <Reveal delay={100}>
            <span className="label">The signature piece</span>
            <h2>A letter you open <em>a year later.</em></h2>
            <p>Memories fade. A letter doesn't. Tell me what mattered this year, and I'll write it down for you or for someone you love, then seal it to be opened when the time is right. It's for every age and every gender: a friend, a parent, a partner, a child, or your future self.</p>
            <ol className="steps">
              <li><b>01</b><div><h3>Share the key memories</h3><p>Five to ten points is plenty: moments, inside jokes, things you're proud of. No writing skills needed.</p></div></li>
              <li><b>02</b><div><h3>I write it by hand</h3><p>As a letter, a poem or both, in the tone you choose.</p></div></li>
              <li><b>03</b><div><h3>Sealed, dated, delivered</h3><p>Gift-ready, with an open-on date, to keep until the day arrives.</p></div></li>
            </ol>
            <div className="hero-cta">
              <Link to="/shop?cat=time-capsule" className="btn">Time capsule letters</Link>
              <Link to="/custom-order" className="btn ghost">Something else in mind?</Link>
            </div>
          </Reveal>
        </div>
      </section></div>

      <section className="section">
        <div className="split">
          <Reveal>
            <span className="label">Forever flowers</span>
            <h2>Flowers that keep, <em>like the memories.</em></h2>
            <p>Fresh flowers wilt in days. Satin, pipe-cleaner and crochet blooms, handmade to last, stay as bright as the day you gave them. No water, no wilting, no waiting for the perfect moment.</p>
            <div className="hero-cta">
              <Link to="/shop?cat=pipe-cleaner-flowers" className="btn">Shop forever flowers</Link>
              <Link to="/shop?cat=satin-bouquets" className="arrow-link" style={{ alignSelf: "center" }}>Satin bouquets</Link>
            </div>
          </Reveal>
          <Reveal className="pic" delay={100}><Img src={px(STOCK.bouquet[0], 900)} alt="A handmade bouquet that never wilts" /></Reveal>
        </div>
      </section>

      <section className="section">
        <div className="split">
          <Reveal>
            <span className="label">Meet the maker</span>
            <h2>I'm Astha.</h2>
            <p>{settings.founderBio}</p>
            <p className="script big signature">Astha Bansal</p>
            <Link to="/about" className="arrow-link">Read my story</Link>
          </Reveal>
          <Reveal className="pic" delay={100}><Img src={settings.founderPhoto || px(STOCK.artist[0], 900)} alt="Astha Bansal, founder of Artiqon" label="Astha" /></Reveal>
        </div>
      </section>

      <div className="band"><section className="section">
        <Reveal className="head">
          <div><span className="label">Reviews</span><h2>In their words</h2></div>
          <Link to="/reviews" className="arrow-link">Read all & write yours</Link>
        </Reveal>
        {reviews.length === 0 ? <p className="muted">Be the first to share your experience.</p> : (
          <div className="reviews">
            {reviews.slice(0, 3).map((r) => (
              <figure key={r.id} className="review">
                <Stars n={r.rating || 5} />
                <p>“{r.text}”</p>
                <figcaption><b>{r.name}</b><span>{r.product}</span></figcaption>
              </figure>
            ))}
          </div>
        )}
      </section></div>

      <section className="section">
        <Reveal className="head">
          <div><span className="label">On Instagram</span><h2>@{BRAND.instagram}</h2></div>
          <a className="arrow-link" href={`https://instagram.com/${BRAND.instagram}`} target="_blank" rel="noreferrer">Follow along</a>
        </Reveal>
        <div className="insta">
          {insta.slice(0, 4).map((t, i) => (
            <a key={i} href={t.link || `https://instagram.com/${BRAND.instagram}`} target="_blank" rel="noreferrer" aria-label="Open on Instagram">
              <Img src={t.image} alt="Artiqon on Instagram" />
            </a>
          ))}
        </div>
      </section>

      <section className="section narrow">
        <Reveal className="head"><div><span className="label">Questions</span><h2>Before you order</h2></div>
          <Link to="/faq" className="arrow-link">All FAQs</Link></Reveal>
        {FAQS.slice(0, 4).map(([q, a], i) => (
          <div className={"faq" + (open === i ? " open" : "")} key={q}>
            <button onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}>{q}<span>{open === i ? "−" : "+"}</span></button>
            {open === i && <p>{a}</p>}
          </div>
        ))}
      </section>

      <div className="band"><section className="section news">
        <h2>Get new pieces first</h2>
        <p className="muted">New drops, festive collections and the occasional discount code. No spam.</p>
        <Newsletter />
      </section></div>
    </>
  );
}
