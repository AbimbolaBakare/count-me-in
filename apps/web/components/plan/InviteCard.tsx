import { CopyLink } from "@/components/CopyLink";
import { button, SectionTitle } from "@/components/kit";
import { appUrl } from "@/lib/format";

export function InviteCard({ title, shareCode, prominent }: { title: string; shareCode: string; prominent: boolean }) {
  const inviteUrl = appUrl(`/join/${shareCode}`);
  const whatsapp = `https://wa.me/?text=${encodeURIComponent(`${title}: when are you free? Tap to say ${inviteUrl}`)}`;
  return (
    <section className={prominent ? "marker-bg p-4" : ""}>
      <SectionTitle title={prominent ? "Now drop the link" : "Invite friends"} hint="Paste it where your friends already talk. No app or account needed." />
      <div className="mt-4 space-y-3">
        <CopyLink url={inviteUrl} />
        <a href={whatsapp} className={`${button("primary", "md")} w-full`}>
          Share on WhatsApp
        </a>
      </div>
    </section>
  );
}
