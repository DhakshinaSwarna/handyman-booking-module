import { useEffect, useState } from "react";
import api from "../api/axios";

function BookingDetail({ bookingId, onBack }) {
  const [booking, setBooking] = useState(null);

  const loadDetail = () => {
    api.get(`/bookings/${bookingId}`)
      .then(res => setBooking(res.data))
      .catch(err => console.error(err));
  };

  useEffect(() => {
    loadDetail();
  }, [bookingId]);

  const confirmBooking = () => {
    api.put(`/bookings/${bookingId}/confirm`)
      .then(() => loadDetail());
  };

  const assignBooking = () => {
    api.put(`/bookings/${bookingId}/assign`)
      .then(() => loadDetail());
  };

  if (!booking) return <div>Loading...</div>;

  return (
    <div style={{ padding: 20 }}>
      <h2>Booking Detail</h2>

      <p><b>Status:</b> {booking.status}</p>
      <p><b>Customer:</b> {booking.customer.name}</p>
      <p><b>Phone:</b> {booking.customer.phone}</p>
      <p><b>Service:</b> {booking.job.service_category}</p>
      <p><b>Description:</b> {booking.job.description}</p>
      <p><b>Schedule:</b> {new Date(booking.schedule).toLocaleString()}</p>
      <p><b>Pricing:</b> {booking.pricing_type}</p>

      {booking.status === "NEW" && (
        <button onClick={confirmBooking}>Confirm</button>
      )}

      {booking.status === "CONFIRMED" && (
        <button onClick={assignBooking}>Assign</button>
      )}

      <br /><br />
      <button onClick={onBack}>Back</button>
    </div>
  );
}

export default BookingDetail;
