export function Footer() {
  return (
    <footer className="border-t-2 border-ink">
      <div className="page flex flex-wrap items-center justify-between gap-3 py-8 text-[13px] text-muted">
        <a href="https://abimbola.dev" className="hover:text-pen hover:underline">
          Made by Abimbola
        </a>
        <span className="flex gap-4">
          <a href="https://github.com/AbimbolaBakare" className="hover:text-pen hover:underline">
            GitHub
          </a>
          <span>getcountmein.com</span>
        </span>
      </div>
    </footer>
  );
}
