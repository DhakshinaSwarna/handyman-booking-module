from fastapi import Header, HTTPException
from typing import Optional

def get_user_role(x_role: Optional[str] = Header(None)):
    allowed_roles = ["Admin", "Dispatcher", "Accounts"]

    if not x_role:
        raise HTTPException(status_code=403, detail="x-role header missing")

    if x_role not in allowed_roles:
        raise HTTPException(status_code=403, detail="Invalid role")

    return x_role
def get_user_role(x_role: Optional[str] = Header(None)):
    allowed_roles = ["Admin", "Dispatcher", "Accounts", "Technician"]

    if not x_role:
        raise HTTPException(status_code=403, detail="x-role header missing")

    if x_role not in allowed_roles:
        raise HTTPException(status_code=403, detail="Invalid role")

    return x_role
