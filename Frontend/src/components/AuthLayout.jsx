// Shared responsive layout for all sign-in and sign-up pages.
import { Link } from "react-router-dom";
import raahiHomeBgWide from "../assets/raahi-home-bg-wide.jpg";

// Single column on mobile/tablet, two-column split (form left, brand panel right) on desktop.
const AuthLayout = ({
  badge,
  title,
  subtitle,
  asideEyebrow,
  asideHeadline,
  asideCopy,
  wideForm = false,
  footerSlot,
  children,
}) => {
  // Keeps the form body and footer aligned to the exact same width.
  const contentWidthClass = wideForm ? "max-w-xl lg:max-w-lg" : "max-w-md";

  return (
    <main className="flex min-h-dvh w-full flex-col bg-[#FAFDFB] lg:grid lg:grid-cols-12">
      {/* Left / main column: logo header, centered form card, and bottom switch link */}
      <section className="flex flex-1 flex-col justify-between px-5 py-6 sm:bg-[#EDF6F3]/60 sm:px-8 sm:py-10 lg:col-span-7 lg:bg-[#FAFDFB] lg:px-12 lg:py-10 xl:px-16">
        <header className="mx-auto flex w-full max-w-xl items-center justify-between lg:mx-0 lg:max-w-none">
          <Link
            to="/"
            className="inline-flex items-baseline gap-1.5 text-[1.75rem] leading-none font-bold tracking-[-0.03em] text-[#0B2B2C] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0B3B3C] sm:text-[2rem]"
            aria-label="Raahi home"
          >
            <span>Raahi</span>
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 rounded-full bg-[#E89B3C]"
            />
          </Link>

          {badge ? (
            <span className="inline-flex items-center rounded-full border border-[#0B3B3C]/15 bg-[#DCEEE8] px-3 py-1 text-xs font-semibold tracking-wide text-[#0B2B2C]">
              {badge}
            </span>
          ) : null}
        </header>

        <div
          className={`mx-auto my-auto w-full py-6 sm:my-8 sm:rounded-3xl sm:border sm:border-[#0B3B3C]/10 sm:bg-[#FAFDFB] sm:p-8 sm:shadow-[0_14px_40px_rgba(11,43,44,0.07)] lg:my-auto lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 lg:py-8 lg:shadow-none ${contentWidthClass}`}
        >
          <div className="mb-6">
            <h1 className="text-[26px] leading-[1.15] font-bold tracking-[-0.025em] text-[#0B2B2C] sm:text-[30px] lg:text-[34px]">
              {title}
            </h1>
            {subtitle ? (
              <p className="mt-2 text-[15px] leading-relaxed text-[#486364] sm:text-[16px]">
                {subtitle}
              </p>
            ) : null}
          </div>

          {children}
        </div>

        <footer className={`mx-auto w-full pt-2 ${contentWidthClass}`}>
          {footerSlot}
        </footer>
      </section>

      {/* Desktop brand showcase panel */}
      <aside
        aria-hidden="true"
        className="relative hidden overflow-hidden bg-[#0B2B2C] text-[#FAFDFB] lg:col-span-5 lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-14"
      >
        <img
          src={raahiHomeBgWide}
          alt=""
          className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover object-center opacity-20 mix-blend-luminosity"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#081F20] via-[#0B2B2C]/80 to-[#0B3B3C]/70" />

        <div className="relative z-10 flex items-center gap-2 text-xs font-semibold tracking-[0.14em] text-[#DCEEE8] uppercase">
          <span className="h-2 w-2 rounded-full bg-[#E89B3C]" />
          <span>{asideEyebrow}</span>
        </div>

        <div className="relative z-10 max-w-sm">
          <h2 className="text-[32px] leading-[1.15] font-bold tracking-[-0.025em] text-[#FAFDFB] xl:text-[36px]">
            {asideHeadline}
          </h2>
          <p className="mt-4 text-[16px] leading-relaxed text-[#DCEEE8]/85">
            {asideCopy}
          </p>
        </div>

        <div className="relative z-10 flex items-center gap-3 text-sm text-[#DCEEE8]/75">
          <span className="h-1 w-8 rounded-full bg-[#E89B3C]" />
          <span>Raahi Mobility</span>
        </div>
      </aside>
    </main>
  );
};

export default AuthLayout;
