/* ==================================================
   KWALITY STORE - JAVASCRIPT
   Dynamic Products + Cart + WhatsApp + Backend
================================================== */


/* ==================================================
   API
================================================== */
const API_URL = "https://kwality-store.onrender.com/api/products";
const ORDER_API_URL = "https://kwality-store.onrender.com/api/orders";
/* ==================================================
   MOBILE MENU
================================================== */

const menuButton = document.getElementById("menuBtn");
const mobileMenu = document.getElementById("mobileMenu");

if (menuButton && mobileMenu) {

    menuButton.addEventListener("click", function () {
        mobileMenu.classList.toggle("open");
    });

    mobileMenu.querySelectorAll("a").forEach(function (link) {

        link.addEventListener("click", function () {
            mobileMenu.classList.remove("open");
        });

    });
}


/* ==================================================
   CART
================================================== */

const cart = [];

const cartCount = document.getElementById("cartCount");
const cartTotal = document.getElementById("cartTotal");
const cartItems = document.getElementById("cartItems");
const toast = document.getElementById("toast");


/* ==================================================
   TOAST
================================================== */

function showToast(message) {

    if (!toast) {
        return;
    }

    toast.textContent = message;

    toast.classList.add("show");

    setTimeout(function () {
        toast.classList.remove("show");
    }, 2500);
}


/* ==================================================
   UPDATE CART
================================================== */

function updateCart() {

    /* Cart count */
    if (cartCount) {
        cartCount.textContent = cart.length;
    }


    /* Calculate total */
    const total = cart.reduce(function (sum, product) {

        return sum + Number(product.price || 0);

    }, 0);


    /* Cart total */
    if (cartTotal) {
        cartTotal.textContent = `₹${total}`;
    }


    /* Cart box */
    if (!cartItems) {
        return;
    }


    /* Empty cart */
    if (cart.length === 0) {

        cartItems.innerHTML = `

            <div class="empty">

                <div class="icon">
                    🛒
                </div>

                <strong>
                    Your cart is empty
                </strong>

                <p>
                    Products section से Add button दबाएँ।
                </p>

            </div>

        `;

        return;
    }


    /* Clear cart */
    cartItems.innerHTML = "";


    /* Create cart items */
    cart.forEach(function (product, index) {

        const cartLine =
            document.createElement("div");

        cartLine.className = "cart-line";


        cartLine.innerHTML = `

            <div>

                <strong>
                    ${escapeHTML(product.name)}
                </strong>

                <div
                    style="
                    font-size:.75rem;
                    color:#687169;
                    "
                >
                    ₹${Number(product.price || 0)}
                </div>

            </div>


            <button
                class="remove"
                data-index="${index}"
            >
                Remove
            </button>

        `;


        cartItems.appendChild(cartLine);

    });


    /* Remove buttons */
    document.querySelectorAll(".remove").forEach(
        function (button) {

            button.addEventListener(
                "click",
                function () {

                    const index =
                        Number(button.dataset.index);

                    cart.splice(index, 1);

                    updateCart();

                    showToast(
                        "Product cart से remove किया गया।"
                    );

                }
            );

        }
    );

}


/* ==================================================
   ESCAPE HTML
================================================== */

function escapeHTML(value) {

    if (
        value === undefined ||
        value === null
    ) {
        return "";
    }

    return String(value)

        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");

}


/* ==================================================
   CREATE PRODUCT CARD
================================================== */

