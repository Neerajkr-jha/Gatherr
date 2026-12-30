import { useState } from "react";
import { Link } from "react-router-dom";
import { FiArrowUpRight, FiCalendar, FiMail, FiMapPin, FiUser } from "react-icons/fi";
import { PiTicketBold, PiMusicNotesBold, PiCodeBold } from "react-icons/pi";
import "./BookingOverview.css";
import BookingFilters from "./BookingFilters";

function TicketArt() {
  return (
    <div className="profile-art" aria-hidden="true">
      <svg viewBox="0 0 340 150" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path strokeDasharray="5 6" d="M0 104C75 109 121 38 68 49S89 159 198 89S327 19 339 76" />
        <path strokeWidth="3" strokeLinecap="round" d="M99 35l-12 -8m23 2 -4 -13m158 94 16 4m-21 6 9 11" />
        <path fill="currentColor" stroke="none" d="M48 95q1 14 13 15q-12 1-13 15q-1-14-13-15q12-1 13-15M278 16q1 10 10 11q-9 1-10 11q-1-10-10-11q9-1 10-11"/>
      </svg>
      <span><PiCodeBold /></span>
      <span><PiMusicNotesBold /></span>
    </div>
  );
}

function BookingCard({ booking, formatDate, cancellingId, payingId, onCancel, onPay }) {
  const { eventId: event, status, amount, paymentStatus, _id } = booking;
  const cancelled = status === "cancelled";
  const paymentDue = status === "confirmed" && paymentStatus === "not_paid" && amount > 0;
  const price = amount === 0 ? "Free" : `₹${amount}`;

  return (
    <article className="booking-ticket">
      <div className="booking-top">
        <span className={`booking-state ${status}`}>{status}</span>
        <span>{paymentStatus === "paid" && "Paid · "}{price}</span>
      </div>
      <h3 title={event?.title}>{event?.title || "Event unavailable"}</h3>
      {event ? (
        <>
          <p><FiCalendar />{formatDate(event.date)}</p>
          {event.location && <p><FiMapPin /><span title={event.location}>{event.location}</span></p>}
        </>
      ) : <p>Details for this event are no longer available.</p>}
      <small>Requested {formatDate(booking.bookedAt)}</small>
      <div className="booking-actions">
        {event && !cancelled ? (
          <>
            <Link to={`/events/${event._id}`}>View event <FiArrowUpRight /></Link>
            <button type="button" disabled={cancellingId !== null || payingId === _id}
              onClick={() => onCancel(_id)} aria-label={`Cancel booking for ${event.title}`}>
              {cancellingId === _id ? "Cancelling…" : "Cancel"}
            </button>
            {paymentDue && (
              <button type="button" className="booking-primary" disabled={payingId !== null || cancellingId === _id}
                aria-label={payingId === _id ? "Processing payment" : `Pay ${price} for ${event.title}`}
                onClick={() => onPay(booking)}>
                {payingId === _id ? "Paying…" : "Pay now"}
              </button>
            )}
          </>
        ) : <p>{cancelled ? "Booking cancelled" : "Event unavailable"}</p>}
      </div>
    </article>
  );
}

export default function BookingOverview({ user, bookings, failed, loading, retry, ...actions }) {
  const [filter, setFilter] = useState("All");
  const visible = filter === "All" ? bookings : bookings.filter(item => item.status === filter.toLowerCase());
  const initials = user.name?.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join("");
  const showFilters = !loading && !failed && bookings.length > 0;

  return (
    <div className="booking-overview">
      <header className="profile-banner">
        <div className="profile-initials" aria-hidden="true">{initials || <FiUser />}</div>
        <div className="profile-info">
          <span>My profile</span>
          <h1>{user.name || "My account"}</h1>
          {user.email && <p><FiMail />{user.email}</p>}
        </div>
        <TicketArt />
      </header>
      <section aria-labelledby="bookings-title">
        <div className="booking-heading">
          <h2 id="bookings-title">My bookings</h2>
          {showFilters && <Link className="booking-primary" to="/#events">Explore events <FiArrowUpRight /></Link>}
        </div>
        {showFilters && (
          <BookingFilters bookings={bookings} filter={filter} onChange={setFilter} />
        )}
        {loading || failed || visible.length === 0 ? (
          <div className="booking-empty" role="status">
            <PiTicketBold aria-hidden="true" />
            {loading ? <p>Loading your bookings…</p> : failed ? (
              <>
                <h3>We couldn’t load your bookings</h3>
                <button type="button" className="booking-primary" onClick={retry}>Try again</button>
              </>
            ) : bookings.length === 0 ? (
              <>
                <h3>No bookings yet</h3>
                <p>When you register for an event, your booking will appear here.</p>
                <Link to="/#events" className="booking-primary">Explore events <FiArrowUpRight /></Link>
              </>
            ) : (
              <>
                <h3>No {filter.toLowerCase()} bookings</h3>
                <button type="button" className="booking-primary" onClick={() => setFilter("All")}>Show all bookings</button>
              </>
            )}
          </div>
        ) : (
          <div className="booking-grid">
            {visible.map(booking => <BookingCard key={booking._id} booking={booking} {...actions} />)}
          </div>
        )}
      </section>
    </div>
  );
}
