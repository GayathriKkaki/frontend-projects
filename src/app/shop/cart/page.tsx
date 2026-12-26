import type { Metadata } from "next";
import CartView from "@/features/shop/components/CartView";
import { DEMO_ACCOUNT } from "@/features/shop/server/schema";

export const metadata: Metadata = { title: "Cart" };

export default function CartPage() {
  return <CartView demo={DEMO_ACCOUNT} />;
}
