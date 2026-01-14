from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from datetime import datetime
from database import Base

class Booking(Base):
    __tablename__ = "bookings"

    id = Column(Integer, primary_key=True)
    customer_id = Column(Integer, ForeignKey("customers.id"))

    service_category = Column(String, nullable=False)
    job_description = Column(String, nullable=False)
    service_address = Column(String, nullable=False)
    scheduled_time = Column(DateTime, nullable=False)
    pricing_type = Column(String, nullable=False)

    status = Column(String, default="NEW")
    cancel_reason = Column(String, nullable=True)

    created_by = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)
    modified_by = Column(String, nullable=True)
    modified_at = Column(DateTime, nullable=True)
