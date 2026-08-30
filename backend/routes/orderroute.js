const express = require("express");
const Order = require("../models/order");

const router = express.Router();


// ==================================================
// CREATE ORDER
// ==================================================

router.post("/", async (req, res) => {

    try {

        const {
            customerName,
            phone,
            address,
            items,
            products,
            totalAmount
        } = req.body;


        // ------------------------------------------
        // BASIC VALIDATION
        // ------------------------------------------

        if (!customerName) {

            return res.status(400).json({
                message: "Customer name is required"
            });

        }


        if (!phone) {

            return res.status(400).json({
                message: "Phone number is required"
            });

        }


        if (!address) {

            return res.status(400).json({
                message: "Address is required"
            });

        }


        // ------------------------------------------
        // USE ITEMS FIRST
        // ------------------------------------------

        let orderItems = [];


        if (
            Array.isArray(items) &&
            items.length > 0
        ) {

            orderItems = items;

        }

        else if (
            Array.isArray(products) &&
            products.length > 0
        ) {

            orderItems = products;

        }


        if (orderItems.length === 0) {

            return res.status(400).json({
                message: "No products in order"
            });

        }


        // ------------------------------------------
        // CLEAN ORDER ITEMS
        // ------------------------------------------

        const cleanedItems =
            orderItems.map(function (item) {

                return {

                    productId:
                        item.productId || undefined,

                    name:
                        String(
                            item.name || "Product"
                        ),

                    price:
                        Number(
                            item.price || 0
                        ),

                    unit:
                        item.unit || "kg",

                    quantity:
                        Number(
                            item.quantity || 1
                        )

                };

            });


        // ------------------------------------------
        // CALCULATE TOTAL FROM SERVER
        // ------------------------------------------

        const calculatedTotal =
            cleanedItems.reduce(
                function (
                    total,
                    item
                ) {

                    return (
                        total +
                        (
                            item.price *
                            item.quantity
                        )
                    );

                },
                0
            );


        // ------------------------------------------
        // CREATE ORDER
        // ------------------------------------------

        const order =
            new Order({

                customerName:
                    String(
                        customerName
                    ).trim(),

                phone:
                    String(
                        phone
                    ).trim(),

                address:
                    String(
                        address
                    ).trim(),

                items:
                    cleanedItems,

                // Keep compatibility with
                // the existing order structure.
                products:
                    cleanedItems,

                totalAmount:
                    calculatedTotal,

                status:
                    "Pending"

            });


        // ------------------------------------------
        // SAVE ORDER
        // ------------------------------------------

        const savedOrder =
            await order.save();


        console.log(
            "New order saved:",
            savedOrder._id
        );


        // ------------------------------------------
        // RESPONSE
        // ------------------------------------------

        res.status(201).json({

            message:
                "Order placed successfully",

            order:
                savedOrder

        });


    }

    catch (error) {

        console.error(
            "Create order error:",
            error
        );


        res.status(500).json({

            message:
                error.message ||
                "Failed to create order"

        });

    }

});


// ==================================================
// GET ALL ORDERS
// ==================================================

router.get("/", async (req, res) => {

    try {

        const orders =
            await Order.find()
                .sort({
                    createdAt: -1
                });


        res.json(
            orders
        );


    }

    catch (error) {

        console.error(
            "Get orders error:",
            error
        );


        res.status(500).json({

            message:
                error.message ||
                "Failed to get orders"

        });

    }

});


// ==================================================
// GET ONE ORDER
// ==================================================

router.get("/:id", async (req, res) => {

    try {

        const order =
            await Order.findById(
                req.params.id
            );


        if (!order) {

            return res.status(404).json({

                message:
                    "Order not found"

            });

        }


        res.json(
            order
        );


    }

    catch (error) {

        console.error(
            "Get order error:",
            error
        );


        res.status(500).json({

            message:
                error.message ||
                "Failed to get order"

        });

    }

});


// ==================================================
// UPDATE ORDER STATUS
// ==================================================

router.put(
    "/:id/status",
    async (req, res) => {

        try {

            const {
                status
            } = req.body;


            const allowedStatuses = [

                "Pending",

                "Confirmed",

                "Preparing",

                "Delivered",

                "Cancelled"

            ];


            if (
                !allowedStatuses.includes(
                    status
                )
            ) {

                return res.status(400).json({

                    message:
                        "Invalid order status"

                });

            }


            const updatedOrder =
                await Order.findByIdAndUpdate(

                    req.params.id,

                    {
                        status:
                            status
                    },

                    {
                        new: true
                    }

                );


            if (!updatedOrder) {

                return res.status(404).json({

                    message:
                        "Order not found"

                });

            }


            res.json({

                message:
                    "Order status updated successfully",

                order:
                    updatedOrder

            });


        }

        catch (error) {

            console.error(
                "Update status error:",
                error
            );


            res.status(500).json({

                message:
                    error.message ||
                    "Failed to update order status"

            });

        }

    }
);


// ==================================================
// DELETE ORDER
// ==================================================

router.delete(
    "/:id",
    async (req, res) => {

        try {

            const deletedOrder =
                await Order.findByIdAndDelete(
                    req.params.id
                );


            if (!deletedOrder) {

                return res.status(404).json({

                    message:
                        "Order not found"

                });

            }


            res.json({

                message:
                    "Order deleted successfully"

            });


        }

        catch (error) {

            console.error(
                "Delete order error:",
                error
            );


            res.status(500).json({

                message:
                    error.message ||
                    "Failed to delete order"

            });

        }

    }
);


module.exports = router;