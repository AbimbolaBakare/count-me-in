export function Footer() {
  return (
    <footer className="mx-auto flex max-w-[1180px] flex-wrap items-center gap-x-3 gap-y-2 border-t border-line px-4 py-10 text-[15px] text-muted sm:px-6">
      <a href="https://abimbola.dev" className="font-semibold text-text hover:underline">
        Made by Abimbola
      </a>
      <span aria-hidden>·</span>
      <a href="https://github.com/AbimbolaBakare" className="hover:underline">
        GitHub
      </a>
      <span aria-hidden>·</span>
      <span>getcountmein.com</span>
    </footer>
  );
}
