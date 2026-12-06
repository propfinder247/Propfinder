import Link from "next/link";
export default function NotFound() {
  return (
    <section className="shell section">
      <h1>Page not found</h1>
      <p className="muted">The location, listing or page may have moved.</p>
      <Link className="view-all" href="/properties">
        Explore properties
      </Link>
    </section>
  );
}
