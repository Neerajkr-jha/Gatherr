import { useState, useEffect, useContext, useCallback } from "react";
import { AuthContext } from "../context/AuthContext";
import api from "../utils/axios";
import { Link, Navigate } from "react-router-dom";
import {
  FiArrowUpRight, FiCalendar, FiCheck, FiClock, FiMail, FiMapPin,
  FiPlus, FiSearch, FiTrash2, FiUser, FiUsers, FiX,
} from "react-icons/fi";
import { PiCurrencyInrBold, PiTicketBold } from "react-icons/pi";
import BookingFilters from "../components/BookingFilters";
import "../components/BookingOverview.css";
import "./AdminDashboard.css";

const initialForm = {
  title: "", description: "", date: "", location: "", category: "",
  totalSeats: "", ticketPrice: "", imageUrl: "",
};

const fields = [
  ["title", "Event title", "text", "Enter event title"],
  ["category", "Category", "text", "e.g. Technology, Music"],
  ["date", "Event date", "date"],
  ["location", "Location", "text", "Enter venue or location"],
  ["totalSeats", "Total seats", "number", "Enter capacity"],
  ["ticketPrice", "Ticket price (₹)", "number", "Enter 0 for a free event"],
  ["imageUrl", "Image URL", "url", "https://example.com/image.jpg"],
  ["description", "Event description", "textarea", "Describe your event"],
];

function EventForm({ formData, setFormData, onSubmit, onCancel, saving }) {
  const now = new Date();
  const today = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0,10);
  return (
    <form id="new-event" className="admin-form" onSubmit={onSubmit}>
      <h2>Create new event</h2>
      {fields.map(([name, label, type, placeholder]) => {
        const props = {
          name, placeholder, required: true, value: formData[name],
          onChange: e => setFormData({ ...formData, [name]: e.target.value }),
        };
        return (
          <label key={name} className={type === "textarea" || type === "url" ? "wide" : ""}>
            {label}
            {type === "textarea" ? <textarea {...props} rows={3} /> :
              <input {...props} type={type} min={type === "date" ? today : type === "number" ? (name === "totalSeats" ? 1 : 0) : undefined} />}
          </label>
        );
      })}
      <div className="wide">
        <button type="submit" className="booking-primary" disabled={saving}>
          <FiPlus />{saving ? "Publishing…" : "Publish event"}
        </button>
        <button type="button" onClick={onCancel} disabled={saving}>Cancel</button>
      </div>
    </form>
  );
}

