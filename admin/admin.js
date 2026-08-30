const API = "http://localhost:5000";


// ==================================================
// ELEMENTS
// ==================================================

const loginForm =
    document.getElementById("loginForm");

const loginPage =
    document.getElementById("loginPage");

const dashboardPage =
    document.getElementById("dashboardPage");


// ==================================================
// PAGE START
// ==================================================

document.addEventListener(
    "DOMContentLoaded",
    function () {

        const token =
            localStorage.getItem("adminToken");

        if (token) {
            showDashboard();
        } else {
            showLogin();
        }

    }
);


// ==================================================
// LOGIN
// ==================================================

if (loginForm) {

    loginForm.addEventListener(
        "submit",
        async function (e) {

            e.preventDefault();

            const username =
                document
                    .getElementById("username")
                    .value
                    .trim();

            const password =
                document
                    .getElementById("password")
                    .value;

            try {

                const response =
                    await fetch(
                        `${API}/api/auth/login`,
                        {
                            method: "POST",

                            headers: {
                                "Content-Type":
                                    "application/json"
                            },

                            body:
                                JSON.stringify({
                                    username:
                                        username,

                                    password:
                                        password
                                })
                        }
                    );

                const result =
                    await response.json();

                console.log(
                    "Login response:",
                    result
                );

                if (!response.ok) {

                    alert(
                        result.message ||
                        "Login failed."
                    );

                    return;
                }

                localStorage.setItem(
                    "adminToken",
                    result.token
                );

                alert(
                    "Login successful"
                );

                showDashboard();

            } catch (error) {

                console.error(
                    "Login error:",
                    error
                );

                alert(
                    "Cannot connect to backend. " +
                    "Make sure Node.js server is running."
                );

            }

        }
    );

}


// ==================================================
// SHOW LOGIN
// ==================================================

function showLogin() {

    if (loginPage) {

        loginPage.style.display =
            "flex";

    }

    if (dashboardPage) {

        dashboardPage.style.display =
            "none";

    }

}


// ==================================================
// SHOW DASHBOARD
// ==================================================

function showDashboard() {

    console.log(
        "Showing dashboard..."
    );

    if (loginPage) {

        loginPage.style.display =
            "none";

    }

    if (dashboardPage) {

        dashboardPage.style.display =
            "block";

    } else {

        console.error(
            "dashboardPage element not found!"
        );

    }

    loadProducts();

    loadOrders();

}


// ==================================================
// LOAD PRODUCTS
// ==================================================

async function loadProducts() {

    try {

        const response =
            await fetch(
                `${API}/api/products`
            );

        const products =
            await response.json();

        if (!response.ok) {

            console.error(
                "Products API error:",
                products.message
            );

            return;
        }

        const table =
            document.getElementById(
                "productsTable"
            );

        if (!table) {
            return;
        }

        table.innerHTML = "";

        const productCount =
            document.getElementById(
                "productCount"
            );

        if (productCount) {

            productCount.textContent =
                products.length;

        }

        products.forEach(
            function (product) {

                const row =
                    document.createElement(
                        "tr"
                    );

                row.innerHTML = `

                    <td>
                        ${product.name || "N/A"}
                    </td>

                    <td>
                        ${product.category || "N/A"}
                    </td>

                    <td>
                        ₹${product.price || 0}
                        ${
                            product.unit
                                ? " / " +
                                  product.unit
                                : ""
                        }
                    </td>

                    <td>
                        ${
                            product.available
                                ? "Yes"
                                : "No"
                        }
                    </td>

                    <td>

                        <button
                            onclick="
                                editProduct(
                                    '${product._id}'
                                )
                            "
                            class="edit"
                        >
                            Edit
                        </button>

                        <button
                            onclick="
                                deleteProduct(
                                    '${product._id}'
                                )
                            "
                            class="delete"
                        >
                            Delete
                        </button>

                    </td>

                `;

                table.appendChild(row);

            }
        );

    } catch (error) {

        console.error(
            "Products loading error:",
            error
        );

    }

}


// ==================================================
// DELETE PRODUCT
// ==================================================

async function deleteProduct(id) {

    const confirmDelete =
        confirm(
            "Are you sure you want to delete this product?"
        );

    if (!confirmDelete) {
        return;
    }

    try {

        const token =
            localStorage.getItem(
                "adminToken"
            );

        const response =
            await fetch(
                `${API}/api/products/${id}`,
                {

                    method: "DELETE",

                    headers: {
                        "Authorization":
                            `Bearer ${token}`
                    }

                }
            );

        const result =
            await response.json();

        if (!response.ok) {

            alert(
                result.message ||
                "Failed to delete product."
            );

            return;
        }

        alert(
            "Product deleted successfully."
        );

        loadProducts();

    } catch (error) {

        console.error(
            "Delete product error:",
            error
        );

        alert(
            "Could not delete product."
        );

    }

}


