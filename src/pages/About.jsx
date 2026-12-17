import { Link } from "react-router-dom";
import { BRAND } from "../config";
import Img from "../components/Img";
import { useSite } from "../context/SiteContext";
import { px, STOCK } from "../lib/stock";
import { usePageMeta } from "../lib/seo";

const MAKES = [
  ["Custom letters", "Written for one person only"],
  ["Bouquet letters", "A bouquet that opens into a letter"],
  ["Satin bouquets", "Blooms that never fade"],
  ["Pop art portraits", "Bold, bright and framed"],
  ["Pencil sketches", "Portraits and pencil stories"],
  ["Crochet", "Stitched slowly, loved fast"],
  ["Resin keychains", "Tiny keepsakes you carry"],
];

export default function About() {
  const { settings } = useSite();
  usePageMeta("About", "Meet Astha Bansal, the artist behind Artiqon's handmade letters, bouquets and keepsakes.");
  return (
    <>
      <section className="section">
        <div className="about-hero">
          <div className="pic"><Img src={settings.founderPhoto || px(STOCK.artist[1], 900)} alt={`${BRAND.founder}, founder of Artiqon`} label="Astha" eager /></div>
          <div>
            <span className="label">About Artiqon</span>
            <h1>Hi, I'm <em>{BRAND.founder}.</em></h1>
            <p className="lead">I'm an artist, and I make the gifts I'd want to receive.</p>
            <p>{settings.founderBio}</p>
            <p>Every order is made by me, one at a time. The best part of the work isn't making something beautiful. It's hearing what it meant to the person who opened it.</p>
            <p className="script big">{BRAND.founder}</p>
            <div className="hero-cta">
              <Link to="/shop?cat=custom-letters" className="btn">Order a custom letter</Link>
              <a className="btn ghost" href={`https://instagram.com/${BRAND.instagram}`} target="_blank" rel="noreferrer">@{BRAND.instagram}</a>
            </div>
          </div>
        </div>
      </section>

      <div className="band"><section className="section">
        <div className="head"><div><span className="label">What I make</span><h2>Seven ways to say it</h2></div></div>
        <ul className="list-plain">
          {MAKES.map(([t, d]) => <li key={t}><b>{t}</b><span>{d}</span></li>)}
        </ul>
      </section></div>

      <section className="section narrow center">
        <h2 style={{ fontSize: "clamp(2rem,4vw,3rem)", marginBottom: 24 }}>Have something in mind?</h2>
        <div className="hero-cta" style={{ justifyContent: "center" }}>
          <Link to="/custom-order" className="btn">Request a custom order</Link>
          <Link to="/shop" className="btn ghost">Browse the shop</Link>
        </div>
      </section>
    </>
  );
}
