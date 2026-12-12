
const CUSTOMER_API = "/api/customer-service/customers";

const customerForm = document.getElementById("customerForm");
const customerTableBody = document.getElementById("customerTableBody");
const customerMessage = document.getElementById("customerMessage");


// Display messages
function showCustomerMessage(message, type) {

    customerMessage.textContent = message;
    customerMessage.className = "message " + type;

}


// Load all customers
async function loadCustomers() {

    try {

        const response = await fetch(CUSTOMER_API);

        if (!response.ok) {
            throw new Error("Failed to retrieve customers");
        }

        const customers = await response.json();

        customerTableBody.replaceChildren();

        if (customers.length === 0) {

            const row = document.createElement("tr");
            const cell = document.createElement("td");

            cell.colSpan = 4;
            cell.textContent = "No customers available";
            cell.className = "empty-message";

            row.appendChild(cell);
            customerTableBody.appendChild(row);

            return;
        }

        customers.forEach(customer => {

            const row = document.createElement("tr");

            const idCell = document.createElement("td");
            idCell.textContent = customer.id;

            const firstNameCell = document.createElement("td");
            firstNameCell.textContent = customer.first_name;

            const lastNameCell = document.createElement("td");
            lastNameCell.textContent = customer.last_name;

            const phoneCell = document.createElement("td");
            phoneCell.textContent = customer.phone_number;

            row.append(
                idCell,
                firstNameCell,
                lastNameCell,
                phoneCell
            );

            customerTableBody.appendChild(row);

        });

    } catch (error) {

        showCustomerMessage(error.message, "error");

    }

}


// Create a new customer
customerForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const firstName = document.getElementById("firstName").value.trim();

    const lastName = document.getElementById("lastName").value.trim();

    const phoneNumber = document.getElementById("phoneNumber").value.trim();

    if (!firstName || !lastName || !/^[0-9+()\-\s]+$/.test(phoneNumber)) {

        showCustomerMessage("Enter valid customer details.", "error");
        return;

    }

    const customerData = {

        first_name: firstName,
        last_name: lastName,
        phone_number: phoneNumber

    };

    try {

        const response = await fetch(CUSTOMER_API, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(customerData)

        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.detail || "Failed to create customer");
        }

        showCustomerMessage("Customer created successfully!", "success");

        customerForm.reset();

        await loadCustomers();

    } catch (error) {

        showCustomerMessage(error.message, "error");

    }

});


// Load customers when page opens
loadCustomers();
