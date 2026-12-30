import { PiCodeBold, PiGuitarBold, PiBasketballBold, PiConfettiBold } from "react-icons/pi";
import "../pages/Login.css";

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="login-page">
      <div className="login-art" aria-hidden="true">
        <svg viewBox="0 0 960 420" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="5 6">
          <path d="M260 115C125 230 40 12 28 166S227 315 167 214S32 383 280 346" />
          <path d="M700 88C925 17 893 236 824 173S935 103 934 227S786 380 699 309" />
        </svg>
        <span><PiCodeBold /> Hackathon</span>
        <span><PiBasketballBold /> Sports Day</span>
        <span><PiGuitarBold /> Cultural Fest</span>
        <span><PiConfettiBold /> Freshers’ Party</span>
      </div>
      <section className="login-box">
        <header className="text-center">
          <img src="/favicon.svg" alt="" width="44" height="44" className="mx-auto mb-2" />
          <h1 className="text-[clamp(1.4rem,5vw,1.875rem)] font-bold tracking-[-0.045em] text-gray-950 dark:text-white">
            {title}
          </h1>

          <p className="mx-auto mt-1 max-w-full break-words text-sm leading-6 text-gray-500 dark:text-gray-400">
            {subtitle}
          </p>
        </header>
        {children}
      </section>
    </div>
  );
}
