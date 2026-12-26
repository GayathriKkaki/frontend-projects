import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { approveRecord } from "@/features/workspaces/actions";
import PersonPicker from "@/features/workspaces/components/PersonPicker";
import { currentWorkspace } from "@/features/workspaces/server/session";
import { findTenant, people } from "@/features/workspaces/server/tenants";

type Props = PageProps<"/workspaces/[tenant]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: findTenant((await params).tenant)?.name ?? "Workspace not found" };
}

export default async function WorkspacePage({ params }: Props) {
  const access = await currentWorkspace((await params).tenant);
  if (!access.ok) {
    if (access.status === 404) notFound();
    return (
      <>
        <p>
          <Link href="/workspaces">Back to all workspaces</Link>
        </p>
        <PersonPicker current={access.person} />
        <div className="card message">
          <h2>No access</h2>
          <p>{access.person.name} isn&apos;t a member of this workspace. Choose someone else to look inside.</p>
        </div>
      </>
    );
  }

  const { tenant, person, role, records, can, has } = access.workspace;
  const { words, locale, currency } = tenant;
  const money = new Intl.NumberFormat(locale, { style: "currency", currency });
  const date = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" });
  const total = records.reduce((sum, { amount = 0 }) => sum + amount, 0);
  const waiting = records.filter(({ approved }) => !approved).length;

  return (
    <div className="workspace" style={{ "--brand": tenant.brand } as CSSProperties}>
      <p>
        <Link href="/workspaces">Back to all workspaces</Link>
      </p>
      <header className="workspace-banner">
        <h2>{tenant.name}</h2>
        <p>
          {person.name}, {role}
        </p>
      </header>
      <PersonPicker current={person} />

      {has("insights") && can("see-amounts") && (
        <dl className="summary">
          <div className="card">
            <dt>Total value</dt>
            <dd className="summary-value">{money.format(total)}</dd>
          </div>
          <div className="card">
            <dt>Waiting for approval</dt>
            <dd className="summary-value">{waiting}</dd>
          </div>
        </dl>
      )}

      <section aria-labelledby="records-heading">
        <h3 id="records-heading">{words.many}</h3>
        <div className="card table-scroll" tabIndex={0} role="region" aria-label={words.many}>
          <table>
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">{words.client}</th>
                <th scope="col">Date</th>
                {can("see-amounts") && (
                  <th scope="col" className="number">
                    Amount
                  </th>
                )}
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {records.map(({ id, title, client, date: day, amount, approved }) => (
                <tr key={id}>
                  <th scope="row">{title}</th>
                  <td>{client}</td>
                  <td>{date.format(new Date(day))}</td>
                  {amount !== undefined && <td className="number">{money.format(amount)}</td>}
                  <td>
                    {approved ? (
                      "Approved"
                    ) : has("approvals") && can("approve") ? (
                      <form action={approveRecord.bind(null, tenant.id, id)}>
                        <button type="submit" className="button" aria-label={`Approve ${title}`}>
                          Approve
                        </button>
                      </form>
                    ) : (
                      "Waiting"
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!can("see-amounts") && <p className="note">Viewers can&apos;t see amounts or approve anything.</p>}
      </section>

      {can("see-people") && (
        <section aria-labelledby="people-heading">
          <h3 id="people-heading">People</h3>
          <ul className="task-list">
            {people
              .filter(({ roles }) => roles[tenant.id])
              .map(({ id, name, roles }) => (
                <li key={id} className="card">
                  {name}, {roles[tenant.id]}
                </li>
              ))}
          </ul>
        </section>
      )}
    </div>
  );
}
