// Public welcome screen ("/") with Raahi branding and a Continue button to start signing in.
import { Link } from "react-router-dom";
import raahiHomeBg from "../assets/raahi-home-bg.jpg";
import raahiHomeBgWide from "../assets/raahi-home-bg-wide.jpg";

// Raahi wordmark with the marigold accent dot.
const RaahiBrand = () => (
  <span className="inline-flex items-baseline gap-1.5 text-[1.875rem] leading-none font-bold tracking-[-0.03em] text-[#0B2B2C] sm:text-[2.125rem]">
    <span>Raahi</span>
    <span
      aria-hidden="true"
      className="h-2.5 w-2.5 rounded-full bg-[#E89B3C]"
    />
  </span>
);

// Switches between portrait artwork on mobile, square artwork on tablet, and a split layout on desktop.
const Home = () => {
  return (
    <main className="flex min-h-dvh w-full flex-col bg-[#FAFDFB] lg:grid lg:grid-cols-12">
      {/* Visual hero panel: top on mobile/tablet portrait, right column on desktop */}
      <div className="relative flex-1 min-h-[54dvh] overflow-hidden bg-[#DCEEE8] sm:min-h-[58dvh] lg:order-2 lg:col-span-7 lg:min-h-dvh lg:border-l lg:border-[#0B3B3C]/10">
        {/* Serve the 9:16 portrait art on phones and the 1:1 wide art on tablet/desktop */}
        <picture className="absolute inset-0 block h-full w-full">
          <source media="(min-width: 640px)" srcSet={raahiHomeBgWide} />
          <img
            src={raahiHomeBg}
            alt=""
            aria-hidden="true"
            className="pointer-events-none h-full w-full select-none object-cover object-bottom sm:object-center"
          />
        </picture>

        <header className="absolute inset-x-0 top-0 z-10 px-5 pt-6 sm:px-10 sm:pt-8 lg:hidden">
          <RaahiBrand />
        </header>
      </div>

      {/* Welcome & CTA panel: bottom sheet on mobile/tablet portrait, left column on desktop */}
      <section
        aria-labelledby="raahi-welcome-heading"
        className="relative z-10 -mt-5 rounded-t-[24px] border-t border-[#0B3B3C]/10 bg-[#FAFDFB] px-5 pt-7 pb-8 shadow-[0_-12px_32px_rgba(11,43,44,0.1)] sm:px-10 sm:pt-9 sm:pb-11 lg:order-1 lg:col-span-5 lg:mt-0 lg:flex lg:flex-col lg:justify-between lg:rounded-none lg:border-t-0 lg:px-12 lg:py-12 lg:shadow-none xl:px-16 xl:py-14"
      >
        <header className="hidden lg:block">
          <RaahiBrand />
        </header>

        <div className="mx-auto w-full max-w-xl lg:mx-0 lg:my-auto lg:max-w-md">
          <h1
            id="raahi-welcome-heading"
            className="text-[24px] leading-[1.15] font-bold tracking-[-0.025em] text-[#0B2B2C] min-[375px]:text-[26px] sm:text-[32px] lg:text-[42px] lg:leading-[1.08] xl:text-[46px]"
          >
            Get started with Raahi
          </h1>

          <p className="mt-2.5 text-[15px] leading-relaxed text-[#486364] sm:mt-3 sm:text-[16px] lg:mt-4 lg:text-[17px]">
            City rides, autos, and intercity trips all in one place.
          </p>

          <Link
            to="/user/signin"
            className="group relative mt-5 flex min-h-12 w-full items-center justify-center rounded-xl bg-[#0B3B3C] px-5 py-3.5 text-[16px] font-semibold tracking-[0.01em] text-[#FAFDFB] transition-colors duration-150 hover:bg-[#082B2C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B3B3C] active:scale-[0.99] sm:mt-6 sm:min-h-13 lg:mt-8 lg:max-w-sm"
          >
            <span>Continue</span>
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="absolute right-5 h-5 w-5 transition-transform duration-150 group-hover:translate-x-0.5"
            >
              <path d="M5 12h14" />
              <path d="m12 5 7 7-7 7" />
            </svg>
          </Link>
        </div>

        <p className="hidden items-center gap-2 text-sm font-medium text-[#486364] lg:flex">
          <span
            aria-hidden="true"
            className="inline-block h-1.5 w-6 rounded-full bg-[#E89B3C]"
          />
          <span>Move freely across your city</span>
        </p>
      </section>
    </main>
  );
};

export default Home;
