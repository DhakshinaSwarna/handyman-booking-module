from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime, timezone, date
from typing import Optional
from sqlalchemy.exc import IntegrityError

from database import SessionLocal
from models.customer import Customer
from models.booking import Booking
from schemas.booking_schema import BookingCreate
from utils.validators import get_user_role

router = APIRouter(prefix="/bookings", tags=["Bookings"])


# ---------------- DB DEP ----------------
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# ---------------- CREATE BOOKING ----------------
@router.post("/")
def create_booking(
    data: BookingCreate,
    db: Session = Depends(get_db),
    role: str = Depends(get_user_role)
):
    if role not in ["Admin", "Dispatcher"]:
        raise HTTPException(status_code=403, detail="Access denied")

    # ---- DATE VALIDATION ----
    if data.scheduled_time < datetime.now(timezone.utc):
        raise HTTPException(status_code=400, detail="Schedule cannot be in the past")

    # ---- CUSTOMER LOOKUP (SAFE) ----
    customer = db.query(Customer).filter(
        Customer.phone == data.customer_phone
    ).first()

    if not customer:
        customer = Customer(
            name=data.customer_name,
            phone=data.customer_phone
        )
        db.add(customer)
        try:
            db.commit()
            db.refresh(customer)
        except IntegrityError:
            # phone already exists → rollback and reuse
            db.rollback()
            customer = db.query(Customer).filter(
                Customer.phone == data.customer_phone
            ).first()

    # ---- CREATE BOOKING ----
    booking = Booking(
        customer_id=customer.id,
        service_category=data.service_category,
        job_description=data.job_description,
        service_address=data.service_address,
        scheduled_time=data.scheduled_time,
        pricing_type=data.pricing_type,
        status="NEW",
        created_by=role
    )

    db.add(booking)
    db.commit()
    db.refresh(booking)

    # ---- STATUS LOG ----
    from models.booking_status_log import BookingStatusLog
    db.add(BookingStatusLog(
        booking_id=booking.id,
        old_status=None,
        new_status="NEW",
        changed_by=role
    ))
    db.commit()

    return {
        "message": "Booking created successfully",
        "booking_id": booking.id
    }


# ---------------- CONFIRM BOOKING ----------------
@router.put("/{booking_id}/confirm")
def confirm_booking(
    booking_id: int,
    db: Session = Depends(get_db),
    role: str = Depends(get_user_role)
):
    if role not in ["Admin", "Dispatcher"]:
        raise HTTPException(status_code=403, detail="Access denied")

    booking = db.query(Booking).filter(Booking.id == booking_id).first()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")

    if booking.status != "NEW":
        raise HTTPException(status_code=400, detail="Only NEW bookings can be confirmed")

    from models.booking_status_log import BookingStatusLog
    old = booking.status
    booking.status = "CONFIRMED"
    booking.modified_by = role
    booking.modified_at = datetime.now(timezone.utc)

    db.add(BookingStatusLog(
        booking_id=booking.id,
        old_status=old,
        new_status="CONFIRMED",
        changed_by=role
    ))
    db.commit()

    return {"message": "Booking confirmed"}


# ---------------- ASSIGN BOOKING ----------------
@router.put("/{booking_id}/assign")
def assign_booking(
    booking_id: int,
    db: Session = Depends(get_db),
    role: str = Depends(get_user_role)
):
    if role not in ["Admin", "Dispatcher"]:
        raise HTTPException(status_code=403, detail="Access denied")

    booking = db.query(Booking).filter(Booking.id == booking_id).first()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")

    if booking.status != "CONFIRMED":
        raise HTTPException(status_code=400, detail="Only CONFIRMED bookings can be assigned")

    from models.booking_status_log import BookingStatusLog
    old = booking.status
    booking.status = "ASSIGNED"
    booking.modified_by = role
    booking.modified_at = datetime.now(timezone.utc)

    db.add(BookingStatusLog(
        booking_id=booking.id,
        old_status=old,
        new_status="ASSIGNED",
        changed_by=role
    ))
    db.commit()

    return {"message": "Booking assigned"}


# ---------------- CANCEL BOOKING ----------------
@router.put("/{booking_id}/cancel")
def cancel_booking(
    booking_id: int,
    reason: str,
    db: Session = Depends(get_db),
    role: str = Depends(get_user_role)
):
    if role != "Admin":
        raise HTTPException(status_code=403, detail="Only Admin can cancel")

    booking = db.query(Booking).filter(Booking.id == booking_id).first()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")

    from models.booking_status_log import BookingStatusLog
    old = booking.status
    booking.status = "CANCELLED"
    booking.cancel_reason = reason
    booking.modified_by = role
    booking.modified_at = datetime.now(timezone.utc)

    db.add(BookingStatusLog(
        booking_id=booking.id,
        old_status=old,
        new_status="CANCELLED",
        changed_by=role
    ))
    db.commit()

    return {"message": "Booking cancelled"}


# ---------------- LIST BOOKINGS (WITH DATE FILTERS) ----------------
@router.get("/")
def list_bookings(
    status: Optional[str] = None,
    service_category: Optional[str] = None,
    db: Session = Depends(get_db),
    role: str = Depends(get_user_role)
):
    query = db.query(Booking, Customer).join(Customer)

    # ✅ HIDE CANCELLED BY DEFAULT
    if not status:
        query = query.filter(Booking.status != "CANCELLED")
    else:
        query = query.filter(Booking.status == status)

    if service_category:
        query = query.filter(Booking.service_category == service_category)

    results = query.all()

    return [
        {
            "booking_id": b.id,
            "customer_name": c.name,
            "service_category": b.service_category,
            "scheduled_time": b.scheduled_time,
            "status": b.status
        }
        for b, c in results
    ]



# ================= TECHNICIAN =================

@router.get("/technician/jobs")
def technician_jobs(
    db: Session = Depends(get_db),
    role: str = Depends(get_user_role)
):
    if role != "Technician":
        raise HTTPException(status_code=403, detail="Access denied")

    jobs = db.query(Booking, Customer).join(Customer).filter(
        Booking.status.in_(["ASSIGNED", "IN_PROGRESS"])
    ).all()

    return [{
        "booking_id": b.id,
        "customer_name": c.name,
        "service_category": b.service_category,
        "scheduled_time": b.scheduled_time,
        "status": b.status
    } for b, c in jobs]


@router.put("/{booking_id}/start")
def start_job(
    booking_id: int,
    db: Session = Depends(get_db),
    role: str = Depends(get_user_role)
):
    if role != "Technician":
        raise HTTPException(status_code=403, detail="Only Technician allowed")

    booking = db.query(Booking).filter(Booking.id == booking_id).first()
    if booking.status != "ASSIGNED":
        raise HTTPException(status_code=400, detail="Only ASSIGNED jobs can be started")

    booking.status = "IN_PROGRESS"
    booking.modified_by = role
    booking.modified_at = datetime.now(timezone.utc)
    db.commit()

    return {"message": "Job started"}


@router.put("/{booking_id}/complete")
def complete_job(
    booking_id: int,
    db: Session = Depends(get_db),
    role: str = Depends(get_user_role)
):
    if role != "Technician":
        raise HTTPException(status_code=403, detail="Only Technician allowed")

    booking = db.query(Booking).filter(Booking.id == booking_id).first()
    if booking.status != "IN_PROGRESS":
        raise HTTPException(status_code=400, detail="Only IN_PROGRESS jobs can be completed")

    booking.status = "COMPLETED"
    booking.modified_by = role
    booking.modified_at = datetime.now(timezone.utc)
    db.commit()

    return {"message": "Job completed"}
