import { useState } from "react";
import { Link } from "react-router-dom";
import { FAQS } from "../config";
import { usePageMeta } from "../lib/seo";

export default function Faq() {
  usePageMeta("FAQs", "Answers about custom letters, delivery, payment, returns and more.");
  const [open, setOpen] = useState(0);
  return (
    <section className="section narrow">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context": "https://schema.org", "@type": "FAQPage",
        mainEntity: FAQS.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
      }) }} />
      <div className="head center"><span className="eyebrow">Good to know</span><h2>Frequently asked questions</h2></div>
      {FAQS.map(([q, a], i) => (
        <div className={"faq" + (open === i ? " open" : "")} key={q}>
          <button onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}>{q}<span>{open === i ? "−" : "+"}</span></button>
          {open === i && <p>{a}</p>}
        </div>
      ))}
      <p className="center muted" style={{ marginTop: 36 }}>Still have a question? <Link to="/contact" style={{ textDecoration: "underline" }}>Get in touch</Link>.</p>
    </section>
  );
}
