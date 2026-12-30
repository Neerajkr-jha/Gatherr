import FestStory from "./FestStory";
import {
  PiBasketballBold, PiCodeBold, PiConfettiBold, PiCpuBold, PiGraduationCapBold,
  PiGuitarBold, PiMicrophoneStageBold, PiPaintBrushBold, PiTerminalWindowBold,
} from "react-icons/pi";
import { FaWhatsapp, FaInstagram, FaRegEnvelope, FaRegListAlt } from "react-icons/fa";

const sources = {
  WhatsApp: FaWhatsapp,
  Instagram: FaInstagram,
  Email: FaRegEnvelope,
  "Google Forms": FaRegListAlt,
};

// Coordinates are offsets from the mark in the 1100 × 260 illustration.
const cards = [
  ["Hackathon", PiCodeBold, "Google Forms", "#dfd5ff", -420, -80, -9],
  ["Alumni Meet", PiGraduationCapBold, "Email", "#ffe5aa", -182, -73, 7],
  ["Sports Day", PiBasketballBold, "WhatsApp", "#ffd5bb", -326, 4, 6],
  ["Coding Contest", PiTerminalWindowBold, "WhatsApp", "#cce7ff", -453, 82, -5],
  ["Workshops", PiPaintBrushBold, "Instagram", "#cef0dc", -188, 81, -8],
  ["Cultural Fest", PiGuitarBold, "Instagram", "#ffcfe2", 205, -78, -7],
  ["Tech Talks", PiCpuBold, "Google Forms", "#cce7ff", 438, -53, 10],
  ["Freshers’ Party", PiConfettiBold, "WhatsApp", "#e1d4ff", 190, 64, 8],
  ["Annual Party", PiMicrophoneStageBold, "Instagram", "#ffebaf", 430, 76, -6],
];

const topics = {
  Hackathon: "Technical",
  "Alumni Meet": "Alumni Networking",
  "Sports Day": "Sports",
  "Coding Contest": "Technical",
  Workshops: "Creative Arts",
  "Cultural Fest": "Cultural",
  "Tech Talks": "Technical",
  "Freshers’ Party": "Cultural",
  "Annual Party": "Cultural",
};

export default function CampusStory({ onExplore }) {
  return (
    <section className="campus-story">
      <h1>One campus. <span>Endless experiences.</span></h1>
      <p>Everything happening on your campus, now in one place.</p>
      <div className="story-art" role="group" aria-label="Explore event categories">
        <svg aria-hidden="true" className="trails" viewBox="0 0 1100 260" fill="none" stroke="currentColor" strokeLinecap="round">
          <g strokeDasharray="5 6" strokeWidth="1.5" opacity=".46">
            <path d="M40 109 Q-6 173 108 166 T305 141 C442 88 454 171 520 133"/>
            <path d="M175 45 C232 60 279 13 250 12 S249 83 325 78 M385 50 Q498 27 520 126"/>
            <path d="M362 211 Q440 252 534 149 M567 123 Q626 14 734 42"/>
            <path d="M580 132 C674 152 789 54 858 123 S917 117 889 119 S866 189 991 212"/>
            <path d="M767 65 C840 84 849 5 974 66 M818 186 Q956 251 1001 172"/>
          </g>
          <g fill="currentColor" stroke="none">
            <path id="spark" d="M0 -13Q1 -1 11 0Q1 1 0 13Q-1 1 -11 0Q-1 -1 0 -13" transform="translate(540 33)"/>
            <path d="M599 201q1 13 13 14q-12 1 -13 14q-1 -13 -13 -14q12 -1 13 -14 M1060 121q1 11 10 12q-9 1 -10 12q-1 -11 -10 -12q9 -1 10 -12" />
          </g>
          <path d="M78 137l15 -4m-12 -5 6 15M808 227l14 5m-5 -10 -5 15M612 36l14 -6m-10 -4 6 14" strokeWidth="2"/>
          <path d="M464 111l-14 -5m23 -7 -12 -14m24 6 -4 -13 M622 163l14 8m-7 -20 16 2" stroke="#8764e9" strokeWidth="3"/>
        </svg>
        {cards.map(([label, Icon, source, color, x, y, angle], i) => {
          const Source = sources[source];
          return (
            <div key={label} className="story-position" style={{
              "--x": x / 11 + "cqw", "--y": y / 11 + "cqw", "--angle": angle + "deg",
              "--color": color, "--delay": -i * 0.73 + "s",
            }}>
              <button type="button" className="story-card" onClick={() => onExplore(topics[label])}
                aria-label={`${label} — browse ${topics[label]} events`}>
                <Icon className="subject" />
                <span>{label}<small><Source />{source}</small></span>
              </button>
            </div>
          );
        })}
        <div className="story-mark"><img src="/favicon.svg" alt="" /></div>
      </div>
      <FestStory />
      <p>No scattered forms. No endless group messages. No missed opportunities.</p>
      <strong>Discover. Book. Participate. Manage.</strong>
    </section>
  );
}
