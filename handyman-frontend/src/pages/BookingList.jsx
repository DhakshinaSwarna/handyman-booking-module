import { useEffect, useState } from "react";
import api from "../api/axios";

function BookingList({ role, registerRefresh }) {
  const [bookings, setBookings] = useState([]);
  const [showCancelled, setShowCancelled] = useState(false);

  // ---------- LOAD BOOKINGS ----------
  const loadBookings = (overrideShowCancelled = showCancelled) => {
    let url = "/bookings/";
    const params = {};

    // Technician uses dedicated endpoint
    if (role === "Technician") {
      url = "/bookings/technician/jobs";
    } else {
      if (overrideShowCancelled) {
        params.status = "CANCELLED";
      }
    }

    api
      .get(url, {
        headers: { "x-role": role },
        params
      })
      .then((res) => setBookings(res.data));
  };

  // ---------- INITIAL LOAD + REFRESH HOOK ----------
  useEffect(() => {
    setShowCancelled(false);
    loadBookings(false);

    if (registerRefresh) {
      registerRefresh(() => loadBookings(false));
    }
  }, [role]);

  // ---------- ACTIONS ----------
  const confirmBooking = (id) =>
    api
      .put(`/bookings/${id}/confirm`, {}, { headers: { "x-role": role } })
      .then(() => loadBookings());

  const assignBooking = (id) =>
    api
      .put(`/bookings/${id}/assign`, {}, { headers: { "x-role": role } })
      .then(() => loadBookings());

const cancelBooking = (id) => {
  const reason = prompt("Cancel reason?");
  if (!reason || !reason.trim()) return;

  api.put(
    `/bookings/${id}/cancel`,
    null,
    {
      headers: { "x-role": "Admin" },
      params: { reason }
    }
  ).then(() => {
    // stay in normal view after cancel
    loadBookings(false);
  });
};


  const startJob = (id) =>
    api
      .put(`/bookings/${id}/start`, {}, {
        headers: { "x-role": "Technician" }
      })
      .then(() => loadBookings());

  const completeJob = (id) =>
    api
      .put(`/bookings/${id}/complete`, {}, {
        headers: { "x-role": "Technician" }
      })
      .then(() => loadBookings());

  // ---------- UI ----------
  return (
    <div className="container">
      <h2>{role} Dashboard</h2>

      {/* SHOW / HIDE CANCELLED */}
      {role !== "Technician" && (
        <div style={{ marginBottom: "15px" }}>
          <button
            className="btn-warning"
            onClick={() => {
              const next = !showCancelled;
              setShowCancelled(next);
              loadBookings(next);
            }}
          >
            {showCancelled ? "Hide Cancelled" : "Show Cancelled"}
          </button>
        </div>
      )}

      {/* TABLE */}
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Customer</th>
            <th>Service</th>
            <th>Schedule</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {bookings.map((b) => (
            <tr key={b.booking_id}>
              <td>{b.booking_id}</td>
              <td>{b.customer_name}</td>
              <td>{b.service_category}</td>
              <td>{new Date(b.scheduled_time).toLocaleString()}</td>
              <td>
                <span className={`badge ${b.status}`}>{b.status}</span>
              </td>
              <td className="action-buttons">
                {/* Dispatcher */}
                {role === "Dispatcher" && b.status === "NEW" && (
                  <button className="btn-success" onClick={() => confirmBooking(b.booking_id)}>
                    Confirm
                  </button>
                )}

                {role === "Dispatcher" && b.status === "CONFIRMED" && (
                  <button className="btn-primary" onClick={() => assignBooking(b.booking_id)}>
                    Assign
                  </button>
                )}

                {/* Technician */}
                {role === "Technician" && b.status === "ASSIGNED" && (
                  <button className="btn-start" onClick={() => startJob(b.booking_id)}>
                    Start Job
                  </button>
                )}

                {role === "Technician" && b.status === "IN_PROGRESS" && (
                  <button className="btn-complete" onClick={() => completeJob(b.booking_id)}>
                    Complete Job
                  </button>
                )}

                {/* Admin */}
                {role === "Admin" && b.status !== "CANCELLED" && (
                  <button className="btn-danger" onClick={() => cancelBooking(b.booking_id)}>
                    Cancel
                  </button>
                )}

                {(b.status === "COMPLETED" || b.status === "CANCELLED") && "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default BookingList;