// ==================================================
// PREPARE ORDER TABLE
// ==================================================

function prepareOrderTable() {

    const table =
        document.getElementById(
            "ordersTable"
        );

    if (!table) {
        return;
    }

    const thead =
        table.closest("table")
            ?.querySelector("thead");

    if (!thead) {
        return;
    }

    thead.innerHTML = `

        <tr>

            <th>
                Customer
            </th>

            <th>
                Phone
            </th>

            <th>
                Products
            </th>

            <th>
                Address
            </th>

            <th>
                Total
            </th>

            <th>
                Status
            </th>

            <th>
                Date
            </th>

            <th>
                Action
            </th>

        </tr>

    `;

}


// ==================================================
// LOAD ORDERS
// ==================================================

async function loadOrders() {

    try {

        const token =
            localStorage.getItem(
                "adminToken"
            );

        if (!token) {

            console.error(
                "Admin token not found."
            );

            return;
        }

        const response =
            await fetch(
                `${API}/api/orders`,
                {

                    headers: {
                        "Authorization":
                            `Bearer ${token}`
                    }

                }
            );

        const orders =
            await response.json();

        if (!response.ok) {

            console.error(
                "Orders API error:",
                orders.message
            );

            return;
        }

        const table =
            document.getElementById(
                "ordersTable"
            );

        if (!table) {

            console.error(
                "ordersTable not found."
            );

            return;
        }

        prepareOrderTable();

        table.innerHTML = "";

        const orderCount =
            document.getElementById(
                "orderCount"
            );

        if (orderCount) {

            orderCount.textContent =
                orders.length;

        }


        // ==========================================
        // NO ORDERS
        // ==========================================

        if (
            !Array.isArray(orders) ||
            orders.length === 0
        ) {

            table.innerHTML = `

                <tr>

                    <td
                        colspan="8"
                        style="
                            text-align:center;
                            padding:25px;
                            color:#666;
                        "
                    >
                        No customer orders yet.
                    </td>

                </tr>

            `;

            return;
        }


        // ==========================================
        // DISPLAY ORDERS
        // ==========================================

        orders.forEach(
            function (order) {

                let orderItems = [];


                // New order format
                if (
                    Array.isArray(order.items) &&
                    order.items.length > 0
                ) {

                    orderItems =
                        order.items;

                }


                // Older order format
                else if (
                    Array.isArray(order.products) &&
                    order.products.length > 0
                ) {

                    orderItems =
                        order.products;

                }


                // ==================================
                // PRODUCT LIST
                // ==================================

                const productList =
                    orderItems
                        .map(
                            function (item) {

                                const name =
                                    item.name ||
                                    "Product";

                                const quantity =
                                    item.quantity ||
                                    1;

                                const unit =
                                    item.unit ||
                                    "";

                                return (
                                    `${name} × ${quantity}` +
                                    (
                                        unit
                                            ? ` ${unit}`
                                            : ""
                                    )
                                );

                            }
                        )
                        .join(", ");


                // ==================================
                // DATE
                // ==================================

                let date = "N/A";

                if (order.createdAt) {

                    date =
                        new Date(
                            order.createdAt
                        ).toLocaleString();

                }


                // ==================================
                // STATUS
                // ==================================

                const currentStatus =
                    order.status ||
                    "Pending";


                // ==================================
                // CREATE ROW
                // ==================================

                const row =
                    document.createElement(
                        "tr"
                    );


                row.innerHTML = `

                    <td>
                        ${
                            order.customerName ||
                            "N/A"
                        }
                    </td>


                    <td>
                        ${
                            order.phone ||
                            "N/A"
                        }
                    </td>


                    <td>
                        ${
                            productList ||
                            "Product details unavailable"
                        }
                    </td>


                    <td>
                        ${
                            order.address ||
                            "N/A"
                        }
                    </td>


                    <td>
                        ₹${
                            order.totalAmount ||
                            0
                        }
                    </td>


                    <td>

                        <select
                            class="order-status"
                            style="
                                padding:7px;
                                border:1px solid #ccc;
                                border-radius:6px;
                                cursor:pointer;
                                min-width:120px;
                            "
                        >

                            <option
                                value="Pending"
                                ${
                                    currentStatus ===
                                    "Pending"
                                        ? "selected"
                                        : ""
                                }
                            >
                                Pending
                            </option>


                            <option
                                value="Confirmed"
                                ${
                                    currentStatus ===
                                    "Confirmed"
                                        ? "selected"
                                        : ""
                                }
                            >
                                Confirmed
                            </option>


                            <option
                                value="Preparing"
                                ${
                                    currentStatus ===
                                    "Preparing"
                                        ? "selected"
                                        : ""
                                }
                            >
                                Preparing
                            </option>


                            <option
                                value="Delivered"
                                ${
                                    currentStatus ===
                                    "Delivered"
                                        ? "selected"
                                        : ""
                                }
                            >
                                Delivered
                            </option>


                            <option
                                value="Cancelled"
                                ${
                                    currentStatus ===
                                    "Cancelled"
                                        ? "selected"
                                        : ""
                                }
                            >
                                Cancelled
                            </option>

                        </select>

                    </td>


                    <td>
                        ${date}
                    </td>


                    <td>

                        <button
                            type="button"
                            onclick="
                                deleteOrder(
                                    '${order._id}'
                                )
                            "
                            class="delete"
                            style="
                                background:#b42318;
                                color:white;
                                border:none;
                                padding:8px 14px;
                                border-radius:6px;
                                cursor:pointer;
                                font-weight:700;
                            "
                        >
                            Delete
                        </button>

                    </td>

                `;


                table.appendChild(row);


                // ==================================
                // STATUS DROPDOWN
                // ==================================

                const statusSelect =
                    row.querySelector(
                        ".order-status"
                    );


                if (statusSelect) {

                    statusSelect.addEventListener(
                        "change",
                        function () {

                            updateOrderStatus(
                                order._id,
                                statusSelect.value,
                                statusSelect
                            );

                        }
                    );

                }

            }
        );


        console.log(
            "Orders loaded successfully:",
            orders.length
        );


    } catch (error) {

        console.error(
            "Orders loading error:",
            error
        );

    }

}


