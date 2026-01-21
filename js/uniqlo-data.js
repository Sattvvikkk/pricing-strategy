/* =====================================================
   UNIQLO Data Generator - Realistic Indian Apparel Data
   Simulates UNIQLO-style e-commerce data for AI/ML
   ===================================================== */

const UniqloDataGenerator = (function () {

    // ============== CONFIGURATION ==============
    const CONFIG = {
        numProducts: 150,
        numCustomers: 2000,
        numTransactions: 8000,
        numReturns: 1200,
        numReviews: 3000,
        dataMonths: 12,
        competitors: ['The Souled Store', 'Snitch', 'Urbanic', 'Bewakoof', 'H&M India', 'Zara India']
    };

    // Indian cities with tier classification
    const INDIAN_CITIES = {
        tier1: ['Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Hyderabad', 'Kolkata', 'Pune'],
        tier2: ['Ahmedabad', 'Jaipur', 'Lucknow', 'Chandigarh', 'Indore', 'Nagpur', 'Coimbatore', 'Kochi'],
        tier3: ['Bhopal', 'Patna', 'Ranchi', 'Guwahati', 'Dehradun', 'Mysore', 'Jodhpur', 'Udaipur']
    };

    // Signature UNIQLO Categories & Collections
    const CATEGORIES = {
        'UNIQLO Essentials': {
            'HEATTECH Thermal': { priceRange: [790, 1990], cost: 0.32, velocity: 'seasonal' },
            'AIRism Innerwear': { priceRange: [590, 1490], cost: 0.30, velocity: 'high' },
            'Ultra Light Down': { priceRange: [4990, 7990], cost: 0.45, velocity: 'seasonal' },
            'Supima Cotton T-Shirts': { priceRange: [990, 1990], cost: 0.35, velocity: 'high' }
        },
        'Men': {
            'UT Graphic T-Shirts': { priceRange: [990, 1990], cost: 0.35, velocity: 'high' },
            'Oxford Shirts': { priceRange: [1990, 2990], cost: 0.38, velocity: 'medium' },
            'Selvedge Jeans': { priceRange: [3490, 4990], cost: 0.42, velocity: 'high' },
            'Chino Pants': { priceRange: [2490, 3490], cost: 0.38, velocity: 'medium' },
            'EZY Joggers': { priceRange: [1990, 2990], cost: 0.35, velocity: 'high' }
        },
        'Women': {
            'Rayon Blouses': { priceRange: [1990, 2990], cost: 0.33, velocity: 'medium' },
            'Pleated Skirts': { priceRange: [2490, 3490], cost: 0.35, velocity: 'high' },
            'Linen Dresses': { priceRange: [2990, 4990], cost: 0.38, velocity: 'seasonal' },
            'Smart Trousers': { priceRange: [2490, 3990], cost: 0.40, velocity: 'high' },
            'UV Protection Parkas': { priceRange: [1990, 2990], cost: 0.35, velocity: 'high' }
        },
        'Competitor Hits': {
            'Oversized T-Shirts': { priceRange: [599, 1299], cost: 0.28, velocity: 'high' },
            'Graphic Hoodies': { priceRange: [1499, 2999], cost: 0.30, velocity: 'seasonal' },
            'Cargo Pants': { priceRange: [1999, 3999], cost: 0.35, velocity: 'high' },
            'Floral Co-ords': { priceRange: [1299, 3499], cost: 0.32, velocity: 'medium' }
        }
    };

    // Brand ecosystem
    const BRANDS = [
        'UNIQLO', 'The Souled Store', 'Snitch', 'Urbanic', 'Bewakoof', 'H&M', 'Zara'
    ];

    // Indian names for customers
    const INDIAN_NAMES = {
        first: {
            male: ['Rahul', 'Amit', 'Vikram', 'Arjun', 'Karan', 'Rohan', 'Aditya', 'Siddharth', 'Varun', 'Ankit', 'Prateek', 'Nikhil', 'Sahil', 'Gaurav', 'Deepak'],
            female: ['Priya', 'Sneha', 'Anjali', 'Neha', 'Pooja', 'Shruti', 'Kavita', 'Divya', 'Riya', 'Ananya', 'Ishita', 'Megha', 'Tanvi', 'Sakshi', 'Kritika']
        },
        last: ['Sharma', 'Verma', 'Gupta', 'Singh', 'Kumar', 'Patel', 'Reddy', 'Nair', 'Iyer', 'Mehta', 'Joshi', 'Agarwal', 'Banerjee', 'Das', 'Rao']
    };

    // Return reasons
    const RETURN_REASONS = [
        { code: 'SIZE_ISSUE', label: 'Size too small/large', frequency: 0.35 },
        { code: 'QUALITY_DEFECT', label: 'Quality issue/defect', frequency: 0.15 },
        { code: 'COLOR_MISMATCH', label: 'Color different from image', frequency: 0.12 },
        { code: 'WRONG_PRODUCT', label: 'Wrong product received', frequency: 0.08 },
        { code: 'NOT_AS_EXPECTED', label: 'Product not as expected', frequency: 0.18 },
        { code: 'DELAYED_DELIVERY', label: 'Delayed delivery - no longer needed', frequency: 0.07 },
        { code: 'CHANGED_MIND', label: 'Changed mind', frequency: 0.05 }
    ];

    // Suppliers
    const SUPPLIERS = [
        { id: 'SUP001', name: 'Tirupur Textiles', location: 'Tamil Nadu', specialty: 'T-Shirts, Tops' },
        { id: 'SUP002', name: 'Delhi Garments', location: 'Delhi NCR', specialty: 'Shirts, Trousers' },
        { id: 'SUP003', name: 'Mumbai Fashion Co', location: 'Maharashtra', specialty: 'Dresses, Western' },
        { id: 'SUP004', name: 'Ludhiana Knits', location: 'Punjab', specialty: 'Hoodies, Sweatshirts' },
        { id: 'SUP005', name: 'Bangalore Apparels', location: 'Karnataka', specialty: 'Jeans, Denims' },
        { id: 'SUP006', name: 'Kolkata Exports', location: 'West Bengal', specialty: 'Accessories' },
        { id: 'SUP007', name: 'Agra Footwear', location: 'Uttar Pradesh', specialty: 'Footwear' }
    ];

    // Warehouses
    const WAREHOUSES = [
        { id: 'WH-MUM', name: 'Mumbai Central', city: 'Mumbai', region: 'West' },
        { id: 'WH-DEL', name: 'Delhi Hub', city: 'Delhi', region: 'North' },
        { id: 'WH-BLR', name: 'Bangalore Fulfillment', city: 'Bangalore', region: 'South' },
        { id: 'WH-KOL', name: 'Kolkata East', city: 'Kolkata', region: 'East' }
    ];

    // ============== STORAGE ==============
    let products = [];
    let customers = [];
    let transactions = [];
    let returns = [];
    let reviews = [];
    let inventory = [];
    let competitors = [];
    let suppliers = [];
    let webAnalytics = [];

    // ============== UTILITY FUNCTIONS ==============
    function randomInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    function randomFloat(min, max, decimals = 2) {
        return parseFloat((Math.random() * (max - min) + min).toFixed(decimals));
    }

    function randomChoice(array) {
        return array[Math.floor(Math.random() * array.length)];
    }

    function weightedChoice(items) {
        const totalWeight = items.reduce((sum, item) => sum + item.frequency, 0);
        let random = Math.random() * totalWeight;
        for (const item of items) {
            random -= item.frequency;
            if (random <= 0) return item;
        }
        return items[items.length - 1];
    }

    function generateSKU(category, subcategory, index) {
        const catCode = category.substring(0, 3).toUpperCase();
        const subCode = subcategory.substring(0, 3).toUpperCase().replace(/\s/g, '');
        return `UQ-${catCode}-${subCode}-${String(index).padStart(4, '0')}`;
    }

    function generateDate(monthsAgo, daysRange = 30) {
        const now = new Date();
        const baseDate = new Date(now.setMonth(now.getMonth() - monthsAgo));
        baseDate.setDate(baseDate.getDate() + randomInt(0, daysRange));
        return baseDate;
    }

    function formatDate(date) {
        return date.toISOString().split('T')[0];
    }

    // ============== PRODUCT GENERATOR ==============
    function generateProducts() {
        products = [];
        let productId = 1;

        Object.entries(CATEGORIES).forEach(([category, subcategories]) => {
            Object.entries(subcategories).forEach(([subcategory, config]) => {
                const numProducts = randomInt(4, 8);

                for (let i = 0; i < numProducts; i++) {
                    const mrp = randomInt(config.priceRange[0], config.priceRange[1]);
                    const costPrice = Math.round(mrp * config.cost);
                    const currentDiscount = randomInt(0, 40);
                    const sellingPrice = Math.round(mrp * (1 - currentDiscount / 100));

                    const sizes = category === 'Accessories' || category === 'Footwear'
                        ? (category === 'Footwear' ? ['6', '7', '8', '9', '10', '11'] : ['Free Size'])
                        : ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

                    const colors = ['Black', 'White', 'Navy', 'Grey', 'Red', 'Blue', 'Green', 'Beige', 'Maroon', 'Olive'];
                    const materials = {
                        'T-Shirts': ['Cotton', '100% Cotton', 'Cotton Blend', 'Polyester'],
                        'Shirts': ['Cotton', 'Linen', 'Cotton Blend'],
                        'Jeans': ['Denim', 'Stretch Denim', 'Cotton Denim'],
                        'Dresses': ['Polyester', 'Crepe', 'Cotton', 'Georgette'],
                        'default': ['Cotton', 'Polyester', 'Blended']
                    };

                    let productName = '';
                    const brand = 'UNIQLO'; // Only UNIQLO products

                    if (subcategory.includes('HEATTECH')) productName = `UNIQLO HEATTECH ${randomChoice(['Crew Neck', 'V Neck', 'Turtleneck'])} T-Shirt`;
                    else if (subcategory.includes('AIRism')) productName = `UNIQLO AIRism ${randomChoice(['Mesh', 'Cotton', 'Anti-Odor'])} T-Shirt`;
                    else if (subcategory.includes('UT Graphic')) productName = `UNIQLO UT ${randomChoice(['Naruto', 'Disney', 'Keith Haring', 'Andy Warhol'])} Graphic T-Shirt`;
                    else if (subcategory.includes('Supima')) productName = `UNIQLO Supima Cotton ${randomChoice(['T-Shirt', 'Polo', 'Top'])}`;
                    else if (subcategory.includes('Selvedge')) productName = 'UNIQLO Selvedge Slim Fit Jeans';
                    else if (subcategory.includes('Ultra Light Down')) productName = 'UNIQLO Ultra Light Down Jacket';
                    else if (subcategory.includes('Rayon')) productName = `UNIQLO Rayon ${randomChoice(['Blouse', 'Top', 'Dress'])}`;
                    else if (subcategory.includes('Chino')) productName = `UNIQLO Smart Ankle ${randomChoice(['Chino Pants', 'Joggers'])}`;
                    else if (subcategory.includes('EZY')) productName = `UNIQLO EZY ${randomChoice(['Jeans', 'Ankle Pants', 'Jogger Pants'])}`;
                    else if (subcategory.includes('Oversized')) productName = `UNIQLO Oversized ${randomChoice(['U T-Shirt', 'Crew Neck', 'Sweat'])}`;
                    else if (subcategory.includes('Hoodie') || subcategory.includes('Hoodies')) productName = `UNIQLO ${randomChoice(['Dry Stretch', 'Ultra Stretch', 'Pocketable'])} Hoodie`;
                    else if (subcategory.includes('Cargo')) productName = `UNIQLO Cargo ${randomChoice(['Pants', 'Joggers', 'Shorts'])}`;
                    else if (subcategory.includes('Co-ord')) productName = `UNIQLO ${randomChoice(['Linen Blend', 'Rayon', 'Cotton'])} Co-ord Set`;
                    else productName = `UNIQLO ${subcategory} - Style ${randomInt(100, 999)}`;

                    products.push({
                        productId: productId,
                        sku: generateSKU(category, subcategory, productId),
                        name: productName,
                        brand: brand,
                        category: category,
                        subcategory: subcategory,
                        mrp: mrp,
                        sellingPrice: sellingPrice,
                        costPrice: costPrice,
                        discount: currentDiscount,
                        material: randomChoice(materials[subcategory] || materials.default),
                        sizes: sizes,
                        colors: randomChoice(colors),
                        launchDate: formatDate(generateDate(randomInt(1, 18))),
                        velocity: config.velocity,
                        rating: randomFloat(3.2, 4.8, 1),
                        reviewCount: randomInt(10, 500),
                        supplierId: randomChoice(SUPPLIERS).id,
                        elasticity: randomFloat(0.8, 2.2, 2),
                        marginPercent: parseFloat(((mrp - costPrice) / mrp * 100).toFixed(1))
                    });
                    productId++;
                }
            });
        });

        CONFIG.numProducts = products.length;
        return products;
    }

    // ============== CUSTOMER GENERATOR ==============
    function generateCustomers() {
        customers = [];

        for (let i = 1; i <= CONFIG.numCustomers; i++) {
            const gender = Math.random() > 0.45 ? 'Male' : 'Female';
            const firstName = randomChoice(INDIAN_NAMES.first[gender.toLowerCase()]);
            const lastName = randomChoice(INDIAN_NAMES.last);
            const age = randomInt(18, 45);

            // Tier distribution: 50% Tier1, 30% Tier2, 20% Tier3
            const tierRandom = Math.random();
            const cityTier = tierRandom < 0.5 ? 'tier1' : tierRandom < 0.8 ? 'tier2' : 'tier3';
            const city = randomChoice(INDIAN_CITIES[cityTier]);

            // Customer segments based on behavior
            const segmentRandom = Math.random();
            let segment, totalOrders, totalSpent, churnRisk;

            if (segmentRandom < 0.08) {
                segment = 'VIP';
                totalOrders = randomInt(15, 40);
                totalSpent = randomInt(25000, 80000);
                churnRisk = randomFloat(0.05, 0.15);
            } else if (segmentRandom < 0.22) {
                segment = 'Loyal';
                totalOrders = randomInt(8, 15);
                totalSpent = randomInt(12000, 30000);
                churnRisk = randomFloat(0.10, 0.25);
            } else if (segmentRandom < 0.50) {
                segment = 'Regular';
                totalOrders = randomInt(3, 8);
                totalSpent = randomInt(4000, 15000);
                churnRisk = randomFloat(0.20, 0.40);
            } else if (segmentRandom < 0.72) {
                segment = 'Occasional';
                totalOrders = randomInt(1, 3);
                totalSpent = randomInt(1000, 5000);
                churnRisk = randomFloat(0.35, 0.55);
            } else if (segmentRandom < 0.88) {
                segment = 'At-Risk';
                totalOrders = randomInt(2, 6);
                totalSpent = randomInt(2000, 10000);
                churnRisk = randomFloat(0.60, 0.85);
            } else {
                segment = 'Churned';
                totalOrders = randomInt(1, 4);
                totalSpent = randomInt(1000, 6000);
                churnRisk = randomFloat(0.85, 0.98);
            }

            const signupMonthsAgo = randomInt(1, 36);
            const lastPurchaseMonthsAgo = segment === 'Churned' ? randomInt(6, 12) :
                segment === 'At-Risk' ? randomInt(2, 5) :
                    randomInt(0, 2);

            customers.push({
                customerId: i,
                email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}${randomInt(1, 999)}@email.com`,
                firstName: firstName,
                lastName: lastName,
                fullName: `${firstName} ${lastName}`,
                gender: gender,
                age: age,
                ageGroup: age < 25 ? '18-24' : age < 35 ? '25-34' : '35-45',
                city: city,
                cityTier: cityTier.replace('tier', 'Tier '),
                signupDate: formatDate(generateDate(signupMonthsAgo)),
                lastPurchaseDate: formatDate(generateDate(lastPurchaseMonthsAgo)),
                totalOrders: totalOrders,
                totalSpent: totalSpent,
                avgOrderValue: Math.round(totalSpent / totalOrders),
                segment: segment,
                churnRisk: churnRisk,
                loyaltyPoints: totalSpent * randomFloat(0.05, 0.12),
                preferredCategory: randomChoice(Object.keys(CATEGORIES)),
                preferredPayment: randomChoice(['UPI', 'Credit Card', 'Debit Card', 'COD', 'Wallet']),
                appUser: Math.random() > 0.4,
                newsletterSubscriber: Math.random() > 0.35,
                clv: Math.round(totalSpent * randomFloat(1.2, 2.5))
            });
        }

        return customers;
    }

    // ============== TRANSACTION GENERATOR ==============
    function generateTransactions() {
        transactions = [];

        // Seasonal multipliers (India: Diwali Oct-Nov, Summer Mar-May, Monsoon Jun-Aug)
        const seasonalFactors = {
            0: 0.8,   // Jan - post festive lull
            1: 0.75,  // Feb
            2: 0.9,   // Mar - summer starts
            3: 1.0,   // Apr
            4: 1.1,   // May - summer peak
            5: 0.85,  // Jun - monsoon
            6: 0.8,   // Jul
            7: 0.85,  // Aug
            8: 1.0,   // Sep - festive prep
            9: 1.3,   // Oct - Diwali
            10: 1.4,  // Nov - peak festive
            11: 1.1   // Dec
        };

        const channels = ['Website', 'App', 'Website', 'App', 'Website', 'App', 'Partner'];
        const paymentMethods = ['UPI', 'Credit Card', 'Debit Card', 'COD', 'Wallet', 'EMI'];

        for (let i = 1; i <= CONFIG.numTransactions; i++) {
            const customer = randomChoice(customers);
            const product = randomChoice(products);
            const monthsAgo = randomInt(0, CONFIG.dataMonths);
            const transactionDate = generateDate(monthsAgo, 30);
            const month = transactionDate.getMonth();

            // Apply seasonal and velocity factors
            const seasonFactor = seasonalFactors[month];
            const velocityFactor = { high: 1.3, medium: 1.0, seasonal: month >= 9 && month <= 11 ? 1.5 : 0.7, low: 0.6 }[product.velocity];

            // Skip some based on factors (simulating realistic demand)
            if (Math.random() > seasonFactor * velocityFactor * 0.8) continue;

            const quantity = Math.random() > 0.85 ? randomInt(2, 3) : 1;
            const size = randomChoice(product.sizes);
            const unitPrice = product.sellingPrice;
            const additionalDiscount = Math.random() > 0.7 ? randomInt(5, 15) : 0;
            const finalPrice = Math.round(unitPrice * (1 - additionalDiscount / 100));
            const totalAmount = finalPrice * quantity;
            const profit = (finalPrice - product.costPrice) * quantity;

            const channel = randomChoice(channels);
            const promoCode = additionalDiscount > 0 ? `UNIQLO${randomInt(10, 50)}` : null;

            transactions.push({
                transactionId: i,
                orderId: `ORD${String(i).padStart(8, '0')}`,
                date: formatDate(transactionDate),
                timestamp: transactionDate.toISOString(),
                customerId: customer.customerId,
                customerName: customer.fullName,
                customerSegment: customer.segment,
                productId: product.productId,
                sku: product.sku,
                productName: product.name,
                category: product.category,
                subcategory: product.subcategory,
                brand: product.brand,
                size: size,
                color: product.colors,
                quantity: quantity,
                mrp: product.mrp,
                unitPrice: unitPrice,
                discount: product.discount + additionalDiscount,
                finalPrice: finalPrice,
                totalAmount: totalAmount,
                costPrice: product.costPrice,
                profit: profit,
                marginPercent: parseFloat(((finalPrice - product.costPrice) / finalPrice * 100).toFixed(1)),
                channel: channel,
                paymentMethod: randomChoice(paymentMethods),
                promoCode: promoCode,
                city: customer.city,
                cityTier: customer.cityTier,
                warehouse: randomChoice(WAREHOUSES).id,
                deliveryDays: randomInt(2, 7),
                deliveryStatus: 'Delivered'
            });
        }

        CONFIG.numTransactions = transactions.length;
        return transactions;
    }

    // ============== RETURNS GENERATOR ==============
    function generateReturns() {
        returns = [];

        // Select ~15% of transactions as returns
        const returnableTransactions = transactions.filter(() => Math.random() < 0.15);

        returnableTransactions.forEach((txn, index) => {
            const reason = weightedChoice(RETURN_REASONS);
            const returnDate = new Date(txn.date);
            returnDate.setDate(returnDate.getDate() + randomInt(3, 15));

            const refundAmount = reason.code === 'WRONG_PRODUCT' ? txn.totalAmount :
                Math.round(txn.totalAmount * randomFloat(0.85, 1.0));

            returns.push({
                returnId: index + 1,
                orderId: txn.orderId,
                transactionId: txn.transactionId,
                customerId: txn.customerId,
                productId: txn.productId,
                sku: txn.sku,
                productName: txn.productName,
                category: txn.category,
                subcategory: txn.subcategory,
                size: txn.size,
                returnDate: formatDate(returnDate),
                purchaseDate: txn.date,
                reasonCode: reason.code,
                reasonLabel: reason.label,
                reasonCategory: reason.code.includes('SIZE') ? 'Fit Issue' :
                    reason.code.includes('QUALITY') ? 'Quality Issue' :
                        reason.code.includes('COLOR') || reason.code.includes('EXPECTED') ? 'Expectation Mismatch' : 'Other',
                refundAmount: refundAmount,
                originalAmount: txn.totalAmount,
                refundMethod: randomChoice(['Original Payment', 'Wallet Credit', 'Bank Transfer']),
                returnStatus: 'Completed',
                qcResult: reason.code === 'QUALITY_DEFECT' ? 'Defective' : 'Resellable',
                supplierId: products.find(p => p.productId === txn.productId)?.supplierId
            });
        });

        CONFIG.numReturns = returns.length;
        return returns;
    }

    // ============== REVIEWS GENERATOR ==============
    function generateReviews() {
        reviews = [];

        const reviewTemplates = {
            5: [
                "Excellent quality! Fits perfectly.",
                "Love this product. Worth every penny!",
                "Amazing quality for the price. Highly recommend!",
                "Perfect fit and great material. Will buy again.",
                "Superb! Exactly as shown in pictures."
            ],
            4: [
                "Good product. Slightly different shade but okay.",
                "Nice quality, delivery was quick.",
                "Happy with the purchase. Good value for money.",
                "Fits well, material is decent.",
                "Good product, minor stitching issue but acceptable."
            ],
            3: [
                "Average quality. Expected better.",
                "Product is okay, nothing special.",
                "Decent for the price, but sizing is off.",
                "Mediocre quality, color faded after wash.",
                "It's fine, but I've seen better."
            ],
            2: [
                "Disappointed. Quality not as expected.",
                "Size runs very small. Poor fitting.",
                "Material is cheap. Not worth the price.",
                "Received damaged product. Not happy.",
                "Color completely different from picture."
            ],
            1: [
                "Terrible quality! Complete waste of money.",
                "Product tore after first use. Very poor.",
                "Worst purchase ever. Do not buy!",
                "Fake product. Nothing like the image.",
                "Extremely disappointed. Returning immediately."
            ]
        };

        for (let i = 1; i <= CONFIG.numReviews; i++) {
            const product = randomChoice(products);
            const customer = randomChoice(customers);

            // Rating distribution: More 4-5 star reviews
            const ratingRandom = Math.random();
            const rating = ratingRandom < 0.35 ? 5 :
                ratingRandom < 0.65 ? 4 :
                    ratingRandom < 0.80 ? 3 :
                        ratingRandom < 0.92 ? 2 : 1;

            const reviewDate = generateDate(randomInt(0, CONFIG.dataMonths));
            const sentiment = rating >= 4 ? 'Positive' : rating === 3 ? 'Neutral' : 'Negative';
            const sentimentScore = rating >= 4 ? randomFloat(0.7, 0.95) :
                rating === 3 ? randomFloat(0.4, 0.6) :
                    randomFloat(0.1, 0.35);

            reviews.push({
                reviewId: i,
                productId: product.productId,
                sku: product.sku,
                productName: product.name,
                category: product.category,
                subcategory: product.subcategory,
                customerId: customer.customerId,
                customerName: customer.fullName,
                rating: rating,
                reviewText: randomChoice(reviewTemplates[rating]),
                reviewDate: formatDate(reviewDate),
                sentiment: sentiment,
                sentimentScore: sentimentScore,
                helpful: randomInt(0, 50),
                verified: Math.random() > 0.2,
                hasImages: Math.random() > 0.8
            });
        }

        return reviews;
    }

    // ============== INVENTORY GENERATOR ==============
    function generateInventory() {
        inventory = [];

        products.forEach(product => {
            WAREHOUSES.forEach(warehouse => {
                const baseStock = product.velocity === 'high' ? randomInt(50, 200) :
                    product.velocity === 'medium' ? randomInt(30, 100) :
                        product.velocity === 'seasonal' ? randomInt(20, 80) :
                            randomInt(10, 50);

                // Add some low stock scenarios for realism
                const stockMultiplier = Math.random() < 0.15 ? 0.1 : Math.random() < 0.3 ? 0.5 : 1;
                const stockLevel = Math.round(baseStock * stockMultiplier);
                const reorderPoint = Math.round(baseStock * 0.25);

                inventory.push({
                    productId: product.productId,
                    sku: product.sku,
                    productName: product.name,
                    category: product.category,
                    warehouseId: warehouse.id,
                    warehouseName: warehouse.name,
                    region: warehouse.region,
                    stockLevel: stockLevel,
                    inTransit: randomInt(0, 30),
                    reserved: randomInt(0, 10),
                    availableStock: Math.max(0, stockLevel - randomInt(0, 10)),
                    reorderPoint: reorderPoint,
                    reorderQty: reorderPoint * 2,
                    leadTimeDays: randomInt(5, 15),
                    holdingCostPerUnit: Math.round(product.costPrice * 0.02),
                    daysOfStock: stockLevel > 0 ? randomInt(7, 60) : 0,
                    stockStatus: stockLevel <= reorderPoint * 0.5 ? 'Critical' :
                        stockLevel <= reorderPoint ? 'Low' :
                            stockLevel > reorderPoint * 3 ? 'Excess' : 'Optimal',
                    lastRestocked: formatDate(generateDate(randomInt(0, 2))),
                    lastSold: formatDate(generateDate(0, 7))
                });
            });
        });

        return inventory;
    }

    // ============== COMPETITOR PRICING GENERATOR ==============
    function generateCompetitorPricing() {
        competitors = [];

        products.forEach(product => {
            CONFIG.competitors.forEach(competitor => {
                // Not all products available on all competitors
                if (Math.random() < 0.3) return;

                // Competitor pricing strategy
                let priceVariance;
                switch (competitor) {
                    case 'Myntra':
                        priceVariance = randomFloat(0.95, 1.10); // Premium pricing
                        break;
                    case 'Ajio':
                        priceVariance = randomFloat(0.88, 1.02); // Value pricing
                        break;
                    case 'Bewakoof':
                        priceVariance = randomFloat(0.80, 0.95); // Aggressive pricing
                        break;
                    case 'H&M India':
                        priceVariance = randomFloat(1.0, 1.20); // Premium
                        break;
                    case 'Zara India':
                        priceVariance = randomFloat(1.10, 1.35); // Luxury
                        break;
                    default:
                        priceVariance = randomFloat(0.90, 1.05);
                }

                const competitorPrice = Math.round(product.sellingPrice * priceVariance);
                const competitorDiscount = randomInt(10, 50);

                competitors.push({
                    productId: product.productId,
                    sku: product.sku,
                    productName: product.name,
                    category: product.category,
                    uniqloPrice: product.sellingPrice,
                    uniqloMrp: product.mrp,
                    competitor: competitor,
                    competitorPrice: competitorPrice,
                    competitorMrp: Math.round(competitorPrice * (1 + competitorDiscount / 100)),
                    competitorDiscount: competitorDiscount,
                    priceDifference: competitorPrice - product.sellingPrice,
                    priceDifferencePercent: parseFloat(((competitorPrice - product.sellingPrice) / product.sellingPrice * 100).toFixed(1)),
                    pricePosition: competitorPrice > product.sellingPrice ? 'Cheaper' :
                        competitorPrice < product.sellingPrice ? 'Pricier' : 'Same',
                    lastScraped: formatDate(new Date()),
                    inStock: Math.random() > 0.15
                });
            });
        });

        return competitors;
    }

    // ============== SUPPLIER DATA GENERATOR ==============
    function generateSupplierData() {
        suppliers = [];

        SUPPLIERS.forEach((supplier, index) => {
            const batches = randomInt(20, 50);
            const defectRate = randomFloat(0.02, 0.12);
            const onTimeRate = randomFloat(0.75, 0.98);

            for (let i = 0; i < batches; i++) {
                const batchDate = generateDate(randomInt(0, CONFIG.dataMonths));
                const orderQty = randomInt(100, 1000);
                const defects = Math.round(orderQty * defectRate * randomFloat(0.5, 1.5));

                suppliers.push({
                    supplierId: supplier.id,
                    supplierName: supplier.name,
                    location: supplier.location,
                    specialty: supplier.specialty,
                    batchId: `${supplier.id}-B${String(i + 1).padStart(4, '0')}`,
                    productionDate: formatDate(batchDate),
                    orderQuantity: orderQty,
                    receivedQuantity: Math.round(orderQty * randomFloat(0.95, 1.0)),
                    defectsCount: defects,
                    defectRate: parseFloat((defects / orderQty * 100).toFixed(2)),
                    onTimeDelivery: Math.random() < onTimeRate,
                    deliveryDelayDays: Math.random() < onTimeRate ? 0 : randomInt(1, 7),
                    inspectionScore: randomFloat(60, 98, 0),
                    reworkCost: defects > 0 ? defects * randomInt(50, 150) : 0,
                    qualityGrade: defects / orderQty < 0.03 ? 'A' : defects / orderQty < 0.07 ? 'B' : 'C',
                    paymentStatus: 'Paid'
                });
            }
        });

        return suppliers;
    }

    // ============== WEB ANALYTICS GENERATOR ==============
    function generateWebAnalytics() {
        webAnalytics = [];

        for (let daysAgo = 0; daysAgo < 90; daysAgo++) {
            const date = new Date();
            date.setDate(date.getDate() - daysAgo);

            const dayOfWeek = date.getDay();
            const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
            const baseSessions = isWeekend ? randomInt(8000, 15000) : randomInt(5000, 10000);

            const sessions = baseSessions;
            const pageViews = sessions * randomFloat(3, 6);
            const productViews = Math.round(sessions * randomFloat(0.6, 0.8));
            const addToCart = Math.round(productViews * randomFloat(0.15, 0.25));
            const checkouts = Math.round(addToCart * randomFloat(0.4, 0.6));
            const purchases = Math.round(checkouts * randomFloat(0.6, 0.8));
            const cartAbandonment = Math.round((addToCart - checkouts) / addToCart * 100);

            webAnalytics.push({
                date: formatDate(date),
                sessions: sessions,
                uniqueVisitors: Math.round(sessions * randomFloat(0.7, 0.85)),
                pageViews: Math.round(pageViews),
                avgSessionDuration: randomFloat(2, 8, 1),
                bounceRate: randomFloat(35, 55, 1),
                productViews: productViews,
                addToCart: addToCart,
                cartAbandonment: cartAbandonment,
                checkoutStarted: checkouts,
                purchases: purchases,
                conversionRate: parseFloat((purchases / sessions * 100).toFixed(2)),
                revenue: purchases * randomInt(800, 1500),
                avgOrderValue: randomInt(900, 1800),
                newUsers: Math.round(sessions * randomFloat(0.3, 0.5)),
                returningUsers: Math.round(sessions * randomFloat(0.5, 0.7)),
                mobileShare: randomFloat(65, 80, 1),
                appShare: randomFloat(25, 40, 1),
                trafficSource: {
                    organic: randomFloat(25, 35),
                    paid: randomFloat(20, 30),
                    social: randomFloat(15, 25),
                    direct: randomFloat(15, 20),
                    referral: randomFloat(5, 10)
                }
            });
        }

        return webAnalytics;
    }

    // ============== GENERATE ALL DATA ==============
    function generateAllData() {
        console.log('🚀 Generating UNIQLO-style dataset...');

        generateProducts();
        console.log(`✓ Generated ${products.length} products`);

        generateCustomers();
        console.log(`✓ Generated ${customers.length} customers`);

        generateTransactions();
        console.log(`✓ Generated ${transactions.length} transactions`);

        generateReturns();
        console.log(`✓ Generated ${returns.length} returns`);

        generateReviews();
        console.log(`✓ Generated ${reviews.length} reviews`);

        generateInventory();
        console.log(`✓ Generated ${inventory.length} inventory records`);

        generateCompetitorPricing();
        console.log(`✓ Generated ${competitors.length} competitor price points`);

        generateSupplierData();
        console.log(`✓ Generated ${suppliers.length} supplier batches`);

        generateWebAnalytics();
        console.log(`✓ Generated ${webAnalytics.length} days of web analytics`);

        return getDataSummary();
    }

    // ============== GETTERS ==============
    function getProducts() { return products; }
    function getCustomers() { return customers; }
    function getTransactions() { return transactions; }
    function getReturns() { return returns; }
    function getReviews() { return reviews; }
    function getInventory() { return inventory; }
    function getCompetitors() { return competitors; }
    function getSuppliers() { return suppliers; }
    function getWebAnalytics() { return webAnalytics; }

    function getDataSummary() {
        const totalRevenue = transactions.reduce((sum, t) => sum + t.totalAmount, 0);
        const totalProfit = transactions.reduce((sum, t) => sum + t.profit, 0);
        const totalReturns = returns.reduce((sum, r) => sum + r.refundAmount, 0);

        return {
            products: products.length,
            customers: customers.length,
            transactions: transactions.length,
            returns: returns.length,
            reviews: reviews.length,
            inventoryRecords: inventory.length,
            competitorPrices: competitors.length,
            supplierBatches: suppliers.length,
            webAnalyticsDays: webAnalytics.length,
            metrics: {
                totalRevenue: totalRevenue,
                totalProfit: totalProfit,
                netRevenue: totalRevenue - totalReturns,
                avgOrderValue: Math.round(totalRevenue / transactions.length),
                returnRate: parseFloat((returns.length / transactions.length * 100).toFixed(1)),
                avgRating: parseFloat((reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)),
                lowStockProducts: inventory.filter(i => i.stockStatus === 'Low' || i.stockStatus === 'Critical').length
            }
        };
    }

    // ============== ANALYTICS FUNCTIONS ==============
    function getKPIs() {
        const totalRevenue = transactions.reduce((sum, t) => sum + t.totalAmount, 0);
        const totalProfit = transactions.reduce((sum, t) => sum + t.profit, 0);
        const totalReturns = returns.reduce((sum, r) => sum + r.refundAmount, 0);
        const avgOrderValue = transactions.length ? totalRevenue / transactions.length : 0;

        return {
            revenue: totalRevenue,
            profit: totalProfit,
            netRevenue: totalRevenue - totalReturns,
            productCount: products.length,
            customerCount: customers.length,
            transactionCount: transactions.length,
            avgOrderValue: avgOrderValue,
            returnRate: transactions.length ? (returns.length / transactions.length * 100) : 0,
            grossMargin: totalRevenue ? (totalProfit / totalRevenue * 100) : 0,
            avgRating: reviews.length ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : 0
        };
    }

    function getSalesByDate(days = 30) {
        const cutoff = new Date();
        cutoff.setDate(cutoff.getDate() - days);

        return transactions
            .filter(t => new Date(t.date) >= cutoff)
            .reduce((acc, txn) => {
                const dateKey = new Date(txn.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                if (!acc[dateKey]) {
                    acc[dateKey] = { revenue: 0, profit: 0, orders: 0 };
                }
                acc[dateKey].revenue += txn.totalAmount;
                acc[dateKey].profit += txn.profit;
                acc[dateKey].orders += 1;
                return acc;
            }, {});
    }

    function getCategoryPerformance() {
        return transactions.reduce((acc, txn) => {
            if (!acc[txn.category]) {
                acc[txn.category] = { revenue: 0, quantity: 0, profit: 0, orders: 0 };
            }
            acc[txn.category].revenue += txn.totalAmount;
            acc[txn.category].quantity += txn.quantity;
            acc[txn.category].profit += txn.profit;
            acc[txn.category].orders += 1;
            return acc;
        }, {});
    }

    function getCustomerSegments() {
        return customers.reduce((acc, cust) => {
            acc[cust.segment] = (acc[cust.segment] || 0) + 1;
            return acc;
        }, {});
    }

    function getTopProducts(limit = 10) {
        const productSales = transactions.reduce((acc, txn) => {
            if (!acc[txn.productId]) {
                acc[txn.productId] = {
                    product: products.find(p => p.productId === txn.productId),
                    revenue: 0,
                    quantity: 0,
                    orders: 0
                };
            }
            acc[txn.productId].revenue += txn.totalAmount;
            acc[txn.productId].quantity += txn.quantity;
            acc[txn.productId].orders += 1;
            return acc;
        }, {});

        return Object.values(productSales)
            .sort((a, b) => b.revenue - a.revenue)
            .slice(0, limit);
    }

    function getReturnAnalysis() {
        const byReason = returns.reduce((acc, ret) => {
            acc[ret.reasonCode] = (acc[ret.reasonCode] || 0) + 1;
            return acc;
        }, {});

        const byCategory = returns.reduce((acc, ret) => {
            acc[ret.category] = (acc[ret.category] || 0) + 1;
            return acc;
        }, {});

        return { byReason, byCategory };
    }

    function getProducts() { return [...products]; }
    function getCustomers() { return [...customers]; }
    function getTransactions() { return [...transactions]; }
    function getReturns() { return [...returns]; }
    function getReviews() { return [...reviews]; }
    function getInventory() { return [...inventory]; }
    function getCompetitors() { return [...competitors]; }
    function getSuppliers() { return [...suppliers]; }
    function getWebAnalytics() { return [...webAnalytics]; }

    function searchProducts(query) {
        if (!query) return [];
        const q = query.toLowerCase();
        return products.filter(p =>
            p.name.toLowerCase().includes(q) ||
            p.sku.toLowerCase().includes(q) ||
            p.subcategory.toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q)
        ).slice(0, 5);
    }

    // ============== PUBLIC API ==============
    return {
        generateAllData,
        getProducts,
        getCustomers,
        getTransactions,
        getReturns,
        getReviews,
        getInventory,
        getCompetitors,
        getSuppliers,
        getWebAnalytics,
        getDataSummary,
        getKPIs,
        getSalesByDate,
        getCategoryPerformance,
        getCustomerSegments,
        getTopProducts,
        getReturnAnalysis,
        searchProducts,
        CONFIG,
        CATEGORIES,
        INDIAN_CITIES,
        WAREHOUSES,
        SUPPLIERS: SUPPLIERS
    };
})();

// Expose to global scope
window.uniqloData = UniqloDataGenerator;
