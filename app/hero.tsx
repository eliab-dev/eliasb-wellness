"use client";

import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  CornerUpLeft,
  Droplets,
  FlaskConical,
  Leaf,
  Menu,
  Search,
  ShoppingBag,
  Sun,
  X,
  type LucideIcon,
} from "lucide-react";

const BG = (w: number) =>
  `https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260624_110248_b62f758d-f68c-4045-a7b4-91771d6d0a0f.png&w=${w}&q=85`;
const ASSET = "https://polo-pecan-73837341.figma.site/_assets/v11/";
const AVATAR = ASSET + "ca8093996e970200cbcf8bde8744175e52da5a79.png";
const BADGE = ASSET + "6a7de4fbe9c9e2315040607320a9ff5e93117bf4.png";
const PANEL1_DECO = ASSET + "6736cbe6e26afa2cd7c04a91892a79f7640785b5.png";
const PANEL3_PEOPLE = ASSET + "30e8f38d1f993c357a3be2721557fc899d5640fc.png";
const PRODUCT = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/eliasb-bottle.png`; // spec product image with the bottle label changed to EliasB

const NAV = ["About", "Products", "Promotions", "Contact"];

const CARDS: { icon: LucideIcon; bg: string; text: string }[] = [
  { icon: FlaskConical, bg: "bg-black", text: "Experience our newly enhanced natural formula" },
  { icon: Leaf, bg: "bg-emerald-800", text: "Pure organic ingredients sourced sustainably" },
  { icon: Droplets, bg: "bg-cyan-800", text: "Advanced bioavailability for maximum absorption" },
  { icon: Sun, bg: "bg-amber-700", text: "Clinically tested for daily energy & vitality" },
];

type Word = { w: string; dim?: boolean };
const LINES: Word[][] = [
  [{ w: "The" }, { w: "Power" }, { w: "of", dim: true }],
  [{ w: "Nature", dim: true }, { w: "in", dim: true }, { w: "Every" }],
  [{ w: "Capsule" }],
];

function RevealWord({ w, dim, delay }: Word & { delay: number }) {
  return (
    <span className="animate-word-reveal inline-block overflow-hidden align-bottom pb-[0.12em] -mb-[0.12em] mr-[0.22em] last:mr-0">
      <span className={`inline-block ${dim ? "text-white/45" : "text-white"}`} style={{ animationDelay: `${delay}s` }}>
        {w}
      </span>
    </span>
  );
}

export default function Hero() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setActive((a) => (a + 1) % CARDS.length), 3500);
    return () => clearInterval(id);
  }, []);

  let k = 0;

  return (
    <div
      className="relative flex min-h-screen flex-col overflow-hidden bg-cover bg-center bg-no-repeat"
      style={{
        backgroundImage: `url("${BG(1280)}")`,
        // sharper source on high-density screens; 1x stays the spec image
        ["--bg2x" as string]: `url("${BG(2560)}")`,
      }}
    >
      <style>{`@media (min-resolution: 1.5dppx){.hero-bg2x{background-image:var(--bg2x)!important}}`}</style>
      <div className="hero-bg2x pointer-events-none absolute inset-0 bg-cover bg-center bg-no-repeat" style={{ backgroundImage: `url("${BG(1280)}")` }} />

      {/* Navbar */}
      <nav className="animate-fade-in relative z-20 flex items-center justify-between px-5 py-4 sm:px-8 lg:px-10 lg:py-5">
        <a href="#" className="animate-slide-left delay-200 font-dm text-[30px] font-medium leading-none tracking-[-0.05em] text-white">
          EliasB
        </a>

        <ul className="animate-fade-in delay-400 hidden items-center gap-6 font-dm text-[18px] font-medium text-white/90 md:flex lg:gap-10">
          {NAV.map((n) => (
            <li key={n}>
              <a href="#" className="transition-colors hover:text-white">{n}</a>
            </li>
          ))}
        </ul>

        <div className="animate-slide-right delay-300 flex items-center gap-3 text-white sm:gap-4 lg:gap-5">
          <button aria-label="Search" className="transition-opacity hover:opacity-70"><Search size={20} strokeWidth={1.5} /></button>
          <button aria-label="Shopping bag" className="transition-opacity hover:opacity-70"><ShoppingBag size={20} strokeWidth={1.5} /></button>
          <button aria-label="Returns" className="transition-opacity hover:opacity-70"><CornerUpLeft size={20} strokeWidth={1.5} /></button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={AVATAR} alt="Account" className="h-8 w-8 rounded-full object-cover lg:h-10 lg:w-10" />
          <button aria-label={open ? "Close menu" : "Open menu"} className="relative z-40 md:hidden" onClick={() => setOpen((o) => !o)}>
            {open ? <X size={24} strokeWidth={1.5} /> : <Menu size={24} strokeWidth={1.5} />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="fixed inset-0 z-30 flex flex-col items-center justify-center gap-8 bg-black/90 md:hidden">
          {NAV.map((n) => (
            <a key={n} href="#" className="font-dm text-2xl text-white" onClick={() => setOpen(false)}>{n}</a>
          ))}
        </div>
      )}

      {/* Hero */}
      <section className="relative z-10 flex flex-1 flex-col justify-center px-5 pb-10 pt-6 sm:px-8 lg:px-10 lg:pb-14">
        <h1 className="font-dm text-[48px] font-normal leading-[50px] tracking-[-0.05em] sm:text-[80px] sm:leading-[72px] md:text-[110px] md:leading-[95px] lg:text-[130px] lg:leading-[110px] xl:text-[155px] xl:leading-[125px]">
          {LINES.map((line, li) => (
            <span key={li} className="block whitespace-nowrap">
              {line.map((wd) => {
                const delay = 0.3 + 0.1 * k++;
                return <RevealWord key={wd.w} {...wd} delay={Math.round(delay * 10) / 10} />;
              })}
              {li === 2 && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={BADGE}
                  alt=""
                  className="animate-scale-in delay-1000 -my-[0.12em] ml-2 hidden w-auto align-middle sm:inline-block lg:ml-4"
                  style={{ height: "clamp(60px, 10vw, 160px)" }}
                />
              )}
            </span>
          ))}
        </h1>

        <div className="animate-fade-up delay-600 mt-8 flex flex-col gap-5 sm:mt-12 sm:flex-row sm:items-center sm:gap-8 lg:mt-[75px] lg:gap-[50px]">
          <button className="flex h-14 w-full items-center justify-center gap-2 rounded-md bg-black font-inter text-base font-medium tracking-[-0.03em] text-white transition-colors hover:bg-neutral-900 sm:h-16 sm:w-[240px] sm:text-lg md:w-[280px] md:text-xl lg:h-[72px] lg:w-[310px] lg:text-2xl">
            Explore Now <ArrowUpRight className="h-5 w-5 lg:h-7 lg:w-7" strokeWidth={1.75} />
          </button>
          <p className="max-w-[310px] font-inter text-sm leading-[1.45] tracking-[-0.03em] text-white sm:text-base lg:text-lg">
            Discover our new plant-based supplements for daily balance and clean energy.
          </p>
        </div>
      </section>

      {/* Mobile / tablet product image */}
      <div className="pointer-events-none relative z-0 flex justify-center lg:hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={PRODUCT}
          alt="EliasB plant-based capsules"
          className="animate-scale-in delay-800 -mb-[180px] w-[180%] max-w-[1296px] shrink-0 object-contain drop-shadow-2xl sm:-mb-[220px] sm:w-[151%]"
        />
      </div>

      {/* Bottom 3-panel grid */}
      <div className="relative z-10 grid grid-cols-1 md:grid-cols-[2fr_1fr_2fr]">
        <div className="animate-fade-up delay-900 relative overflow-hidden bg-[#ECEDEC] px-5 py-7 sm:px-8 sm:py-8 lg:px-10 lg:py-10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={PANEL1_DECO} alt="" className="pointer-events-none absolute bottom-0 right-0 h-full w-auto mix-blend-multiply" />
          <div className="relative z-10 flex h-full flex-col justify-between gap-6">
            <p className="max-w-[350px] font-dm text-2xl font-normal leading-[1.1] tracking-[-0.05em] text-black sm:text-[28px] lg:text-[35px]">
              Start your personalized path to natural balance
            </p>
            <a href="#" className="w-fit font-inter text-base tracking-[-0.03em] text-black underline underline-offset-4 lg:text-lg">
              Personal Assessment
            </a>
          </div>
        </div>

        <div className="animate-fade-up delay-1000 flex flex-col justify-between gap-6 bg-[#FEFDF9] px-5 py-7 sm:px-8 sm:py-8 lg:px-10 lg:py-10">
          <div className="relative">
            {CARDS.map((c, i) => {
              const Icon = c.icon;
              const on = i === active;
              return (
                <div
                  key={i}
                  aria-hidden={!on}
                  className={`flex items-center gap-3 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] sm:gap-4 ${
                    on ? "relative translate-y-0 opacity-100" : "absolute inset-x-0 top-0 translate-y-4 opacity-0"
                  }`}
                >
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white sm:h-12 sm:w-12 ${c.bg}`}>
                    <Icon size={20} strokeWidth={1.75} />
                  </span>
                  <p className="font-inter text-sm leading-[1.2] tracking-[-0.03em] text-black/80 sm:text-base lg:text-lg">{c.text}</p>
                </div>
              );
            })}
          </div>
          <div className="flex gap-2">
            {CARDS.map((_, i) => (
              <span key={i} className={`h-0.5 flex-1 rounded-full transition-colors duration-500 ${i === active ? "bg-black" : "bg-black/20"}`} />
            ))}
          </div>
        </div>

        <div className="animate-fade-up delay-1100 flex items-center gap-4 bg-black px-5 py-7 sm:gap-6 sm:px-8 sm:py-8 lg:px-10 lg:py-10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={PANEL3_PEOPLE} alt="" className="h-[82px] w-[120px] shrink-0 object-contain sm:h-[110px] sm:w-[160px] lg:h-[142px] lg:w-[208px]" />
          <div>
            <p className="font-inter text-2xl font-normal leading-none tracking-[-0.05em] text-white sm:text-3xl lg:text-[35px]">+14K</p>
            <p className="mt-2 font-inter text-sm leading-[1.2] text-white/60 sm:text-base lg:text-lg">People have already optimized their wellness</p>
          </div>
        </div>
      </div>

      {/* Desktop floating product */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={PRODUCT}
        alt="EliasB plant-based capsules"
        className="animate-scale-in delay-700 pointer-events-none absolute z-0 hidden lg:block"
        style={{ width: "clamp(600px, 80vw, 1412px)", height: "auto", bottom: "-10%", right: "clamp(-400px, -20vw, -100px)" }}
      />
    </div>
  );
}
