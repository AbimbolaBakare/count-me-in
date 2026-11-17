import Link from "next/link";

export default function NotFound() {
  return (
    <section className="pt-10">
      <h1 className="text-3xl font-extrabold tracking-tight">That link doesn&apos;t work</h1>
      <p className="mt-2 text-base text-muted">Ask whoever sent it for a fresh one.</p>
      <Link href="/" className="mt-6 inline-block text-base font-semibold underline underline-offset-4">
        Go home
      </Link>
    </section>
  );
}
