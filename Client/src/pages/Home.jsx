import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { FiArrowUpRight, FiCalendar, FiMapPin, FiSearch } from "react-icons/fi";
import CampusStory from "../components/CampusStory";
import api from "../utils/axios";
import "./Home.css";

const samples = [
  ["Technical", "Hack the Campus", "Innovation Lab", "Hack the", "Campus", "#b7a1ff"],
  ["Cultural", "Echoes Music Festival", "Open Air Theatre", "Echoes", "Live", "#ff9e75"],
  ["Sports", "Intercollege Basketball Cup", "Sports Complex", "Hoops", "Cup", "#b4e5b9"],
  ["Entrepreneurship", "Startup Pitch Night", "Founders Hall", "Pitch", "Night", "#ffda72"],
  ["Alumni Networking", "Alumni Connect", "Campus Café", "Grad", "Meet", "#98cfff"],
  ["Creative Arts", "Printmaking Workshop", "Design Studio", "Print", "Club", "#ffafd0"],
  ["Career Development", "Career Fair", "Main Auditorium", "Career", "Fair", "#a3e6da"],
].map(([category, title, location, line1, line2, color], index) => ({
  category, title, location, line1, line2, color, sample: true,
  date: new Date(Date.now() + (index + 1) * 3 * 86400000),
}));

const domains = [
  /tech|hack|coding|programming/i, /cultur|music|dance|fest|party/i, /sport|cricket|football/i,
  /entrepreneur|startup|business/i, /alumni/i, /arts?|creative|design/i, /career|placement|internship/i,
];

function domain(category) {
  const index = domains.findIndex(pattern => pattern.test(category));
  return samples[index]?.category || category?.trim() || "Other";
}

function Poster({ event }) {
  const [failed, setFailed] = useState(false);
  if (event.image && !failed) {
    return <img src={event.image} alt="" loading="lazy" onError={() => setFailed(true)} />;
  }
  const index = samples.findIndex(item => item.category === domain(event.category));
  const art = samples[index] || samples[0];
  return (
    <svg viewBox="0 0 380 210" aria-hidden="true" style={{ background: art.color }}>
      <g transform="translate(310 110)" fill="none" stroke="#19181c" strokeWidth="3">
        {Array.from({length: 19}, (_, i) => {
          if (index % 3 === 1) return <ellipse key={i} rx="130" ry="30" transform={`rotate(${i * 10})`} />;
          if (index % 3 === 2) return <circle key={i} r={140 - i * 5} cx={20 - 4*i} cy={i*2} />;
          return <rect key={i} x="-100" y="-100" width="200" height="200" transform={`rotate(${i*4}) scale(${1-i*.045})`} />;
        })}
      </g>
      {event.sample && <g fontSize="47" fontWeight="800" letterSpacing="-3" fill="#19181c">
        <text x="20" y="98">{art.line1}</text><text x="20" y="141">{art.line2}</text>
      </g>}
    </svg>
  );
}

function EventCard({ event }) {
  const Wrapper = event.sample ? "article" : Link;
  return (
    <Wrapper className="event-card" to={event.sample ? undefined : `/events/${event._id}`}>
      <div className="cover">
        <Poster event={event} />
        <span>{event.sample ? "Sample" : event.ticketPrice ? `₹${event.ticketPrice}` : "Free"}</span>
      </div>
      <small>{event.category || "Event"}</small>
      <h3><span>{event.title}</span>{!event.sample && <FiArrowUpRight />}</h3>
      <p><FiCalendar />{new Date(event.date).toLocaleDateString(undefined, {
        day: "numeric", month: "short", year: "numeric",
      })}</p>
      <p><FiMapPin /><span>{event.location}</span></p>
      {!event.sample && <p>{event.totalSeats > 0 ? `${event.availableSeats} of ${event.totalSeats} seats remaining` : "View details"}</p>}
    </Wrapper>
  );
}

export default function Home() {
  const [events, setEvents] = useState([]);
  const [status, setStatus] = useState("loading");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const location = useLocation();

  useEffect(() => {
    if (location.hash === "#events") document.getElementById("events")?.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [location]);

  useEffect(() => {
    if (status !== "loading") return;
    const controller = new AbortController();
    api.get("/events", { signal: controller.signal }).then(({ data }) => {
      if (!Array.isArray(data)) throw new Error("Invalid events response");
      setEvents(data);
      setStatus("ready");
    }).catch(() => {
      if (!controller.signal.aborted) setStatus("error");
    });
    return () => controller.abort();
  }, [status]);

  const categories = new Set(["All", ...samples.map(item => item.category), ...events.map(item => domain(item.category))]);
  const query = search.trim().toLowerCase();
  function matches(event) {
    const group = domain(event.category);
    return (category === "All" || category === group) &&
      [event.title, event.category, group, event.location].some(value => {
        const term = value?.trim().toLowerCase();
        return term && (term.includes(query) || (value === event.category && query.includes(term)));
      });
  }
  const today = new Date().setHours(0, 0, 0, 0);
  const ordered = events.filter(matches).sort((a, b) => new Date(a.date) - new Date(b.date));
  const live = ordered.filter(event => new Date(event.date) >= today);
  const past = ordered.filter(event => new Date(event.date) < today).reverse();
  const examples = samples.filter(matches);

  return (
    <div className="homepage">
      <CampusStory onExplore={name => {
        setSearch("");
        setCategory(name);
        const target = document.getElementById("events");
        target.focus({ preventScroll: true });
        target.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
      }} />
      <section id="events" tabIndex={-1} aria-labelledby="event-heading">
        <div className="event-tools">
          <h2 id="event-heading">Upcoming events</h2>
          <label><FiSearch /><input type="search" aria-label="Search events" placeholder="Search events..." value={search} onChange={e => setSearch(e.target.value)} /></label>
        </div>
        <div className="categories" role="group" aria-label="Filter by category">
          {[...categories].map(name => (
            <button key={name} aria-pressed={category === name} onClick={() => setCategory(name)}>{name}</button>
          ))}
        </div>
        <div role="status">
          {status === "loading" && "Loading campus events…"}
          {status === "error" && <>Couldn’t load campus events. <button onClick={() => setStatus("loading")}>Try again</button></>}
          {status === "ready" && !live.length && (query || category !== "All" ? "No matching upcoming campus events." : "No upcoming campus events posted yet.")}
          {past.length > 0 && !live.length && <a href="#past">View past events ({past.length})</a>}
          {!live.length && !examples.length && (query || category !== "All") && <button onClick={() => {setSearch(""); setCategory("All");}}>Clear filters</button>}
        </div>
        <div className="event-grid">
          {live.map(event => <EventCard key={event._id} event={event} />)}
        </div>
        {examples.length > 0 && (
          <section aria-label="Sample events" className="examples">
            {live.length > 0 && <h2>Sample events</h2>}
            <div className="event-grid">
              {examples.map(event => <EventCard key={event.category} event={event} />)}
            </div>
          </section>
        )}
        {past.length > 0 && (
          <section id="past" className="examples">
            <h2>Past events</h2>
            <div className="event-grid">
              {past.map(event => <EventCard key={event._id} event={event} />)}
            </div>
          </section>
        )}
      </section>
      <footer>© {new Date().getFullYear()} Gatherr <a href="#">Back to top ↑</a></footer>
    </div>
  );
}
