import { CopyLink } from "@/components/CopyLink";
import { Card } from "@/components/kit";
import { appUrl } from "@/lib/format";

export function InviteCard({ title, shareCode, prominent }: { title: string; shareCode: string; prominent: boolean }) {
  const inviteUrl = appUrl(`/join/${shareCode}`);
  const whatsapp = `https://wa.me/?text=${encodeURIComponent(`${title}: when are you free? Tap to say ${inviteUrl}`)}`;
  return (
    <Card highlight={prominent}>
      <h2 className="font-display text-[22px] font-extrabold tracking-tight">{prominent ? "Now invite your friends" : "Invite friends"}</h2>
      <p className="mt-0.5 text-sm text-muted">Drop the link in the group chat. No app or account needed.</p>
      <a
        href={whatsapp}
        className="lift mt-4 flex h-12 items-center justify-center gap-2 rounded-full bg-whatsapp text-base font-semibold text-on-whatsapp"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.4 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.5-3.9-4.7-4.1-.1-.2-1.1-1.5-1.1-2.8 0-1.4.7-2 1-2.3.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6-.3.3c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.6-.1l2 .9c.3.1.4.2.5.3.1.2.1.6-.1 1.1z" />
        </svg>
        Share on WhatsApp
      </a>
      <div className="mt-3">
        <CopyLink url={inviteUrl} />
      </div>
    </Card>
  );
}
