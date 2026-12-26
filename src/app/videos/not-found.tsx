import Link from "next/link";

export default function VideoNotFound() {
  return (
    <div className="card message">
      <h2>Video not found</h2>
      <p>
        <Link href="/videos">Back to all videos</Link>
      </p>
    </div>
  );
}
