interface PersonRow {
  id: string;
  displayName: string;
  isOrganiser: boolean;
  responded: boolean;
}

export function WhoIsIn({ participants, myId }: { participants: PersonRow[]; myId?: string }) {
  return (
    <div>
      <h2 className="text-xl font-bold">
        Who&apos;s in <span className="text-muted">({participants.length})</span>
      </h2>
      <ul className="mt-3 divide-y divide-line rounded-xl border border-line bg-card">
        {participants.map((p) => (
          <li key={p.id} className="flex items-center justify-between px-4 py-3 text-base">
            <span>
              {p.displayName}
              {p.isOrganiser && <span className="ml-2 text-xs text-muted">organiser</span>}
              {p.id === myId && <span className="ml-2 text-xs text-brand">you</span>}
            </span>
            <span className={`text-sm ${p.responded ? "text-ok" : "text-muted"}`}>
              {p.responded ? "Answered" : "Waiting"}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
