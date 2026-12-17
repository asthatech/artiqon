import { Link } from "react-router-dom";
import { useSite } from "../context/SiteContext";
import { inr } from "../lib/format";
import { basePrice, discountPct, withDiscount } from "../lib/price";
import { CATEGORIES } from "../config";
import Img from "./Img";
import { HeartIcon } from "./Icons";

export default function ProductCard({ p }) {
  const { wishlist, toggleWish } = useSite();
  const cat = CATEGORIES.find((c) => c.id === p.category);
  const custom = p.customType && p.customType !== "none";
  const hasVariants = p.variants?.length > 0;
  const soldOut = !p.inStock || p.stock === 0;
  const liked = wishlist.includes(p.id);
  const base = basePrice(p);
  const off = discountPct(p);
  const now = withDiscount(base, p);

  const heart = (e) => {
    e.preventDefault();
    toggleWish(p.id);
  };

  return (
    <Link to={`/product/${p.id}`} className="pcard">
      <div className="pcard-img">
        <Img src={p.thumb || p.images?.[0]} alt={p.name} label={p.name} />
        {p.images?.[1] && <Img className="alt" src={p.images[1].replace("w=800", "w=480")} alt="" label={p.name} />}
        {soldOut ? <span className="tag dark">Sold out</span>
          : off ? <span className="tag warn">{off}% off</span>
          : typeof p.stock === "number" && p.stock <= 5 ? <span className="tag warn">Only {p.stock} left</span>
          : custom ? <span className="tag">Personalised</span> : null}
        <button className={"heart" + (liked ? " on" : "")} onClick={heart} aria-label={liked ? "Remove from wishlist" : "Add to wishlist"} aria-pressed={liked}>
          <HeartIcon filled={liked} />
        </button>
      </div>
      <div className="pcard-body">
        <small>{cat?.label}</small>
        <h3>{p.name}</h3>
        <div className="pcard-row">
          <span>{hasVariants ? "From " : ""}{off ? <><s className="was">{inr(base)}</s> <b className="now">{inr(now)}</b></> : inr(base)}</span>
          {!soldOut && <span className="more">{custom ? "Customise" : hasVariants ? "Choose" : "View"}</span>}
        </div>
      </div>
    </Link>
  );
}
