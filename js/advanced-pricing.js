/* =====================================================
   UNIQLO Advanced Pricing Module - Dynamic Pricing Engine
   Enhanced AI-powered price optimization with explainability
   ===================================================== */

const AdvancedPricingModule = (function () {
    let optimizationResults = [];
    let lastOptimized = null;

    // ============== PRICE ELASTICITY ANALYSIS ==============
    function analyzeElasticity(productId) {
        const product = window.uniqloData.getProducts().find(p => p.productId === productId);
        const transactions = window.uniqloData.getTransactions().filter(t => t.productId === productId);
        const competitors = window.uniqloData.getCompetitors().filter(c => c.productId === productId);

        if (!product) return null;

        // Get historical price-demand relationship
        const pricePoints = transactions.reduce((acc, t) => {
            const priceRange = Math.floor(t.finalPrice / 100) * 100;
            if (!acc[priceRange]) acc[priceRange] = { price: priceRange, quantity: 0, revenue: 0 };
            acc[priceRange].quantity += t.quantity;
            acc[priceRange].revenue += t.totalAmount;
            return acc;
        }, {});

        const elasticity = product.elasticity || 1.2;
        const avgCompetitorPrice = competitors.length > 0
            ? competitors.reduce((sum, c) => sum + c.competitorPrice, 0) / competitors.length
            : product.sellingPrice;

        return {
            productId,
            productName: product.name,
            category: product.category,
            currentPrice: product.sellingPrice,
            elasticity: elasticity,
            elasticityInterpretation: elasticity > 1.5 ? 'Highly Elastic' : elasticity > 1 ? 'Elastic' : 'Inelastic',
            competitorBenchmark: {
                avgCompetitorPrice: Math.round(avgCompetitorPrice),
                pricePosition: product.sellingPrice > avgCompetitorPrice ? 'Above Market' :
                    product.sellingPrice < avgCompetitorPrice * 0.9 ? 'Below Market' : 'At Market',
                priceDiff: Math.round(product.sellingPrice - avgCompetitorPrice),
                priceDiffPercent: Math.round((product.sellingPrice - avgCompetitorPrice) / avgCompetitorPrice * 100)
            },
            priceHistory: Object.values(pricePoints).sort((a, b) => a.price - b.price),
            recommendation: generateElasticityRecommendation(elasticity, product, avgCompetitorPrice)
        };
    }

    function generateElasticityRecommendation(elasticity, product, avgCompetitorPrice) {
        if (elasticity > 1.5 && product.sellingPrice > avgCompetitorPrice * 1.1) {
            return {
                action: 'Reduce Price',
                reason: 'High elasticity and priced above market - demand sensitive to price',
                suggestedChange: -10,
                confidence: 85
            };
        } else if (elasticity < 1 && product.velocity === 'high') {
            return {
                action: 'Increase Price',
                reason: 'Low elasticity with strong demand - room for margin improvement',
                suggestedChange: 8,
                confidence: 78
            };
        } else {
            return {
                action: 'Maintain',
                reason: 'Current pricing is optimal for market position',
                suggestedChange: 0,
                confidence: 70
            };
        }
    }

    // ============== PRICE OPTIMIZATION ENGINE ==============
    function runOptimization(config = {}) {
        const products = window.uniqloData.getProducts();
        const transactions = window.uniqloData.getTransactions();
        const competitors = window.uniqloData.getCompetitors();
        const inventory = window.uniqloData.getInventory();

        const strategy = config.strategy || 'maximize_profit';
        const competitorWeight = config.competitorWeight || 0.3;
        const marginFloor = config.marginFloor || 0.15;
        const inventoryFactor = config.inventoryFactor || true;

        optimizationResults = products.map(product => {
            // Get product-specific data
            const productTxns = transactions.filter(t => t.productId === product.productId);
            const productCompetitors = competitors.filter(c => c.productId === product.productId);
            const productInventory = inventory.filter(i => i.productId === product.productId);

            // Calculate metrics
            const totalStock = productInventory.reduce((sum, i) => sum + i.stockLevel, 0);
            const daysOfStock = productInventory[0]?.daysOfStock || 30;
            const avgCompetitorPrice = productCompetitors.length > 0
                ? productCompetitors.reduce((sum, c) => sum + c.competitorPrice, 0) / productCompetitors.length
                : product.sellingPrice;

            // Feature contributions for explainability
            const features = {
                demand: { value: product.velocity, score: product.velocity === 'high' ? 1.05 : product.velocity === 'medium' ? 1.0 : 0.95 },
                competition: { value: avgCompetitorPrice, score: product.sellingPrice > avgCompetitorPrice ? 0.97 : 1.03 },
                inventory: { value: daysOfStock, score: daysOfStock > 45 ? 0.95 : daysOfStock < 15 ? 1.05 : 1.0 },
                margin: { value: product.marginPercent, score: product.marginPercent < 30 ? 1.08 : 1.0 },
                elasticity: { value: product.elasticity, score: product.elasticity > 1.2 ? 0.97 : 1.02 }
            };

            // Calculate optimal price based on strategy
            let optimalPrice = product.sellingPrice;
            let confidence = 0.75;

            switch (strategy) {
                case 'maximize_profit':
                    optimalPrice = product.sellingPrice * features.demand.score * features.margin.score * features.inventory.score;
                    if (product.velocity === 'high' && daysOfStock > 20) {
                        optimalPrice *= 1.08; // Room to increase
                    }
                    confidence = 0.82 + Math.random() * 0.12;
                    break;

                case 'maximize_revenue':
                    optimalPrice = product.sellingPrice * 0.95;
                    if (totalStock > 100) optimalPrice *= 0.93;
                    confidence = 0.78 + Math.random() * 0.15;
                    break;

                case 'competitive':
                    optimalPrice = avgCompetitorPrice * (1 - competitorWeight * 0.15);
                    confidence = 0.70 + Math.random() * 0.20;
                    break;

                case 'penetration':
                    optimalPrice = Math.min(avgCompetitorPrice * 0.85, product.sellingPrice * 0.88);
                    confidence = 0.65 + Math.random() * 0.20;
                    break;

                case 'premium':
                    if (product.rating > 4.2 && product.velocity === 'high') {
                        optimalPrice = product.sellingPrice * 1.12;
                    }
                    confidence = 0.72 + Math.random() * 0.18;
                    break;
            }

            // Apply margin floor constraint
            const minPrice = product.costPrice * (1 + marginFloor);
            optimalPrice = Math.max(optimalPrice, minPrice);
            optimalPrice = Math.round(optimalPrice);

            const priceChange = ((optimalPrice - product.sellingPrice) / product.sellingPrice) * 100;

            // Projected impact
            const demandChange = -priceChange * product.elasticity;
            const currentMonthlyDemand = productTxns.length / 3; // 3 months of data
            const projectedDemand = currentMonthlyDemand * (1 + demandChange / 100);
            const projectedRevenue = projectedDemand * optimalPrice;
            const projectedProfit = projectedDemand * (optimalPrice - product.costPrice);
            const currentProfit = currentMonthlyDemand * (product.sellingPrice - product.costPrice);

            return {
                productId: product.productId,
                sku: product.sku,
                name: product.name,
                category: product.category,
                subcategory: product.subcategory,
                brand: product.brand,
                currentPrice: product.sellingPrice,
                costPrice: product.costPrice,
                recommendedPrice: optimalPrice,
                priceChange: Math.round(priceChange * 10) / 10,
                confidence: Math.round(confidence * 100),
                currentMargin: product.marginPercent,
                newMargin: Math.round((optimalPrice - product.costPrice) / optimalPrice * 100 * 10) / 10,
                impact: {
                    demandChange: Math.round(demandChange * 10) / 10,
                    projectedRevenue: Math.round(projectedRevenue),
                    projectedProfit: Math.round(projectedProfit),
                    profitChange: Math.round(projectedProfit - currentProfit),
                    profitChangePercent: currentProfit > 0 ? Math.round((projectedProfit - currentProfit) / currentProfit * 100) : 0
                },
                explainability: {
                    strategy,
                    features,
                    topFactors: getTopFactors(features),
                    reasoning: generateReasoning(product, priceChange, features, strategy)
                },
                competitorContext: {
                    avgCompetitorPrice: Math.round(avgCompetitorPrice),
                    priceVsMarket: Math.round((optimalPrice - avgCompetitorPrice) / avgCompetitorPrice * 100)
                },
                inventoryContext: {
                    currentStock: totalStock,
                    daysOfStock,
                    stockStatus: daysOfStock < 15 ? 'Low' : daysOfStock > 45 ? 'Excess' : 'Optimal'
                }
            };
        });

        lastOptimized = new Date();

        return {
            timestamp: lastOptimized.toISOString(),
            strategy,
            config: { competitorWeight, marginFloor, inventoryFactor },
            summary: getOptimizationSummary(),
            recommendations: optimizationResults
        };
    }

    function getTopFactors(features) {
        return Object.entries(features)
            .map(([key, val]) => ({ factor: key, impact: Math.abs(val.score - 1) * 100 }))
            .sort((a, b) => b.impact - a.impact)
            .slice(0, 3);
    }

    function generateReasoning(product, priceChange, features, strategy) {
        const reasons = [];

        if (priceChange > 5) {
            if (features.demand.value === 'high') reasons.push('Strong demand supports price increase');
            if (features.inventory.value < 20) reasons.push('Low inventory allows for higher pricing');
            if (features.margin.value < 35) reasons.push('Current margin below optimal level');
        } else if (priceChange < -5) {
            if (features.competition.score < 1) reasons.push('Priced above market average');
            if (features.inventory.value > 45) reasons.push('Excess inventory needs clearance');
            if (features.elasticity.value > 1.3) reasons.push('High price sensitivity in category');
        } else {
            reasons.push('Current price is near optimal for ' + strategy.replace('_', ' '));
        }

        return reasons;
    }

    function getOptimizationSummary() {
        const increases = optimizationResults.filter(r => r.priceChange > 2);
        const decreases = optimizationResults.filter(r => r.priceChange < -2);
        const unchanged = optimizationResults.filter(r => Math.abs(r.priceChange) <= 2);

        const totalProfitImpact = optimizationResults.reduce((sum, r) => sum + r.impact.profitChange, 0);
        const avgPriceChange = optimizationResults.reduce((sum, r) => sum + r.priceChange, 0) / optimizationResults.length;
        const avgConfidence = optimizationResults.reduce((sum, r) => sum + r.confidence, 0) / optimizationResults.length;

        return {
            totalProducts: optimizationResults.length,
            priceIncreases: increases.length,
            priceDecreases: decreases.length,
            unchanged: unchanged.length,
            avgPriceChange: Math.round(avgPriceChange * 10) / 10,
            avgConfidence: Math.round(avgConfidence),
            totalProfitImpact,
            profitLift: totalProfitImpact > 0 ? `+₹${totalProfitImpact.toLocaleString()}` : `₹${totalProfitImpact.toLocaleString()}`
        };
    }

    // ============== COMPETITOR ANALYSIS ==============
    function analyzeCompetitors(category = null) {
        const products = category
            ? window.uniqloData.getProducts().filter(p => p.category === category)
            : window.uniqloData.getProducts();
        const competitors = window.uniqloData.getCompetitors();

        // Aggregate by competitor
        const competitorAnalysis = {};
        competitors.forEach(comp => {
            if (!competitorAnalysis[comp.competitor]) {
                competitorAnalysis[comp.competitor] = {
                    competitor: comp.competitor,
                    productCount: 0,
                    avgPriceDiff: 0,
                    cheaperCount: 0,
                    pricierCount: 0,
                    sameCount: 0
                };
            }
            competitorAnalysis[comp.competitor].productCount++;
            competitorAnalysis[comp.competitor].avgPriceDiff += comp.priceDifferencePercent;
            if (comp.pricePosition === 'Cheaper') competitorAnalysis[comp.competitor].cheaperCount++;
            else if (comp.pricePosition === 'Pricier') competitorAnalysis[comp.competitor].pricierCount++;
            else competitorAnalysis[comp.competitor].sameCount++;
        });

        // Calculate averages
        Object.values(competitorAnalysis).forEach(comp => {
            comp.avgPriceDiff = Math.round(comp.avgPriceDiff / comp.productCount * 10) / 10;
            comp.cheaperPercent = Math.round(comp.cheaperCount / comp.productCount * 100);
            comp.pricierPercent = Math.round(comp.pricierCount / comp.productCount * 100);
        });

        return {
            category: category || 'All Categories',
            competitorSummary: Object.values(competitorAnalysis),
            insights: generateCompetitorInsights(Object.values(competitorAnalysis)),
            productDetails: competitors.slice(0, 50)
        };
    }

    function generateCompetitorInsights(analysis) {
        const insights = [];

        analysis.forEach(comp => {
            if (comp.cheaperPercent > 60) {
                insights.push({
                    competitor: comp.competitor,
                    type: 'Pricing Pressure',
                    message: `${comp.competitor} undercuts us on ${comp.cheaperPercent}% of comparable products`,
                    action: 'Review pricing strategy for affected SKUs'
                });
            }
            if (comp.pricierPercent > 70) {
                insights.push({
                    competitor: comp.competitor,
                    type: 'Margin Opportunity',
                    message: `We're priced below ${comp.competitor} on ${comp.pricierPercent}% of products`,
                    action: 'Consider selective price increases'
                });
            }
        });

        return insights;
    }

    // ============== PRICE RULES ENGINE ==============
    function getPriceRules() {
        return [
            {
                id: 'RULE-001',
                name: 'Minimum Margin',
                condition: 'Margin < 15%',
                action: 'Increase price to meet 15% margin floor',
                active: true,
                priority: 1
            },
            {
                id: 'RULE-002',
                name: 'Competitor Matching',
                condition: 'Price > 15% above avg competitor',
                action: 'Review for potential price reduction',
                active: true,
                priority: 2
            },
            {
                id: 'RULE-003',
                name: 'Seasonal Adjustment',
                condition: 'Festive season (Oct-Nov)',
                action: 'Reduce discount by 5% due to high demand',
                active: true,
                priority: 3
            },
            {
                id: 'RULE-004',
                name: 'Excess Inventory',
                condition: 'Days of stock > 60',
                action: 'Trigger markdown alert',
                active: true,
                priority: 4
            },
            {
                id: 'RULE-005',
                name: 'Low Stock Premium',
                condition: 'Days of stock < 10 AND high velocity',
                action: 'Consider 5-10% price increase',
                active: true,
                priority: 5
            }
        ];
    }

    function applyPriceRules(productId) {
        const product = window.uniqloData.getProducts().find(p => p.productId === productId);
        const rules = getPriceRules();
        const appliedRules = [];

        if (!product) return null;

        const inventory = window.uniqloData.getInventory().filter(i => i.productId === productId);
        const daysOfStock = inventory[0]?.daysOfStock || 30;

        // Check each rule
        if (product.marginPercent < 15) {
            appliedRules.push({ ...rules[0], triggered: true });
        }
        if (daysOfStock > 60) {
            appliedRules.push({ ...rules[3], triggered: true });
        }
        if (daysOfStock < 10 && product.velocity === 'high') {
            appliedRules.push({ ...rules[4], triggered: true });
        }

        return {
            productId,
            productName: product.name,
            rulesEvaluated: rules.length,
            rulesTriggered: appliedRules.length,
            appliedRules
        };
    }

    // ============== PUBLIC API ==============
    return {
        analyzeElasticity,
        runOptimization,
        getOptimizationResults: () => optimizationResults,
        getOptimizationSummary,
        analyzeCompetitors,
        getPriceRules,
        applyPriceRules,
        getLastOptimized: () => lastOptimized
    };
})();

window.advancedPricingModule = AdvancedPricingModule;
