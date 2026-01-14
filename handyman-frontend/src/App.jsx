import { useState, useRef } from "react";
import CreateBooking from "./pages/CreateBooking";
import BookingList from "./pages/BookingList";
import "./index.css";

function App() {
  const [role, setRole] = useState("Admin");
  const refreshRef = useRef(null);

  return (
    <div style={{ padding: "20px" }}>
      <h1>Handyman Booking System</h1>

    <div className="role-bar">
      <span>Logged in as</span>
      <select value={role} onChange={(e) => setRole(e.target.value)}>
      <option value="Admin">Admin</option>
      <option value="Dispatcher">Dispatcher</option>
      <option value="Technician">Technician</option>
      </select>
    </div>


      {role === "Admin" && (
        <CreateBooking
          role={role}
          onSuccess={() => refreshRef.current && refreshRef.current()}
        />
      )}

      <BookingList
        role={role}
        registerRefresh={(fn) => (refreshRef.current = fn)}
      />
    </div>
  );
}

export default App;
