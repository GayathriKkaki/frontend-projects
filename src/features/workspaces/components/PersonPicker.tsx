import { choosePerson } from "../actions";
import { people, type Person } from "../server/tenants";

export default function PersonPicker({ current }: { current: Person }) {
  return (
    <form action={choosePerson} className="actions">
      <span id="person-label">Use the app as</span>
      <div className="chips" role="group" aria-labelledby="person-label">
        {people.map(({ id, name }) => (
          <button key={id} type="submit" name="person" value={id} className="chip" aria-pressed={id === current.id}>
            {name}
          </button>
        ))}
      </div>
    </form>
  );
}
