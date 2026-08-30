const mongoose = require("mongoose");


// ==================================================
// ORDER ITEM SCHEMA
// ==================================================

const orderItemSchema = new mongoose.Schema(
    {
        productId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product",
            required: false
        },

        name: {
            type: String,
            required: true
        },

        price: {
            type: Number,
            required: true,
            min: 0
        },

        // Selling unit:
        // kg, piece, bag, dozen, litre
        unit: {
            type: String,
            required: true,
            enum: [
                "kg",
                "piece",
                "bag",
                "dozen",
                "litre"
            ],
            default: "kg"
        },

        // Actual quantity ordered
        quantity: {
            type: Number,
            required: true,
            min: 0.01,
            default: 1
        }
    },
    {
        _id: false
    }
);


// ==================================================
// ORDER SCHEMA
// ==================================================

const orderSchema = new mongoose.Schema(
    {

        customerName: {
            type: String,
            required: true,
            trim: true
        },


        phone: {
            type: String,
            required: true,
            trim: true
        },


        address: {
            type: String,
            required: true,
            trim: true
        },


        // New order format
        items: {
            type: [orderItemSchema],
            default: []
        },


        // Kept for compatibility with older orders
        products: {
            type: [orderItemSchema],
            default: []
        },


        totalAmount: {
            type: Number,
            required: true,
            min: 0
        },


        status: {
            type: String,

            enum: [
                "Pending",
                "Confirmed",
                "Preparing",
                "Delivered",
                "Cancelled"
            ],

            default: "Pending"
        }

    },

    {
        timestamps: true
    }
);


// ==================================================
// EXPORT
// ==================================================

module.exports =
    mongoose.model(
        "Order",
        orderSchema
    );