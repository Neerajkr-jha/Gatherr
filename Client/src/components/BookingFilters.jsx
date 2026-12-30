const filters = ["All", "Pending", "Cancelled", "Confirmed"];

export default function BookingFilters({ bookings, filter, onChange }) {
  const counts = { all: bookings.length, pending: 0, cancelled: 0, confirmed: 0 };
  for (const booking of bookings) counts[booking.status]++;

  return (
    <div className="booking-filters" role="group" aria-label="Filter bookings by status">
      {filters.map(name => (
        <button key={name} type="button" aria-pressed={filter === name} onClick={() => onChange(name)}>
          {name} <span>{counts[name.toLowerCase()]}</span>
        </button>
      ))}
    </div>
  );
}