function createProductCard(product) {

    const card =
        document.createElement("div");

    card.className = "card";


    /* Product category */
    const category =
        String(
            product.category || ""
        ).toLowerCase();


    /* Featured farm products */

    if (
        category.includes("egg") ||
        category.includes("farm") ||
        category.includes("desi")
    ) {

        card.classList.add("featured");

    }


    /* Product image */

    let imageHTML = "";

    if (product.image) {

        imageHTML = `

            <img
                src="${escapeHTML(product.image)}"
                alt="${escapeHTML(product.name)}"

                style="
                    width:100%;
                    height:190px;
                    object-fit:cover;
                    border-radius:12px;
                    margin-bottom:16px;
                "

                onerror="this.style.display='none'"
            >

        `;

    }


    /* Product icon */

    let icon = "🛒";

    if (category.includes("egg")) {

        icon = "🥚";

    }
    else if (category.includes("feed")) {

        icon = "🌾";

    }
    else if (category.includes("animal")) {

        icon = "🐄";

    }
    else if (category.includes("snack")) {

        icon = "🍿";

    }
    else if (category.includes("grocery")) {

        icon = "🛍️";

    }


    /* Card HTML */

    card.innerHTML = `

        ${imageHTML}

        <div class="icon">
            ${icon}
        </div>


        <h3>
            ${escapeHTML(product.name)}
        </h3>


        <p>
            ${escapeHTML(
                product.description ||
                "Quality product available at Kwality Store."
            )}
        </p>


        <div class="row">

            <span class="tag">
                ${escapeHTML(
                    product.category || "Product"
                )}
            </span>


            <strong
                style="
                    color:#075c2b;
                    font-size:1rem;
                "
            >
                ₹${escapeHTML(product.price || 0)}
            </strong>

        </div>


        <div
            style="
                display:flex;
                justify-content:space-between;
                align-items:center;
                margin-top:14px;
                gap:10px;
            "
        >

            <span
                style="
                    font-size:.75rem;
                    font-weight:700;
                    color:${
                        product.available === false
                        ? "#a31d15"
                        : "#075c2b"
                    };
                "
            >
                ${
                    product.available === false
                    ? "Currently unavailable"
                    : "Available"
                }
            </span>


            <button
                class="add"
                data-id="${escapeHTML(product._id)}"
                ${
                    product.available === false
                    ? "disabled"
                    : ""
                }
            >
                Add
            </button>

        </div>

    `;


    /* Add button */

    const addButton =
        card.querySelector(".add");


    if (addButton) {

        addButton.addEventListener(
            "click",
            function () {

                cart.push(product);

                updateCart();

                showToast(
                    product.name +
                    " cart में add किया गया।"
                );

            }
        );

    }


    return card;

}


/* ==================================================
   LOAD PRODUCTS FROM MONGODB
================================================== */

async function loadProducts() {

    try {

        console.log(
            "Loading products from:",
            API_URL
        );


        const response =
            await fetch(API_URL);


        if (!response.ok) {

            throw new Error(
                "Products API failed: " +
                response.status
            );

        }


        const products =
            await response.json();


        console.log(
            "Products received from MongoDB:",
            products
        );


        const productsSection =
            document.querySelector(".products");


        if (!productsSection) {

            console.error(
                "Products section not found in HTML."
            );

            return;

        }


        const productGrid =
            productsSection.querySelector(".grid");


        if (!productGrid) {

            console.error(
                "Product grid not found in HTML."
            );

            return;

        }


        /* Remove hard-coded products */

        productGrid.innerHTML = "";


        /* No products */

        if (
            !Array.isArray(products) ||
            products.length === 0
        ) {

            productGrid.innerHTML = `

                <div
                    style="
                        grid-column:1/-1;
                        text-align:center;
                        padding:40px;
                        color:#647066;
                    "
                >

                    <div
                        style="
                            font-size:3rem;
                            margin-bottom:10px;
                        "
                    >
                        🛒
                    </div>


                    <h3>
                        No products available
                    </h3>


                    <p>
                        Admin panel से products add करें।
                    </p>

                </div>

            `;

            return;

        }


        /* Create card for every product */

        products.forEach(function (product) {

            const card =
                createProductCard(product);

            productGrid.appendChild(card);

        });


        console.log(
            products.length +
            " products displayed on homepage."
        );


    } catch (error) {

        console.error(
            "Product loading error:",
            error
        );


        const productsSection =
            document.querySelector(".products");


        if (!productsSection) {
            return;
        }


        const productGrid =
            productsSection.querySelector(".grid");


        if (!productGrid) {
            return;
        }


        productGrid.innerHTML = `

            <div
                style="
                    grid-column:1/-1;
                    text-align:center;
                    padding:40px;
                "
            >

                <div
                    style="
                        font-size:2.5rem;
                        margin-bottom:10px;
                    "
                >
                    ⚠️
                </div>


                <h3>
                    Products could not be loaded
                </h3>


                <p style="color:#647066;">
                    Make sure the backend server is running.
                </p>

            </div>

        `;

    }

}


