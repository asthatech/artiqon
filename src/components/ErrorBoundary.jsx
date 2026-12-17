import { Component } from "react";

export default class ErrorBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error) {
    console.error(error);
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <section className="section center">
        <p className="script huge">Oops</p>
        <h2>Something went wrong</h2>
        <p className="muted">Please refresh the page, or message us on WhatsApp.</p>
        <button className="btn" onClick={() => window.location.assign("/")}>Back to home</button>
      </section>
    );
  }
}
