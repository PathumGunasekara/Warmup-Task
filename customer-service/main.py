
import json
from pathlib import Path

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

app = FastAPI(title="Customer Service API")

# JSON file location
DATA_FILE = Path(__file__).parent / "customers.json"


# Initialize JSON file
def initialize_file():
    if not DATA_FILE.exists():
        DATA_FILE.write_text("[]", encoding="utf-8")


# Read customers
def read_customers():
    initialize_file()

    try:
        with open(DATA_FILE, "r", encoding="utf-8") as file:
            return json.load(file)
    except (json.JSONDecodeError, OSError):
        raise HTTPException(
            status_code=500,
            detail="Unable to read customers.json"
        )


# Save customers
def save_customers(customers):
    try:
        with open(DATA_FILE, "w", encoding="utf-8") as file:
            json.dump(customers, file, indent=4)
    except OSError:
        raise HTTPException(
            status_code=500,
            detail="Unable to save customers"
        )


# Customer request model
class Customer(BaseModel):
    first_name: str = Field(min_length=1, max_length=100)
    last_name: str = Field(min_length=1, max_length=100)
    phone_number: str = Field(
        min_length=1,
        max_length=20,
        pattern=r"^[0-9+()\-\s]+$"
    )


@app.get("/")
def home():
    return {"message": "Customer Service is running"}


# GET all customers
@app.get("/customers")
def get_customers():
    return read_customers()


# POST create customer
@app.post("/customers", status_code=201)
def create_customer(customer: Customer):

    customers = read_customers()

    new_id = max(
        (item["id"] for item in customers),
        default=0
    ) + 1

    new_customer = {
        "id": new_id,
        "first_name": customer.first_name.strip(),
        "last_name": customer.last_name.strip(),
        "phone_number": customer.phone_number.strip()
    }

    customers.append(new_customer)

    save_customers(customers)

    return {
        "message": "Customer created successfully",
        "customer": new_customer
    }
