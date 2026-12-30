import { useEffect, useRef } from "react";
import { FaWhatsapp } from "react-icons/fa";
import { FiCheck, FiSearch, FiMusic, FiMousePointer, FiMapPin } from "react-icons/fi";
import "./FestStory.css";

const stops = [
  ["Where’s the link?", "The fest link gets buried in your WhatsApp group."],
  ["Find it on Gatherr.", "Search for Echoes and check the time and venue."],
  ["Save your spot.", "Register for the fest and complete verification."],
  ["You’re in!", "Your ticket is ready. See you at the fest!"],
];

function Route() {
  const path = "M 125 95 C 330 95 305 36 433 36 C 614 36 628 310 474 310 S 65 275 65 440 S 323 466 485 515 C 630 559 590 725 520 725";
  return (
    <svg className="map-route" viewBox="0 0 650 920" preserveAspectRatio="none"
      fill="none" strokeLinecap="round" aria-hidden="true">
      <path d={path} strokeDasharray="4 7" vectorEffect="non-scaling-stroke" />
      <path d={path} className="travelled" pathLength="1" strokeDasharray="1" />
    </svg>
  );
}

function Chat() {
  return (
    <div className="fest-chat">
      <div><FaWhatsapp /> Campus crew</div>
      <div className="chat-window">
        <div className="chat-stream">
          <span>Echoes fest is back! 🎸<br /><u>forms.gle/echoes</u></span>
          <span>Who’s going?</span>
          <span>Count me in!</span>
          <span>Lunch at 1?</span>
          <span>Meet by the library</span>
          <span>Wait, where’s the link?</span>
        </div>
      </div>
    </div>
  );
}

function FestPreview({ registration }) {
  return (
    <div className="fest-preview">
      <div className="fest-brand"><img src="/favicon.svg" alt="g" />atherr</div>
      {!registration && <div className="fest-search"><FiSearch /><span>Echoes</span></div>}
      <div className="fest-result">
        <div className="fest-poster"><FiMusic /> Echoes</div>
        <b>Echoes Music Festival</b>
        <small>12 Mar · 6 PM · Open Air Theatre</small>
      </div>
      {registration && <div className="fest-register">
        <span>Register</span><span><FiCheck /> Registered</span><FiMousePointer />
      </div>}
    </div>
  );
}

function Ticket() {
  return (
    <div className="fest-ticket">
      <div className="fest-brand"><img src="/favicon.svg" alt="g" />atherr <small>DEMO</small></div>
      <b>Echoes Music Festival</b>
      <span>12 Mar · 6 PM</span>
      <span><FiMapPin /> Open Air Theatre</span>
      <div className="fest-stub"><div />ADMIT ONE</div>
    </div>
  );
}

const scenes = [<Chat key="chat" />, <FestPreview key="search" />,
  <FestPreview key="register" registration />, <Ticket key="ticket" />];
const clamp = value => Math.max(0, Math.min(1, value));

export default function FestStory() {
  const map = useRef(null);
  useEffect(() => {
    const panel = map.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame;
    function update() {
      frame = null;
      const box = panel.getBoundingClientRect();
      // Follow the four scenes as they cross the middle of the viewport.
      const p = reduced.matches ? 1 : clamp((window.innerHeight * .56 - box.top - box.height * .08) / (box.height * .74));
      const vars = panel.style;
      vars.setProperty("--route", p);
      vars.setProperty("--chat", clamp(p / .19));
      vars.setProperty("--find", clamp((p - .20) / .13));
      vars.setProperty("--tap", clamp((p - .46) / .14));
      vars.setProperty("--done", clamp((p - .60) / .06));
      vars.setProperty("--ticket", clamp((p - .77) / .13));
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    reduced.addEventListener("change", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      reduced.removeEventListener("change", schedule);
    };
  }, []);

  return (
    <div className="fest-track">
        <strong>Why Gatherr?</strong>
        <h2>From campus chaos to one place.</h2>
        <div ref={map} className="fest-path">
          <Route />
          <ol>
            {stops.map(([title, text], index) => (
              <li key={title}>
                <div className="fest-scene" aria-hidden="true">{scenes[index]}</div>
                <h3><span>{index + 1}</span>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </div>
    </div>
  );
}
