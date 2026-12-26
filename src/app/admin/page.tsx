import type { Metadata } from "next";
import ProjectHeader from "@/components/ProjectHeader";
import OrdersTable from "@/features/admin/components/OrdersTable";
import Providers from "@/features/admin/components/Providers";
import SummaryCharts from "@/features/admin/components/SummaryCharts";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  description: "Sales charts and a searchable, sortable order table for a made-up shop.",
};

export default function AdminPage() {
  return (
    <>
      <ProjectHeader title="Admin Dashboard" intro="Sales and orders for a made-up shop." />
      <main>
        <Providers>
          <section aria-labelledby="sales-heading">
            <h2 id="sales-heading">Sales</h2>
            <SummaryCharts />
          </section>
          <OrdersTable />
        </Providers>
      </main>
      <footer className="site-footer">
        <p>The orders and customers are made up. Your changes last until you close the browser, and only you can see them.</p>
      </footer>
    </>
  );
}
