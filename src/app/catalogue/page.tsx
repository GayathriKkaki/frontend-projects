import type { Metadata } from "next";
import { Suspense } from "react";
import ProjectHeader from "@/components/ProjectHeader";
import Catalogue from "@/features/catalogue/components/Catalogue";

export const metadata: Metadata = {
  title: "Product Catalogue",
  description: "Search and filter 20,000 products, with only the ones in view on the page.",
};

export default function CataloguePage() {
  return (
    <>
      <ProjectHeader title="Product Catalogue" intro="Search, filter and scroll through 20,000 products without waiting." />
      <main>
        {/* The filters are in the URL, which isn't known when the page is built. */}
        <Suspense fallback={<p className="card">Loading products…</p>}>
          <Catalogue />
        </Suspense>
      </main>
      <footer className="site-footer">
        <p>The brands, products and ratings are made up. Nothing here is for sale.</p>
      </footer>
    </>
  );
}
