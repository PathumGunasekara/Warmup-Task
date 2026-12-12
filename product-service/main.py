
import json
from pathlib import Path

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

app = FastAPI(title="Product Service API")

# JSON file location
DATA_FILE = Path(__file__).parent / "products.json"


# Create JSON file if it does not exist
def initialize_file():
    if not DATA_FILE.exists():
        DATA_FILE.write_text("[]", encoding="utf-8")


# Read products from JSON
def read_products():
    initialize_file()

    try:
        with open(DATA_FILE, "r", encoding="utf-8") as file:
            return json.load(file)
    except (json.JSONDecodeError, OSError):
        raise HTTPException(
            status_code=500,
            detail="Unable to read products.json"
        )


# Save products into JSON
def save_products(products):
    try:
        with open(DATA_FILE, "w", encoding="utf-8") as file:
            json.dump(products, file, indent=4)
    except OSError:
        raise HTTPException(
            status_code=500,
            detail="Unable to save products"
        )


# Product request model
class Product(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    price: float = Field(gt=0)


@app.get("/")
def home():
    return {"message": "Product Service is running"}


# GET all products
@app.get("/products")
def get_products():
    return read_products()


# POST create a product
@app.post("/products", status_code=201)
def create_product(product: Product):

    products = read_products()

    new_id = max(
        (item["id"] for item in products),
        default=0
    ) + 1

    new_product = {
        "id": new_id,
        "name": product.name.strip(),
        "price": product.price
    }

    products.append(new_product)

    save_products(products)

    return {
        "message": "Product created successfully",
        "product": new_product
    }