// ==================================================
// DELETE ORDER
// ==================================================

async function deleteOrder(orderId) {

    const confirmDelete =
        confirm(
            "Are you sure you want to permanently delete this order?"
        );

    if (!confirmDelete) {
        return;
    }


    try {

        const token =
            localStorage.getItem(
                "adminToken"
            );


        if (!token) {

            alert(
                "Admin login required."
            );

            return;
        }


        const response =
            await fetch(
                `${API}/api/orders/${orderId}`,
                {

                    method: "DELETE",

                    headers: {
                        "Authorization":
                            `Bearer ${token}`
                    }

                }
            );


        const result =
            await response.json();


        if (!response.ok) {

            alert(
                result.message ||
                "Failed to delete order."
            );

            return;
        }


        alert(
            "Order deleted successfully."
        );


        loadOrders();


    } catch (error) {

        console.error(
            "Delete order error:",
            error
        );


        alert(
            "Could not delete order."
        );

    }

}


// ==================================================
// UPDATE ORDER STATUS
// ==================================================

async function updateOrderStatus(
    orderId,
    status,
    statusSelect
) {

    try {

        const token =
            localStorage.getItem(
                "adminToken"
            );


        if (!token) {

            alert(
                "Admin login required."
            );

            return;
        }


        const response =
            await fetch(
                `${API}/api/orders/${orderId}/status`,
                {

                    method: "PUT",

                    headers: {

                        "Content-Type":
                            "application/json",

                        "Authorization":
                            `Bearer ${token}`

                    },

                    body:
                        JSON.stringify({
                            status:
                                status
                        })

                }
            );


        const result =
            await response.json();


        if (!response.ok) {

            console.error(
                "Status update error:",
                result
            );


            alert(
                result.message ||
                "Failed to update order status."
            );


            loadOrders();

            return;
        }


        console.log(
            "Order status updated:",
            result
        );


        if (statusSelect) {

            statusSelect.value =
                status;

        }


        alert(
            "Order status updated to " +
            status
        );


    } catch (error) {

        console.error(
            "Status update error:",
            error
        );


        alert(
            "Could not update order status."
        );


        loadOrders();

    }

}


// ==================================================
// LOGOUT
// ==================================================

const logoutButton =
    document.getElementById(
        "logoutButton"
    );


if (logoutButton) {

    logoutButton.addEventListener(
        "click",
        function () {

            localStorage.removeItem(
                "adminToken"
            );

            showLogin();

        }
    );

}


// ==================================================
// ADD PRODUCT
// ==================================================

const productForm =
    document.getElementById(
        "productForm"
    );


