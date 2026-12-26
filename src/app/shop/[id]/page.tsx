import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import AddToCart from "@/features/shop/components/AddToCart";
import BookCover from "@/features/shop/components/BookCover";
import { formatPrice } from "@/features/shop/format";
import { books } from "@/features/shop/server/books";

type Props = PageProps<"/shop/[id]">;

// Book pages are built ahead of time, straight from the data, so they open quickly and search engines can read them.
export const generateStaticParams = () => books.map(({ id }) => ({ id }));

const findBook = async (params: Props["params"]) => {
  const { id } = await params;
  return books.find((book) => book.id === id);
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const book = await findBook(params);
  return book ? { title: book.title, description: book.description } : { title: "Book not found" };
}

export default async function BookPage({ params }: Props) {
  const book = await findBook(params);
  if (!book) notFound();

  return (
    <article className="book-page">
      <BookCover {...book} />
      <section aria-labelledby="book-heading">
        <p>
          <Link href="/shop">Back to all books</Link>
        </p>
        <h2 id="book-heading">{book.title}</h2>
        <p>by {book.author}</p>
        <p>{book.description}</p>
        <p className="note">
          {book.category}, {book.pages} pages
        </p>
        <p>
          <strong>{formatPrice(book.price)}</strong>
        </p>
        <div className="actions">
          <AddToCart id={book.id} title={book.title} />
        </div>
      </section>
    </article>
  );
}
