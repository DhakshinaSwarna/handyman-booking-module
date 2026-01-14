import { useState } from "react";
import api from "../api/axios";

function CreateBooking({ role, onSuccess }) {
  const [form, setForm] = useState({
    customer_name: "",
    customer_phone: "",
    service_category: "",
    job_description: "",
    service_address: "",
    scheduled_time: "",
    pricing_type: ""
  });

  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const submitBooking = () => {
    setError("");

    // ---- FRONTEND VALIDATION (IMPORTANT) ----
    for (const key in form) {
      if (!form[key]) {
        setError("All fields are required");
        return;
      }
    }

    const selectedTime = new Date(form.scheduled_time);
    const now = new Date();

    if (selectedTime <= now) {
      setError("Scheduled time must be in the future");
      return;
    }

    // 🔥 DO NOT convert to ISO (prevents UTC bug)
    api.post(
      "/bookings/",
      {
        ...form,
        scheduled_time: new Date(form.scheduled_time).toISOString()
      },
      {
        headers: { "x-role": role }
      }
    )
      .then(() => {
        alert("Booking created successfully");

        setForm({
          customer_name: "",
          customer_phone: "",
          service_category: "",
          job_description: "",
          service_address: "",
          scheduled_time: "",
          pricing_type: ""
        });

        onSuccess && onSuccess();
      })
      .catch((err) => {
        setError(err.response?.data?.detail || "Create booking failed");
      });
  };

  return (
    <div className="container">
      <h2>Create Booking</h2>

      <div className="form-grid">
        <input name="customer_name" placeholder="Customer Name"
          value={form.customer_name} onChange={handleChange} />

        <input name="customer_phone" placeholder="Phone Number"
          value={form.customer_phone} onChange={handleChange} />

        <input name="service_category" placeholder="Service Category"
          value={form.service_category} onChange={handleChange} />

        <input name="job_description" placeholder="Job Description"
          value={form.job_description} onChange={handleChange} />

        <input name="service_address" placeholder="Service Address"
          value={form.service_address} onChange={handleChange} />

        <input type="datetime-local" name="scheduled_time"
          value={form.scheduled_time} onChange={handleChange} />

        <select name="pricing_type"
          value={form.pricing_type}
          onChange={handleChange}
          className="full">
          <option value="">Select Pricing</option>
          <option value="Fixed">Fixed</option>
          <option value="Hourly">Hourly</option>
          <option value="Hybrid">Hybrid</option>
        </select>

        <button className="btn-success full" onClick={submitBooking}>
          Create Booking
        </button>
      </div>

      {error && <p className="error">{error}</p>}
    </div>
  );
}

export default CreateBooking;