if (productForm) {

    productForm.addEventListener(
        "submit",
        async function (e) {

            e.preventDefault();


            const token =
                localStorage.getItem(
                    "adminToken"
                );


            if (!token) {

                alert(
                    "Admin login required."
                );

                return;
            }


            const name =
                document
                    .getElementById(
                        "productName"
                    )
                    .value
                    .trim();


            const category =
                document
                    .getElementById(
                        "productCategory"
                    )
                    .value;


            const price =
                Number(
                    document
                        .getElementById(
                            "productPrice"
                        )
                        .value
                );


            const unitElement =
                document.getElementById(
                    "productUnit"
                );


            const unit =
                unitElement
                    ? unitElement.value
                    : "";


            if (!unit) {

                alert(
                    "Please select a selling unit."
                );

                return;
            }


            const description =
                document
                    .getElementById(
                        "productDescription"
                    )
                    .value
                    .trim();


            const image =
                document
                    .getElementById(
                        "productImage"
                    )
                    .value
                    .trim();


            const available =
                document
                    .getElementById(
                        "productAvailable"
                    )
                    .checked;


            try {

                const response =
                    await fetch(
                        `${API}/api/products`,
                        {

                            method: "POST",

                            headers: {

                                "Content-Type":
                                    "application/json",

                                "Authorization":
                                    `Bearer ${token}`

                            },

                            body:
                                JSON.stringify({

                                    name:
                                        name,

                                    category:
                                        category,

                                    price:
                                        price,

                                    unit:
                                        unit,

                                    description:
                                        description,

                                    image:
                                        image,

                                    available:
                                        available

                                })

                        }
                    );


                const result =
                    await response.json();


                console.log(
                    "Add product response:",
                    result
                );


                if (!response.ok) {

                    alert(
                        result.message ||
                        "Failed to add product."
                    );

                    return;
                }


                alert(
                    "Product added successfully!"
                );


                productForm.reset();


                document
                    .getElementById(
                        "productAvailable"
                    )
                    .checked = true;


                loadProducts();


            } catch (error) {

                console.error(
                    "Add product error:",
                    error
                );


                alert(
                    "Could not connect to backend."
                );

            }

        }
    );

}


// ==================================================
// EDIT PRODUCT
// ==================================================

async function editProduct(id) {

    try {

        const response =
            await fetch(
                `${API}/api/products/${id}`
            );


        const product =
            await response.json();


        if (!response.ok) {

            alert(
                product.message ||
                "Product not found."
            );

            return;
        }


        const name =
            prompt(
                "Product Name:",
                product.name || ""
            );


        if (name === null) {
            return;
        }


        const category =
            prompt(
                "Category:",
                product.category || ""
            );


        if (category === null) {
            return;
        }


        const price =
            prompt(
                "Price:",
                product.price || 0
            );


        if (price === null) {
            return;
        }


        const unit =
            prompt(
                "Selling Unit:\n\n" +
                "Use one of:\n" +
                "kg\n" +
                "piece\n" +
                "bag\n" +
                "dozen\n" +
                "litre",
                product.unit || "kg"
            );


        if (unit === null) {
            return;
        }


        const cleanUnit =
            unit
                .trim()
                .toLowerCase();


        const allowedUnits = [
            "kg",
            "piece",
            "bag",
            "dozen",
            "litre"
        ];


        if (
            !allowedUnits.includes(
                cleanUnit
            )
        ) {

            alert(
                "Invalid unit.\n\n" +
                "Please use:\n" +
                "kg, piece, bag, dozen, or litre"
            );

            return;
        }


        const description =
            prompt(
                "Description:",
                product.description || ""
            );


        if (description === null) {
            return;
        }


        const image =
            prompt(
                "Image URL:",
                product.image || ""
            );


        if (image === null) {
            return;
        }


        const available =
            confirm(
                "Click OK if the product is available.\n" +
                "Click Cancel if the product is unavailable."
            );


        const token =
            localStorage.getItem(
                "adminToken"
            );


        if (!token) {

            alert(
                "Admin login required."
            );

            return;
        }


        const updateResponse =
            await fetch(
                `${API}/api/products/${id}`,
                {

                    method: "PUT",

                    headers: {

                        "Content-Type":
                            "application/json",

                        "Authorization":
                            `Bearer ${token}`

                    },

                    body:
                        JSON.stringify({

                            name:
                                name.trim(),

                            category:
                                category,

                            price:
                                Number(price),

                            unit:
                                cleanUnit,

                            description:
                                description.trim(),

                            image:
                                image.trim(),

                            available:
                                available

                        })

                }
            );


        const result =
            await updateResponse.json();


        if (!updateResponse.ok) {

            alert(
                result.message ||
                "Failed to update product."
            );

            return;
        }


        alert(
            "Product updated successfully!"
        );


        loadProducts();


    } catch (error) {

        console.error(
            "Edit product error:",
            error
        );


        alert(
            "Could not update product."
        );

    }

}