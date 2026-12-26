import type { Metadata } from "next";
import ProjectHeader from "@/components/ProjectHeader";
import Providers from "@/features/shop/components/Providers";
import ShopNav from "@/features/shop/components/ShopNav";

export const metadata: Metadata = {
  title: "Bookshop",
  description: "A demo bookshop with search, a cart, sign-in and checkout, built on a GraphQL API.",
};

export default function ShopLayout({ children }: LayoutProps<"/shop">) {
  return (
    <Providers>
      <ProjectHeader title="Bookshop" intro="Find a book, fill your cart and place a demo order." />
      <main>
        <ShopNav />
        {children}
      </main>
      <footer className="site-footer">
        <p>The books, authors and orders are made up. Nothing here is for sale.</p>
      </footer>
    </Providers>
  );
}
