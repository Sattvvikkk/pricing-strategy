/* =====================================================
   UNIQLO Forecasting Module - Demand & Trend Prediction
   Multi-horizon demand forecasting with seasonality
   ===================================================== */

const ForecastingModule = (function () {

    // ============== DEMAND FORECASTING ==============
    function forecastDemand(productId, horizonDays = 30) {
        const transactions = window.uniqloData.getTransactions();
        const product = window.uniqloData.getProducts().find(p => p.productId === productId);

        if (!product) return null;

        // Get historical sales for this product
        const productSales = transactions.filter(t => t.productId === productId);

        // Calculate base demand
        const avgDailySales = productSales.length / 90; // Assuming 90 days of data

        // Seasonal factors (Indian market)
        const seasonalFactors = getSeasonalFactors();

        // Generate forecast
        const forecast = [];
        const today = new Date();

        for (let day = 1; day <= horizonDays; day++) {
            const forecastDate = new Date(today);
            forecastDate.setDate(forecastDate.getDate() + day);

            const month = forecastDate.getMonth();
            const dayOfWeek = forecastDate.getDay();
            const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

            // Apply factors
            let demandForecast = avgDailySales * seasonalFactors[month];
            demandForecast *= isWeekend ? 1.3 : 1.0;
            demandForecast *= product.velocity === 'high' ? 1.4 : product.velocity === 'medium' ? 1.0 : 0.7;

            // Add randomness for realism
            const noise = 1 + (Math.random() - 0.5) * 0.3;
            demandForecast *= noise;

            // Confidence interval
            const uncertainty = day * 0.02; // Uncertainty grows with horizon
            const confidence = Math.max(0.6, 0.95 - uncertainty);

            forecast.push({
                date: forecastDate.toISOString().split('T')[0],
                dayOfWeek: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][dayOfWeek],
                predicted: Math.round(demandForecast * 10) / 10,
                lowerBound: Math.round(demandForecast * (1 - uncertainty) * 10) / 10,
                upperBound: Math.round(demandForecast * (1 + uncertainty) * 10) / 10,
                confidence: Math.round(confidence * 100)
            });
        }

        return {
            productId,
            productName: product.name,
            category: product.category,
            horizonDays,
            forecast,
            metrics: calculateForecastMetrics(forecast),
            recommendations: generateDemandRecommendations(product, forecast)
        };
    }

    function forecastCategoryDemand(category, horizonDays = 30) {
        const transactions = window.uniqloData.getTransactions();
        const products = window.uniqloData.getProducts().filter(p => p.category === category);

        // Aggregate category sales
        const categorySales = transactions.filter(t => t.category === category);
        const avgDailySales = categorySales.length / 90;

        const seasonalFactors = getSeasonalFactors();
        const forecast = [];
        const today = new Date();

        for (let day = 1; day <= horizonDays; day++) {
            const forecastDate = new Date(today);
            forecastDate.setDate(forecastDate.getDate() + day);

            const month = forecastDate.getMonth();
            const dayOfWeek = forecastDate.getDay();
            const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

            let demandForecast = avgDailySales * seasonalFactors[month];
            demandForecast *= isWeekend ? 1.25 : 1.0;

            const noise = 1 + (Math.random() - 0.5) * 0.25;
            demandForecast *= noise;

            const uncertainty = day * 0.015;
            const confidence = Math.max(0.65, 0.95 - uncertainty);

            const avgPrice = products.reduce((sum, p) => sum + p.sellingPrice, 0) / products.length;
            const revenueForecast = demandForecast * avgPrice;

            forecast.push({
                date: forecastDate.toISOString().split('T')[0],
                demandUnits: Math.round(demandForecast),
                revenueForecast: Math.round(revenueForecast),
                lowerBound: Math.round(demandForecast * (1 - uncertainty)),
                upperBound: Math.round(demandForecast * (1 + uncertainty)),
                confidence: Math.round(confidence * 100)
            });
        }

        return {
            category,
            productCount: products.length,
            horizonDays,
            forecast,
            totalForecastedDemand: forecast.reduce((sum, f) => sum + f.demandUnits, 0),
            totalForecastedRevenue: forecast.reduce((sum, f) => sum + f.revenueForecast, 0)
        };
    }

    function getSeasonalFactors() {
        return {
            0: 0.75,   // Jan - post festive lull
            1: 0.70,   // Feb - low season
            2: 0.85,   // Mar - summer starts
            3: 0.95,   // Apr - summer
            4: 1.05,   // May - summer peak
            5: 0.80,   // Jun - monsoon
            6: 0.75,   // Jul - heavy monsoon
            7: 0.85,   // Aug - monsoon easing
            8: 1.0,    // Sep - festive prep
            9: 1.35,   // Oct - Navratri/Diwali
            10: 1.45,  // Nov - peak festive
            11: 1.10   // Dec - year end sales
        };
    }

    function calculateForecastMetrics(forecast) {
        const total = forecast.reduce((sum, f) => sum + f.predicted, 0);
        const avgDaily = total / forecast.length;
        const maxDay = forecast.reduce((max, f) => f.predicted > max.predicted ? f : max, forecast[0]);
        const minDay = forecast.reduce((min, f) => f.predicted < min.predicted ? f : min, forecast[0]);

        return {
            totalForecasted: Math.round(total),
            avgDaily: Math.round(avgDaily * 10) / 10,
            peakDay: { date: maxDay.date, demand: maxDay.predicted },
            lowDay: { date: minDay.date, demand: minDay.predicted },
            avgConfidence: Math.round(forecast.reduce((sum, f) => sum + f.confidence, 0) / forecast.length)
        };
    }

    function generateDemandRecommendations(product, forecast) {
        const recommendations = [];
        const totalDemand = forecast.reduce((sum, f) => sum + f.predicted, 0);
        const inventory = window.uniqloData.getInventory().filter(i => i.productId === product.productId);
        const totalStock = inventory.reduce((sum, i) => sum + i.availableStock, 0);

        if (totalStock < totalDemand * 0.8) {
            recommendations.push({
                type: 'RESTOCK',
                priority: 'High',
                message: `Stock levels may not meet forecasted demand. Consider ordering ${Math.round(totalDemand - totalStock)} units.`,
                impact: 'Prevent ₹' + Math.round((totalDemand - totalStock) * product.sellingPrice).toLocaleString() + ' lost sales'
            });
        }

        if (product.velocity === 'high' && totalStock > totalDemand * 2) {
            recommendations.push({
                type: 'EXCESS_STOCK',
                priority: 'Medium',
                message: 'Stock levels exceed 2x forecasted demand. Consider promotional pricing.',
                impact: 'Reduce holding costs by ₹' + Math.round(totalStock * product.costPrice * 0.02).toLocaleString()
            });
        }

        return recommendations;
    }

    // ============== TREND ANALYSIS ==============
    function analyzeTrends() {
        const transactions = window.uniqloData.getTransactions();
        const products = window.uniqloData.getProducts();

        // Calculate week-over-week growth
        const now = new Date();
        const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        const twoWeeksAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);

        const thisWeekSales = transactions.filter(t => new Date(t.date) >= oneWeekAgo);
        const lastWeekSales = transactions.filter(t => new Date(t.date) >= twoWeeksAgo && new Date(t.date) < oneWeekAgo);

        // Category trends
        const categoryTrends = {};
        products.forEach(p => {
            const category = p.category;
            if (!categoryTrends[category]) {
                categoryTrends[category] = { thisWeek: 0, lastWeek: 0 };
            }
        });

        thisWeekSales.forEach(t => {
            if (categoryTrends[t.category]) {
                categoryTrends[t.category].thisWeek += t.totalAmount;
            }
        });

        lastWeekSales.forEach(t => {
            if (categoryTrends[t.category]) {
                categoryTrends[t.category].lastWeek += t.totalAmount;
            }
        });

        const trends = Object.entries(categoryTrends).map(([category, data]) => {
            const growth = data.lastWeek > 0 ? ((data.thisWeek - data.lastWeek) / data.lastWeek * 100) : 0;
            return {
                category,
                thisWeekRevenue: data.thisWeek,
                lastWeekRevenue: data.lastWeek,
                growthPercent: Math.round(growth * 10) / 10,
                trend: growth > 10 ? 'Rising' : growth < -10 ? 'Falling' : 'Stable',
                signal: growth > 10 ? '🔥' : growth < -10 ? '❄️' : '➡️'
            };
        }).sort((a, b) => b.growthPercent - a.growthPercent);

        return trends;
    }

    function identifyTrendingProducts(limit = 15) {
        const transactions = window.uniqloData.getTransactions();
        const products = window.uniqloData.getProducts();
        const reviews = window.uniqloData.getReviews();

        // Score each product
        const productScores = products.map(product => {
            const productTxns = transactions.filter(t => t.productId === product.productId);
            const productReviews = reviews.filter(r => r.productId === product.productId);

            // Recent sales velocity
            const recentTxns = productTxns.filter(t => {
                const txnDate = new Date(t.date);
                const thirtyDaysAgo = new Date();
                thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
                return txnDate >= thirtyDaysAgo;
            });

            const recentRevenue = recentTxns.reduce((sum, t) => sum + t.totalAmount, 0);
            const avgRating = productReviews.length > 0
                ? productReviews.reduce((sum, r) => sum + r.rating, 0) / productReviews.length
                : 3.5;

            // Trend score calculation
            const velocityScore = recentTxns.length * 10;
            const revenueScore = recentRevenue / 1000;
            const ratingScore = avgRating * 20;
            const reviewCountScore = Math.min(productReviews.length, 100);

            const trendScore = velocityScore + revenueScore + ratingScore + reviewCountScore;

            return {
                productId: product.productId,
                sku: product.sku,
                name: product.name,
                category: product.category,
                subcategory: product.subcategory,
                price: product.sellingPrice,
                rating: Math.round(avgRating * 10) / 10,
                recentOrders: recentTxns.length,
                recentRevenue: recentRevenue,
                trendScore: Math.round(trendScore),
                trend: trendScore > 150 ? 'Hot 🔥' : trendScore > 80 ? 'Rising 📈' : 'Stable'
            };
        });

        return productScores
            .sort((a, b) => b.trendScore - a.trendScore)
            .slice(0, limit);
    }

    // ============== SEASONALITY ANALYSIS ==============
    function analyzeSeasonality() {
        const transactions = window.uniqloData.getTransactions();

        // Monthly patterns
        const monthlyPatterns = {};
        for (let m = 0; m < 12; m++) {
            monthlyPatterns[m] = { revenue: 0, orders: 0 };
        }

        transactions.forEach(t => {
            const month = new Date(t.date).getMonth();
            monthlyPatterns[month].revenue += t.totalAmount;
            monthlyPatterns[month].orders += 1;
        });

        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const avgRevenue = Object.values(monthlyPatterns).reduce((sum, m) => sum + m.revenue, 0) / 12;

        const seasonality = monthNames.map((name, i) => ({
            month: name,
            monthIndex: i,
            revenue: monthlyPatterns[i].revenue,
            orders: monthlyPatterns[i].orders,
            seasonalIndex: monthlyPatterns[i].revenue / avgRevenue,
            level: monthlyPatterns[i].revenue > avgRevenue * 1.2 ? 'Peak' :
                monthlyPatterns[i].revenue < avgRevenue * 0.8 ? 'Low' : 'Normal'
        }));

        // Day of week patterns
        const dayPatterns = {};
        for (let d = 0; d < 7; d++) {
            dayPatterns[d] = { revenue: 0, orders: 0 };
        }

        transactions.forEach(t => {
            const day = new Date(t.date).getDay();
            dayPatterns[day].revenue += t.totalAmount;
            dayPatterns[day].orders += 1;
        });

        const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const weeklyPattern = dayNames.map((name, i) => ({
            day: name,
            revenue: dayPatterns[i].revenue,
            orders: dayPatterns[i].orders
        }));

        return {
            monthly: seasonality,
            weekly: weeklyPattern,
            insights: generateSeasonalInsights(seasonality)
        };
    }

    function generateSeasonalInsights(seasonality) {
        const insights = [];
        const peak = seasonality.reduce((max, m) => m.revenue > max.revenue ? m : max, seasonality[0]);
        const low = seasonality.reduce((min, m) => m.revenue < min.revenue ? m : min, seasonality[0]);

        insights.push({
            type: 'PEAK_SEASON',
            message: `${peak.month} is your peak month with ${peak.level} demand. Plan inventory and marketing accordingly.`
        });

        insights.push({
            type: 'LOW_SEASON',
            message: `${low.month} shows lowest demand. Consider promotional campaigns or flash sales.`
        });

        return insights;
    }

    // ============== FORECAST ACCURACY TRACKING ==============
    function calculateForecastAccuracy() {
        // Simulated accuracy metrics (in real system, compare past forecasts to actuals)
        return {
            overallMAPE: 12.5,
            weeklyMAPE: 8.3,
            monthlyMAPE: 15.2,
            categoryAccuracy: {
                'Men': 88.5,
                'Women': 91.2,
                'Accessories': 85.3,
                'Footwear': 87.8
            },
            trend: 'Improving',
            lastUpdated: new Date().toISOString()
        };
    }

    // ============== PUBLIC API ==============
    return {
        forecastDemand,
        forecastCategoryDemand,
        analyzeTrends,
        identifyTrendingProducts,
        analyzeSeasonality,
        calculateForecastAccuracy,
        getSeasonalFactors
    };
})();

window.forecastingModule = ForecastingModule;
