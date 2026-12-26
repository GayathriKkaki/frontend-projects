import Link from "next/link";

export default function BookNotFound() {
  return (
    <div className="card message">
      <h2>Book not found</h2>
      <p>
        <Link href="/shop">See all books</Link>
      </p>
    </div>
  );
}
