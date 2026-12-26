"use client";

import Link from "next/link";
import { useAppSelector } from "../store";
import { selectCount } from "../store/cartSlice";

export default function ShopNav() {
  const count = useAppSelector(selectCount);
  return (
    <nav aria-label="Shop" className="shop-nav">
      <Link href="/shop">Books</Link>
      <Link href="/shop/cart">Cart ({count})</Link>
    </nav>
  );
}
