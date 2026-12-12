
const PRODUCT_API = "/api/product-service/products";

const productForm = document.getElementById("productForm");
const productTableBody = document.getElementById("productTableBody");
const productMessage = document.getElementById("productMessage");


// Display messages
function showProductMessage(message, type) {

    productMessage.textContent = message;
    productMessage.className = "message " + type;

}


// Load all products
async function loadProducts() {

    try {

        const response = await fetch(PRODUCT_API);

        if (!response.ok) {
            throw new Error("Failed to retrieve products");
        }

        const products = await response.json();

        productTableBody.replaceChildren();

        if (products.length === 0) {

            const row = document.createElement("tr");
            const cell = document.createElement("td");

            cell.colSpan = 3;
            cell.textContent = "No products available";
            cell.className = "empty-message";

            row.appendChild(cell);
            productTableBody.appendChild(row);

            return;
        }

        products.forEach(product => {

            const row = document.createElement("tr");

            const idCell = document.createElement("td");
            idCell.textContent = product.id;

            const nameCell = document.createElement("td");
            nameCell.textContent = product.name;

            const priceCell = document.createElement("td");
            priceCell.textContent = Number(product.price).toFixed(2);

            row.append(idCell, nameCell, priceCell);

            productTableBody.appendChild(row);

        });

    } catch (error) {

        showProductMessage(error.message, "error");

    }

}


// Create a new product
productForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const name = document.getElementById("productName").value.trim();

    const price = Number(
        document.getElementById("productPrice").value
    );

    if (!name || !Number.isFinite(price) || price <= 0) {

        showProductMessage("Enter a valid product name and price.", "error");
        return;

    }

    const productData = {
        name: name,
        price: price
    };

    try {

        const response = await fetch(PRODUCT_API, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(productData)

        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.detail || "Failed to create product");
        }

        showProductMessage("Product created successfully!", "success");

        productForm.reset();

        await loadProducts();

    } catch (error) {

        showProductMessage(error.message, "error");

    }

});


// Load products when page opens
loadProducts();
