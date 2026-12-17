import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <section className="section center">
      <p className="script huge">Oops</p>
      <h2>That page wandered off</h2>
      <Link to="/" className="btn">Back to home</Link>
    </section>
  );
}
