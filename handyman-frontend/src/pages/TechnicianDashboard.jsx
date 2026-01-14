import { useEffect, useState } from "react";
import api from "../api/axios";

function TechnicianDashboard() {
  const [jobs, setJobs] = useState([]);

  const loadJobs = () => {
    api.get("/bookings/technician/jobs", {
      headers: { "x-role": "Technician" }
    }).then(res => setJobs(res.data));
  };

  useEffect(() => {
    loadJobs();
  }, []);

  const startJob = (id) => {
    api.put(`/bookings/${id}/start`, {}, {
      headers: { "x-role": "Technician" }
    }).then(() => loadJobs());
  };

  const completeJob = (id) => {
    api.put(`/bookings/${id}/complete`, {}, {
      headers: { "x-role": "Technician" }
    }).then(() => loadJobs());
  };

  return (
    <div>
      <h2>Technician Dashboard</h2>

      <table border="1" cellPadding="8">
        <thead>
          <tr>
            <th>ID</th>
            <th>Service</th>
            <th>Schedule</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {jobs.map(j => (
            <tr key={j.booking_id}>
              <td>{j.booking_id}</td>
              <td>{j.service_category}</td>
              <td>{new Date(j.scheduled_time).toLocaleString()}</td>
              <td>{j.status}</td>
              <td>
                {j.status === "ASSIGNED" && (
                  <button onClick={() => startJob(j.booking_id)}>
                    Start
                  </button>
                )}
                {j.status === "IN_PROGRESS" && (
                  <button onClick={() => completeJob(j.booking_id)}>
                    Complete
                  </button>
                )}
                {j.status === "COMPLETED" && "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default TechnicianDashboard;
