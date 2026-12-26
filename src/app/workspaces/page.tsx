import type { CSSProperties } from "react";
import Link from "next/link";
import IsolationCheck from "@/features/workspaces/components/IsolationCheck";
import PersonPicker from "@/features/workspaces/components/PersonPicker";
import { currentPerson } from "@/features/workspaces/server/session";
import { tenants } from "@/features/workspaces/server/tenants";

export default async function WorkspacesPage() {
  const person = await currentPerson();

  return (
    <>
      <PersonPicker current={person} />
      <section aria-labelledby="workspaces-heading">
        <h2 id="workspaces-heading">Workspaces</h2>
        <ul className="workspace-list">
          {tenants.map(({ id, name, brand, words }) => (
            <li key={id} className="card workspace-card" style={{ "--brand": brand } as CSSProperties}>
              <h3>
                <Link href={`/workspaces/${id}`}>{name}</Link>
              </h3>
              <p>{words.many}</p>
              <p className="note">{person.roles[id] ? `${person.name} is ${person.roles[id] === "viewer" ? "a" : "an"} ${person.roles[id]}` : `${person.name} isn't a member`}</p>
            </li>
          ))}
        </ul>
      </section>
      <IsolationCheck key={person.id} tenants={tenants.map(({ id, name }) => ({ id, name }))} />
    </>
  );
}
