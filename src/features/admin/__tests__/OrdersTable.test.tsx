import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as api from "../api";
import OrdersTable from "../components/OrdersTable";
import Providers from "../components/Providers";
import type { Order } from "../types";

jest.mock("../api", () => ({ ...jest.requireActual("../api"), getOrders: jest.fn(), getSummary: jest.fn(), patchStatus: jest.fn() }));
const getOrders = jest.mocked(api.getOrders);

const order: Order = { id: "ORD-1", customer: "Isha Das", city: "Pune", date: "2025-03-01", total: 500, status: "pending" };

beforeEach(() => getOrders.mockResolvedValue({ orders: [order], total: 11, page: 1, pageCount: 2 }));

async function renderTable() {
  render(
    <Providers>
      <OrdersTable />
    </Providers>,
  );
  await screen.findByRole("table");
}

describe("OrdersTable", () => {
  it("sorts, and goes back to the first page when searching", async () => {
    await renderTable();
    await userEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(getOrders.mock.lastCall?.[0]).toMatchObject({ page: 2 });
    await userEvent.click(screen.getByRole("button", { name: "Total" }));
    expect(screen.getByRole("columnheader", { name: "Total" })).toHaveAttribute("aria-sort", "ascending");
    await userEvent.type(screen.getByRole("searchbox"), "isha");
    await waitFor(() => expect(getOrders.mock.lastCall?.[0]).toMatchObject({ search: "isha", sort: "total", page: 1 }));
  });

  it("puts the old status back when a change can't be saved", async () => {
    jest.mocked(api.patchStatus).mockRejectedValue(new api.ApiError("Try later."));
    await renderTable();
    const status = screen.getByRole("combobox", { name: "Status of ORD-1" });
    await userEvent.selectOptions(status, "shipped");
    expect(await screen.findByRole("alert")).toHaveTextContent("ORD-1 wasn't updated. Try later.");
    expect(status).toHaveValue("pending");
  });
});
