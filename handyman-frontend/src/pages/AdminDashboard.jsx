import CreateBooking from "./CreateBooking";
import BookingList from "./BookingList";

function AdminDashboard() {
  return (
    <>
      <CreateBooking role="Admin" />
      <hr />
      <BookingList role="Admin" />
    </>
  );
}

export default AdminDashboard;
