from pydantic import BaseModel, validator
from datetime import datetime

from pydantic import BaseModel
from datetime import datetime

class BookingCreate(BaseModel):
    customer_name: str
    customer_phone: str
    service_category: str
    job_description: str
    service_address: str
    scheduled_time: datetime
    pricing_type: str


    @validator("customer_phone")
    def phone_must_be_numeric(cls, v):
        if not v.isdigit() or len(v) != 10:
            raise ValueError("Phone number must be numeric and 10 digits")
        return v

    @validator("pricing_type")
    def pricing_mandatory(cls, v):
        if v not in ["Fixed", "Hourly", "Hybrid"]:
            raise ValueError("Invalid pricing type")
        return v

    @validator("service_address")
    def address_not_empty(cls, v):
        if not v.strip():
            raise ValueError("Address cannot be empty")
        return v
