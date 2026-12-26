/** A plain printed cover, coloured by category. */
export default function BookCover({ title, author, category }: { title: string; author: string; category: string }) {
  return (
    <div className="book-cover" data-category={category} aria-hidden="true">
      <span className="book-cover-title">{title}</span>
      <span>{author}</span>
    </div>
  );
}
