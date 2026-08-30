const mongoose = require("mongoose");
require("dotenv").config();

const Product = require("./models/product");

const products = [
    {
        name: "कुट्टी",
        category: "Animal Feed",
        price: 0,
        description: "पशुओं के लिए गुणवत्तापूर्ण चारा।"
    },
    {
        name: "चोकर",
        category: "Animal Feed",
        price: 0,
        description: "पशु पोषण के लिए उपयोगी चोकर।"
    },
    {
        name: "सरसों खली",
        category: "Animal Feed",
        price: 0,
        description: "पशुओं के लिए पौष्टिक आहार।"
    },
    {
        name: "मुर्गी दाना",
        category: "Poultry Feed",
        price: 0,
        description: "मुर्गियों के लिए संतुलित आहार।"
    },
    {
        name: "गाय का दाना",
        category: "Animal Feed",
        price: 0,
        description: "गायों के बेहतर पोषण के लिए दाना।"
    },
    {
        name: "बकरी आहार",
        category: "Animal Feed",
        price: 0,
        description: "बकरियों के लिए उपयुक्त पशु आहार।"
    },
    {
        name: "Desi Eggs",
        category: "Farm Product",
        price: 0,
        description: "हमारे अपने फार्म से ताज़े Desi Eggs।"
    }
];

async function seedDatabase() {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB connected!");

        await Product.deleteMany();

        await Product.insertMany(products);

        console.log("Products added successfully!");

        await mongoose.connection.close();
    } catch (error) {
        console.error("Error:", error.message);
    }
}

seedDatabase();
