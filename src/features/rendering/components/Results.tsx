export type Result = { value: number; detail?: string };

type Props = { label: string; unit: string; ways: { key: string; name: string }[]; results: Record<string, Result> };

/** One bar for each way that has been tried. Shorter is better. */
export default function Results({ label, unit, ways, results }: Props) {
  const max = Math.max(1, ...Object.values(results).map(({ value }) => value));
  return (
    <table className="lab-results">
      <caption>
        {label} <span className="note">(shorter is better)</span>
      </caption>
      <tbody>
        {ways.map(({ key, name }) => {
          const result = results[key];
          return (
            <tr key={key}>
              <th scope="row">{name}</th>
              <td className="lab-bar">{result && <span style={{ width: `${Math.max(1, (result.value / max) * 100)}%` }} />}</td>
              <td className="number">{result ? `${result.value.toLocaleString("en-IN")} ${unit}` : "Not run yet"}</td>
              <td className="note">{result?.detail}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
