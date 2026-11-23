import { Avatar, SectionTitle } from "@/components/kit";

interface PersonRow {
  id: string;
  displayName: string;
  isOrganiser: boolean;
  responded: boolean;
}

export function WhoIsIn({ participants, myId }: { participants: PersonRow[]; myId?: string }) {
  return (
    <section>
      <SectionTitle title={`Who's in (${participants.length})`} />
      <ul className="mt-4 divide-y divide-line overflow-hidden rounded-[24px] border border-line bg-surface">
        {participants.map((p, i) => (
          <li key={p.id} className="flex items-center gap-3 px-4 py-3">
            <Avatar name={p.displayName} index={i} ring="border-transparent" />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-base font-semibold">
                {p.displayName}
                {p.id === myId && <span className="ml-1.5 text-sm font-medium text-muted">(you)</span>}
              </span>
              {p.isOrganiser && <span className="block text-[13px] text-muted">Organiser</span>}
            </span>
            <span className={`rounded-full px-2.5 py-1 text-[12px] font-semibold ${p.responded ? "bg-ok-soft text-ok" : "bg-line text-muted"}`}>
              {p.responded ? "Answered" : "Waiting"}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