/* ==================================================
   PLACE ORDER
   OPEN WHATSAPP + SAVE TO MONGODB
================================================== */

const sendCartButton =
    document.getElementById("sendCart");

if (sendCartButton) {

    sendCartButton.addEventListener(
        "click",
        async function () {

            /* Check cart */

            if (cart.length === 0) {

                showToast(
                    "पहले कोई product add करें।"
                );

                return;

            }


            /* Customer name */

            const customerName =
                prompt(
                    "अपना नाम दर्ज करें:"
                );

            if (!customerName) {
                return;
            }


            /* Phone */

            const phone =
                prompt(
                    "अपना मोबाइल नंबर दर्ज करें:"
                );

            if (!phone) {
                return;
            }


            /* Address */

            const address =
                prompt(
                    "अपना पूरा पता दर्ज करें:"
                );

            if (!address) {

                showToast(
                    "पता दर्ज करना जरूरी है।"
                );

                return;
            }


            /* Convert cart */

            const orderItems =
                cart.map(function (product) {

                    return {

                        productId:
                            product._id,

                        name:
                            product.name,

                        price:
                            Number(
                                product.price || 0
                            ),

                        quantity:
                            1

                    };

                });


            /* Calculate total */

            const totalAmount =
                orderItems.reduce(
                    function (sum, item) {

                        return (
                            sum +
                            (
                                item.price *
                                item.quantity
                            )
                        );

                    },
                    0
                );


            /* ==================================================
               WHATSAPP PRODUCT LIST
            ================================================== */

            const productList =
                cart
                    .map(
                        function (
                            product,
                            index
                        ) {

                            return (

                                (index + 1) +
                                ". " +
                                product.name +
                                " - ₹" +
                                product.price

                            );

                        }
                    )
                    .join("\n");


            /* ==================================================
               WHATSAPP MESSAGE
            ================================================== */

            const message =
`Hello Kwality Store,

I want to place an order:

${productList}

Total Amount: ₹${totalAmount}

Customer Name: ${customerName}
Phone: ${phone}
Address: ${address}

Store Address:

Bhuiyan Chitro,
Gomoh - Topchanchi Road,
Dhanbad, Jharkhand - 828401

Thank you.`;


            /* ==================================================
               YOUR WHATSAPP NUMBER
            ================================================== */

            const whatsappNumber =
                "919304065446";


            const whatsappURL =
                "https://wa.me/" +
                whatsappNumber +
                "?text=" +
                encodeURIComponent(
                    message
                );


            /* ==================================================
               OPEN WHATSAPP FIRST
            ================================================== */

            const whatsappWindow =
                window.open(
                    whatsappURL,
                    "_blank"
                );


            if (!whatsappWindow) {

                showToast(
                    "WhatsApp blocked. Please allow popups for this website."
                );

            }


            /* ==================================================
               SAVE ORDER TO MONGODB
            ================================================== */

            const orderData = {

                customerName:
                    customerName,

                phone:
                    phone,

                address:
                    address,

                items:
                    orderItems,

                totalAmount:
                    totalAmount

            };


            try {

                const response =
                    await fetch(
                        ORDER_API_URL,
                        {

                            method:
                                "POST",

                            headers:
                                {
                                    "Content-Type":
                                        "application/json"
                                },

                            body:
                                JSON.stringify(
                                    orderData
                                )

                        }
                    );


                const result =
                    await response.json();


                if (!response.ok) {

                    throw new Error(
                        result.message ||
                        "Order could not be saved"
                    );

                }


                console.log(
                    "Order saved to MongoDB:",
                    result
                );


                showToast(
                    "Order saved successfully!"
                );


                /* Clear cart */

                cart.length = 0;

                updateCart();

            }


            catch (error) {

                console.error(
                    "Order error:",
                    error
                );


                showToast(
                    "WhatsApp opened, but order was not saved. Check backend."
                );

            }

        }
    );

}


/* ==================================================
   START
================================================== */

document.addEventListener(
    "DOMContentLoaded",
    function () {

        updateCart();

        loadProducts();

    }
);