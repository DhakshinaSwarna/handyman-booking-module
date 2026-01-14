from sqlalchemy.orm import Session
from models.customer import Customer
from models.booking import Booking
from datetime import datetime

def create_booking(db: Session, data):
    # Check if customer exists
    customer = db.query(Customer).filter(
        Customer.phone == data.customer_phone
    ).first()

    if not customer:
        customer = Customer(
            name=data.customer_name,
            phone=data.customer_phone
        )
        db.add(customer)
        db.commit()
        db.refresh(customer)

    # Validate date
    if data.scheduled_time < datetime.utcnow():
        raise ValueError("Schedule cannot be in the past")

    booking = Booking(
        customer_id=customer.id,
        service_category=data.service_category,
        job_description=data.job_description,
        scheduled_time=data.scheduled_time,
        pricing_type=data.pricing_type,
        status="NEW"
    )

    db.add(booking)
    db.commit()
    db.refresh(booking)

    return booking