const AdminDashboard = () => {
  const { user } = useContext(AuthContext);
  const [section, setSection] = useState("Events");
  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");
  const [loadFailed, setLoadFailed] = useState(false);
  const [formData, setFormData] = useState(initialForm);
  const [events, setEvents] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showEventForm, setShowEventForm] = useState(false);
  const [savingEvent, setSavingEvent] = useState(false);
  const [actionId, setActionId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchData = useCallback((signal) => {
    return Promise.all([
      api.get("/events", { signal }),
      api.get("/bookings/my", { signal }),
    ]).then(([eventsRes, bookingsRes]) => {
      if (signal?.aborted) return;
      if (!Array.isArray(eventsRes.data) || !Array.isArray(bookingsRes.data)) {
        throw new Error("Invalid dashboard response");
      }
      setEvents(eventsRes.data);
      setBookings(bookingsRes.data);
      setLoadFailed(false);
    }).catch(() => {
      if (!signal?.aborted) setLoadFailed(true);
    }).finally(() => {
      if (!signal?.aborted) setLoading(false);
    });
  }, []);

  useEffect(() => {
    if (user?.role !== "admin") return;
    const controller = new AbortController();
    fetchData(controller.signal);
    return () => controller.abort();
  }, [user, fetchData]);

  const formatDate = (date) => {
    if (!date || Number.isNaN(new Date(date).getTime())) {
      return "Date unavailable";
    }

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const formatDateTime = (date) => {
    if (!date || Number.isNaN(new Date(date).getTime())) {
      return "Date unavailable";
    }

    return new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    setSavingEvent(true);
    setError("");
    setSuccess("");

    try {
      await api.post("/events", {
        ...formData,
        totalSeats: Number(formData.totalSeats),
        ticketPrice: Number(formData.ticketPrice),
      });

      setShowEventForm(false);
      setSection("Events");
      setQuery("");
      setFormData(initialForm);
      setSuccess("Event published successfully.");
      await fetchData();
    } catch (err) {
      setError(err.response?.data?.message || "Error creating event.");
    } finally {
      setSavingEvent(false);
    }
  };

  const handleDeleteEvent = async (id) => {
    if (!window.confirm("Are you sure you want to delete this event?")) {
      return;
    }

    setActionId(id);
    setError("");
    setSuccess("");

    try {
      await api.delete(`/events/${id}`);
      setSuccess("Event deleted successfully.");
      await fetchData();
    } catch (err) {
      setError(err.response?.data?.message || "Error deleting event.");
    } finally {
      setActionId(null);
    }
  };

  const handleConfirmBooking = async (id) => {
    setActionId(id);
    setError("");
    setSuccess("");

    try {
      await api.put(`/bookings/${id}/confirm`);
      setSuccess("Booking updated successfully.");
      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.message || "Error confirming booking."
      );
    } finally {
      setActionId(null);
    }
  };

  const handleCancelBooking = async (id) => {
    if (!window.confirm("Reject this user's booking request?")) {
      return;
    }

    setActionId(id);
    setError("");
    setSuccess("");

    try {
      await api.delete(`/bookings/${id}/cancel`);
      setSuccess("Booking request rejected.");
      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.message || "Error cancelling booking."
      );
    } finally {
      setActionId(null);
    }
  };

  if (user?.role !== "admin") return <Navigate to="/login" replace />;
  if (loading) return <p role="status" className="py-20 text-center">Loading admin dashboard…</p>;
  if (loadFailed) return (
    <div className="booking-overview">
      <div className="booking-empty" role="alert">
        <h2>Couldn’t load the dashboard</h2>
        <button type="button" className="booking-primary" onClick={() => { setLoading(true); fetchData(); }}>Try again</button>
      </div>
    </div>
  );

  const revenue = bookings.reduce(
    (sum, booking) =>
      booking.paymentStatus === "paid" &&
      booking.status === "confirmed"
        ? sum + Number(booking.amount || 0)
        : sum,
    0
  );

  const paidClients = new Set(
    bookings
      .filter(
        (booking) =>
          booking.paymentStatus === "paid" &&
          booking.status === "confirmed"
      )
      .map((booking) => booking.userId?._id)
      .filter(Boolean)
  ).size;

  const pendingBookings = bookings.filter(
    (booking) => booking.status === "pending"
  ).length;

  const stats = [
    ["Total events", events.length, FiCalendar, "#e1d6ff"],
    ["Pending requests", pendingBookings, FiClock, "#ffe5aa"],
    ["Paid attendees", paidClients, FiUsers, "#cce7ff"],
    ["Total revenue", `₹${revenue.toLocaleString("en-IN")}`, PiCurrencyInrBold, "#cef0dc"],
  ];
  const viewingEvents = section === "Events";
  const term = query.trim().toLowerCase();
  const matches = (...values) => !term || values.some(value => value?.toLowerCase().includes(term));
  const results = viewingEvents
    ? events.filter(event => matches(event.title, event.category, event.location))
    : bookings.filter(item => matches(item.eventId?.title, item.userId?.name, item.userId?.email));
  const visible = viewingEvents || filter === "All" ? results : results.filter(item => item.status === filter.toLowerCase());
  const busy = actionId !== null || savingEvent;

  return (
    <div className="booking-overview admin-dashboard">
      <header className="admin-header">
        <div>
          <span>Gatherr · Admin</span>
          <h1>Admin dashboard</h1>
        </div>
        <button type="button" className="booking-primary" disabled={busy}
          aria-expanded={showEventForm} aria-controls={showEventForm ? "new-event" : undefined}
          onClick={() => {
            setShowEventForm(!showEventForm);
            setError("");
            setSuccess("");
          }}>
          {showEventForm ? <><FiX />Close form</> : <><FiPlus />Create event</>}
        </button>
      </header>

      {error && <p className="admin-message" role="alert">{error}</p>}
      {success && <p className="admin-message" role="status">{success}</p>}
      {showEventForm && (
        <EventForm formData={formData} setFormData={setFormData} onSubmit={handleCreateEvent}
          saving={savingEvent} onCancel={() => {
            setShowEventForm(false);
            setFormData(initialForm);
            setError("");
          }} />
      )}

      <section aria-label="Dashboard statistics" className="admin-stats">
        {stats.map(([label, value, Icon, color]) => (
          <article key={label}>
            <span style={{background: color}}><Icon aria-hidden="true" /></span>
            <div><p>{label}</p><b>{value}</b></div>
          </article>
        ))}
      </section>

      <div className="admin-tools">
        <div role="group" aria-label="Manage events or bookings">
          {["Events", "Booking requests"].map(name => (
            <button type="button" key={name} aria-pressed={section === name}
              onClick={() => {
                if (section === name) return;
                setSection(name);
                setQuery("");
                setFilter("All");
              }}>
              {name} <span>{name === "Events" ? events.length : bookings.length}</span>
            </button>
          ))}
        </div>
        <label>
          <FiSearch aria-hidden="true" />
          <input type="search" value={query} onChange={e => setQuery(e.target.value)}
            aria-label={viewingEvents ? "Search events" : "Search booking requests"}
            placeholder={viewingEvents ? "Search events or venues…" : "Search events or attendees…"} />
        </label>
      </div>
      {!viewingEvents && <BookingFilters bookings={results} filter={filter} onChange={setFilter} />}

      {visible.length === 0 ? (
        <div className="booking-empty" role="status">
          <PiTicketBold aria-hidden="true" />
          <h3>{term || filter !== "All" ? "No matching results" : viewingEvents ? "No events yet" : "No booking requests yet"}</h3>
          {(term || filter !== "All") && (
            <button className="booking-primary" type="button" onClick={() => { setQuery(""); setFilter("All"); }}>Clear filters</button>
          )}
        </div>
      ) : (
        <section className="booking-grid" aria-label={section}>
          {viewingEvents ? visible.map(event => {
            const soldOut = Number(event.availableSeats) <= 0;
            return (
              <article key={event._id} className="booking-ticket">
                <div className="booking-top">
                  <span className={`booking-state ${soldOut ? "cancelled" : "confirmed"}`}>{soldOut ? "Sold out" : "Available"}</span>
                  <span>{event.ticketPrice ? `₹${event.ticketPrice}` : "Free"}</span>
                </div>
                <h3 title={event.title}>{event.title}</h3>
                <p><FiCalendar />{formatDate(event.date)}</p>
                <p><FiMapPin /><span title={event.location}>{event.location}</span></p>
                <small>{event.category || "Event"} · {event.availableSeats} of {event.totalSeats} seats left</small>
                <div className="booking-actions">
                  <Link to={`/events/${event._id}`}>View event <FiArrowUpRight /></Link>
                  <button type="button" disabled={busy} aria-label={`Delete ${event.title}`} onClick={() => handleDeleteEvent(event._id)}>
                    <FiTrash2 />{actionId === event._id ? "Deleting…" : "Delete"}
                  </button>
                </div>
              </article>
            );
          }) : visible.map(booking => {
            const { eventId: event, userId: attendee, _id, status, amount, paymentStatus } = booking;
            const processing = actionId === _id;
            return (
              <article key={_id} className="booking-ticket">
                <div className="booking-top">
                  <span className={`booking-state ${status}`}>{status}</span>
                  <span>
                    {amount > 0 && status !== "cancelled" && (paymentStatus === "paid" ? "Paid · " : "Unpaid · ")}
                    {amount === 0 ? "Free" : `₹${amount}`}
                  </span>
                </div>
                <h3 title={event?.title}>{event?.title || "Deleted event"}</h3>
                <p><FiUser />{attendee?.name || "Unknown user"}</p>
                <p><FiMail />{attendee?.email || "Email unavailable"}</p>
                <small>Requested {formatDateTime(booking.bookedAt)}
                  {event && <span className="block mt-1">{event.availableSeats > 0 ? `${event.availableSeats} seats left` : "Sold out"}</span>}
                </small>
                <div className="booking-actions">
                  {status === "pending" ? (
                    <>
                      <button type="button" className="booking-primary" disabled={busy || !event} onClick={() => handleConfirmBooking(_id)}>
                        <FiCheck />{processing ? "Processing…" : "Confirm booking"}
                      </button>
                      <button type="button" disabled={busy} onClick={() => handleCancelBooking(_id)}><FiX />Reject</button>
                    </>
                  ) : event ? <Link to={`/events/${event._id}`}>View event <FiArrowUpRight /></Link> : <p>Event unavailable</p>}
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
};

export default AdminDashboard;
