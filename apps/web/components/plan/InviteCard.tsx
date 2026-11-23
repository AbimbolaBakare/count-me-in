import { CopyLink } from "@/components/CopyLink";
import { appUrl } from "@/lib/format";

export function InviteCard({ title, shareCode }: { title: string; shareCode: string }) {
  const inviteUrl = appUrl(`/join/${shareCode}`);
  const whatsapp = `https://wa.me/?text=${encodeURIComponent(`${title}: when are you free? Tap to say ${inviteUrl}`)}`;
  return (
    <div className="rounded-2xl border border-line bg-card p-4">
      <h2 className="text-base font-bold">Invite friends</h2>
      <p className="mt-0.5 text-sm text-muted">Drop this in the group chat.</p>
      <a
        href={whatsapp}
        className="mt-3 flex h-12 items-center justify-center rounded-xl bg-ok text-base font-semibold text-white"
      >
        Share on WhatsApp
      </a>
      <div className="mt-3">
        <CopyLink url={inviteUrl} />
      </div>
    </div>
  );
}
