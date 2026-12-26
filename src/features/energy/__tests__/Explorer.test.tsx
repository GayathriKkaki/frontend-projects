import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Explorer from "@/features/energy/components/Explorer";
import Providers from "@/features/energy/components/Providers";
import { samplePlants } from "./samplePlants";

// Leaflet draws on a canvas, which the test browser doesn't support.
jest.mock("@/features/energy/components/PlantMap", () => ({ __esModule: true, default: () => null }));

const mockResponse = jest.fn();
jest.mock("@reduxjs/toolkit/query/react", () => {
  const actual = jest.requireActual("@reduxjs/toolkit/query/react");
  return { ...actual, fetchBaseQuery: () => () => mockResponse() };
});

async function renderExplorer(search = "") {
  window.history.replaceState(null, "", `/${search}`);
  render(
    <Providers>
      <Explorer />
    </Providers>,
  );
  // Either the table or an error replaces the loading state.
  await waitFor(() => expect(screen.queryByText("Loading power plants")).not.toBeInTheDocument());
}

const tableNames = () =>
  within(screen.getByRole("table"))
    .getAllByRole("rowheader")
    .map((cell) => cell.textContent);

beforeEach(() => mockResponse.mockResolvedValue({ data: samplePlants }));

describe("Explorer", () => {
  it("filters by fuel and saves the choice in the URL", async () => {
    await renderExplorer();
    expect(tableNames()).toHaveLength(4);

    const solar = screen.getByRole("button", { name: "Solar" });
    await userEvent.click(solar);

    expect(solar).toHaveAttribute("aria-pressed", "true");
    expect(tableNames()).toEqual(["Bhadla Solar", "Mundra Solar"]);
    await waitFor(() => expect(window.location.search).toBe("?fuel=Solar"));
  });

  it("opens a shared link with its filters applied", async () => {
    await renderExplorer("?q=mundra&max=100");
    expect(screen.getByRole("searchbox")).toHaveValue("mundra");
    expect(tableNames()).toEqual(["Mundra Solar"]);
  });

  it("explains a capacity range that can't match, then clears it", async () => {
    await renderExplorer("?min=500&max=100");
    expect(screen.getByRole("alert")).toHaveTextContent("higher than the maximum");

    await userEvent.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(tableNames()).toHaveLength(4);
  });

  it("lets the reader try again when the data doesn't load", async () => {
    mockResponse.mockResolvedValueOnce({ error: { status: 500, data: null } });
    await renderExplorer();
    expect(screen.getByRole("alert")).toHaveTextContent("didn't load");

    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    await waitFor(() => expect(tableNames()).toHaveLength(4));
  });
});
