/* =====================================================
   UNIQLO Competitive Benchmarking Module
   Strategic comparison vs D2C Youth Fashion Brands
   ===================================================== */

const BenchmarkingModule = (function () {

    // Competitor profiles - D2C Youth Fashion Brands (competitor landscape)
    const COMPETITORS = {
        'Bewakoof': {
            avgRating: 4.3,
            returnRate: 12,
            deliveryDays: 3.2,
            avgDiscount: 22,
            conversionRate: 3.8,
            nps: 45,
            pricePositioning: 'value',
            strengthCategories: ['T-Shirts', 'Hoodies', 'Sweatshirts'],
            brandType: 'Youth Streetwear',
            founded: 2012,
            revenue: '₹500Cr+'
        },
        'The Souled Store': {
            avgRating: 4.4,
            returnRate: 10,
            deliveryDays: 3.5,
            avgDiscount: 18,
            conversionRate: 4.0,
            nps: 52,
            pricePositioning: 'mid',
            strengthCategories: ['Graphic Tees', 'Merchandise', 'Sleepwear'],
            brandType: 'Pop Culture Fashion',
            founded: 2013,
            revenue: '₹400Cr+'
        },
        'Snitch': {
            avgRating: 4.2,
            returnRate: 14,
            deliveryDays: 3.8,
            avgDiscount: 25,
            conversionRate: 3.5,
            nps: 42,
            pricePositioning: 'value',
            strengthCategories: ['Shirts', 'Jeans', 'Co-ord Sets'],
            brandType: "Men's Trendy Fashion",
            founded: 2019,
            revenue: '₹200Cr+'
        },
        'Urbanic': {
            avgRating: 4.1,
            returnRate: 16,
            deliveryDays: 4.0,
            avgDiscount: 28,
            conversionRate: 3.6,
            nps: 40,
            pricePositioning: 'value',
            strengthCategories: ['Dresses', 'Tops', 'Co-ord Sets'],
            brandType: "Women's Fast Fashion",
            founded: 2019,
            revenue: '₹350Cr+'
        }
    };

    // ============== PRICING BENCHMARKING ==============
    function analyzePricingBenchmark() {
        const competitors = window.uniqloData?.getCompetitors() || [];
        const products = window.uniqloData?.getProducts() || [];

        // Calculate price index for each product vs competitors
        const priceAnalysis = products.map(product => {
            const productComps = competitors.filter(c => c.productId === product.productId);

            if (productComps.length === 0) {
                return {
                    ...product,
                    avgCompetitorPrice: null,
                    priceIndex: 1,
                    priceGap: 0,
                    pricePosition: 'No Data',
                    recommendation: null
                };
            }

            const avgCompPrice = productComps.reduce((sum, c) => sum + c.competitorPrice, 0) / productComps.length;
            const priceIndex = product.sellingPrice / avgCompPrice;
            const priceGap = ((product.sellingPrice - avgCompPrice) / avgCompPrice * 100);

            let pricePosition, recommendation;

            if (priceIndex > 1.15) {
                pricePosition = 'Overpriced';
                recommendation = {
                    action: 'REDUCE',
                    amount: Math.round((priceIndex - 1.05) * 100),
                    reason: 'Priced significantly above market',
                    expectedImpact: `+${Math.round((priceIndex - 1) * 15)}% conversion`
                };
            } else if (priceIndex > 1.05) {
                pricePosition = 'Slightly High';
                recommendation = {
                    action: 'CONSIDER_REDUCE',
                    amount: Math.round((priceIndex - 1) * 100),
                    reason: 'Priced above market average',
                    expectedImpact: `+${Math.round((priceIndex - 1) * 10)}% conversion`
                };
            } else if (priceIndex < 0.85) {
                pricePosition = 'Underpriced';
                recommendation = {
                    action: 'INCREASE',
                    amount: Math.round((0.95 - priceIndex) * 100),
                    reason: 'Leaving margin on table',
                    expectedImpact: `+${Math.round((0.95 - priceIndex) * product.sellingPrice)}₹ per unit`
                };
            } else if (priceIndex < 0.95) {
                pricePosition = 'Value Leader';
                recommendation = {
                    action: 'HOLD',
                    amount: 0,
                    reason: 'Competitive advantage position',
                    expectedImpact: 'Maintain market share'
                };
            } else {
                pricePosition = 'Competitive';
                recommendation = {
                    action: 'HOLD',
                    amount: 0,
                    reason: 'Price aligned with market',
                    expectedImpact: 'Optimize via non-price factors'
                };
            }

            return {
                productId: product.productId,
                sku: product.sku,
                name: product.name,
                category: product.category,
                subcategory: product.subcategory,
                ourPrice: product.sellingPrice,
                avgCompetitorPrice: Math.round(avgCompPrice),
                priceIndex: Math.round(priceIndex * 100) / 100,
                priceGap: Math.round(priceGap * 10) / 10,
                pricePosition,
                rating: product.rating,
                velocity: product.velocity,
                recommendation,
                competitorDetails: productComps.map(c => ({
                    competitor: c.competitor,
                    price: c.competitorPrice,
                    diff: c.competitorPrice - product.sellingPrice
                }))
            };
        });

        // Summary statistics
        const withData = priceAnalysis.filter(p => p.avgCompetitorPrice !== null);
        const overpriced = withData.filter(p => p.pricePosition === 'Overpriced');
        const underpriced = withData.filter(p => p.pricePosition === 'Underpriced');
        const competitive = withData.filter(p => p.pricePosition === 'Competitive');

        return {
            products: priceAnalysis,
            summary: {
                totalAnalyzed: withData.length,
                overpriced: overpriced.length,
                overpricedPercent: Math.round(overpriced.length / withData.length * 100),
                underpriced: underpriced.length,
                underpricedPercent: Math.round(underpriced.length / withData.length * 100),
                competitive: competitive.length,
                competitivePercent: Math.round(competitive.length / withData.length * 100),
                avgPriceIndex: Math.round(withData.reduce((sum, p) => sum + p.priceIndex, 0) / withData.length * 100) / 100,
                marginLeakage: Math.round(underpriced.reduce((sum, p) => sum + (p.avgCompetitorPrice - p.ourPrice), 0))
            },
            insights: generatePricingInsights(priceAnalysis)
        };
    }

    function generatePricingInsights(priceAnalysis) {
        const insights = [];

        // Group by category
        const byCategory = priceAnalysis.reduce((acc, p) => {
            if (!acc[p.category]) acc[p.category] = [];
            acc[p.category].push(p);
            return acc;
        }, {});

        Object.entries(byCategory).forEach(([category, products]) => {
            const overpriced = products.filter(p => p.pricePosition === 'Overpriced');
            const avgIndex = products.reduce((sum, p) => sum + p.priceIndex, 0) / products.length;

            if (overpriced.length > products.length * 0.3) {
                insights.push({
                    type: 'ALERT',
                    category,
                    message: `${Math.round(overpriced.length / products.length * 100)}% of ${category} products are overpriced vs competitors`,
                    impact: `Potential ${Math.round(overpriced.length * 12)}% revenue lift with price optimization`,
                    priority: 'High'
                });
            }

            if (avgIndex < 0.9) {
                insights.push({
                    type: 'OPPORTUNITY',
                    category,
                    message: `${category} is priced ${Math.round((1 - avgIndex) * 100)}% below market - margin opportunity`,
                    impact: `+₹${Math.round(products.length * 50)} potential margin per month`,
                    priority: 'Medium'
                });
            }
        });

        return insights;
    }

    // ============== DISCOUNT BENCHMARKING ==============
    function analyzeDiscountBenchmark() {
        const transactions = window.uniqloData?.getTransactions() || [];
        const products = window.uniqloData?.getProducts() || [];

        // Our discount metrics
        const ourMetrics = {
            avgDiscount: products.reduce((sum, p) => sum + p.discount, 0) / products.length,
            discountFrequency: products.filter(p => p.discount > 0).length / products.length * 100,
            avgDiscountDepth: products.filter(p => p.discount > 0).reduce((sum, p) => sum + p.discount, 0) / products.filter(p => p.discount > 0).length || 0,
            heavyDiscount: products.filter(p => p.discount > 30).length,
            moderateDiscount: products.filter(p => p.discount > 10 && p.discount <= 30).length,
            lightDiscount: products.filter(p => p.discount > 0 && p.discount <= 10).length
        };

        // Competitor benchmarks
        const competitorBenchmarks = Object.entries(COMPETITORS).map(([name, data]) => ({
            competitor: name,
            avgDiscount: data.avgDiscount,
            discountStrategy: data.avgDiscount > 30 ? 'Aggressive' : data.avgDiscount > 20 ? 'Moderate' : 'Conservative',
            conversionRate: data.conversionRate
        }));

        // Calculate discount efficiency
        const avgCompetitorDiscount = competitorBenchmarks.reduce((sum, c) => sum + c.avgDiscount, 0) / competitorBenchmarks.length;
        const discountGap = ourMetrics.avgDiscount - avgCompetitorDiscount;

        return {
            ourMetrics: {
                ...ourMetrics,
                avgDiscount: Math.round(ourMetrics.avgDiscount * 10) / 10,
                discountFrequency: Math.round(ourMetrics.discountFrequency),
                avgDiscountDepth: Math.round(ourMetrics.avgDiscountDepth * 10) / 10
            },
            competitorBenchmarks,
            comparison: {
                vsMarketAvg: Math.round(discountGap * 10) / 10,
                efficiency: discountGap > 5 ? 'Over-discounting' : discountGap < -5 ? 'Under-discounting' : 'Aligned',
                recommendation: discountGap > 5
                    ? 'Reduce discount depth by 5-8% without impacting conversion'
                    : discountGap < -5
                        ? 'Strategic discounting may boost conversion'
                        : 'Maintain current discount strategy'
            },
            insights: [
                {
                    type: discountGap > 5 ? 'WARNING' : 'INFO',
                    message: discountGap > 5
                        ? `We discount ${Math.round(discountGap)}% more than competitors - margin erosion risk`
                        : `Discount levels aligned with market at ${Math.round(ourMetrics.avgDiscount)}%`,
                    impact: discountGap > 5 ? `Potential ₹${Math.round(discountGap * 1000)} savings per 100 units` : null
                }
            ]
        };
    }

    // ============== CX BENCHMARKING ==============
    function analyzeCXBenchmark() {
        const reviews = window.uniqloData?.getReviews() || [];
        const returns = window.uniqloData?.getReturns() || [];
        const transactions = window.uniqloData?.getTransactions() || [];
        const webData = window.uniqloData?.getWebAnalytics() || [];

        // Our CX metrics
        const avgRating = reviews.length > 0 ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : 0;
        const returnRate = transactions.length > 0 ? (returns.length / transactions.length * 100) : 0;
        const positiveReviews = reviews.filter(r => r.rating >= 4).length;
        const negativeReviews = reviews.filter(r => r.rating <= 2).length;
        const avgDeliveryDays = transactions.length > 0
            ? transactions.reduce((sum, t) => sum + t.deliveryDays, 0) / transactions.length
            : 0;

        const ourMetrics = {
            avgRating: Math.round(avgRating * 10) / 10,
            returnRate: Math.round(returnRate * 10) / 10,
            positiveReviewPercent: Math.round(positiveReviews / reviews.length * 100) || 0,
            negativeReviewPercent: Math.round(negativeReviews / reviews.length * 100) || 0,
            avgDeliveryDays: Math.round(avgDeliveryDays * 10) / 10,
            nps: 35, // Simulated
            conversionRate: webData.length > 0 ? webData[0].conversionRate : 2.5
        };

        // Benchmark comparison
        const comparison = Object.entries(COMPETITORS).map(([name, data]) => ({
            competitor: name,
            avgRating: data.avgRating,
            ratingGap: Math.round((ourMetrics.avgRating - data.avgRating) * 10) / 10,
            returnRate: data.returnRate,
            returnGap: Math.round((ourMetrics.returnRate - data.returnRate) * 10) / 10,
            deliveryDays: data.deliveryDays,
            deliveryGap: Math.round((ourMetrics.avgDeliveryDays - data.deliveryDays) * 10) / 10,
            nps: data.nps,
            npsGap: ourMetrics.nps - data.nps,
            conversionRate: data.conversionRate,
            conversionGap: Math.round((ourMetrics.conversionRate - data.conversionRate) * 10) / 10
        }));

        // Calculate CX score
        const cxScore = calculateCXScore(ourMetrics);
        const avgCompetitorCXScore = comparison.reduce((sum, c) =>
            sum + calculateCXScore({ avgRating: c.avgRating, returnRate: c.returnRate, avgDeliveryDays: c.deliveryDays, nps: c.nps }), 0
        ) / comparison.length;

        return {
            ourMetrics,
            competitorComparison: comparison,
            cxScore: Math.round(cxScore),
            cxGap: Math.round(cxScore - avgCompetitorCXScore),
            insights: generateCXInsights(ourMetrics, comparison),
            priorityActions: getCXPriorityActions(ourMetrics, comparison)
        };
    }

    function calculateCXScore(metrics) {
        // Weighted CX score (0-100)
        const ratingScore = (metrics.avgRating / 5) * 100 * 0.3;
        const returnScore = Math.max(0, (30 - metrics.returnRate) / 30) * 100 * 0.25;
        const deliveryScore = Math.max(0, (7 - metrics.avgDeliveryDays) / 7) * 100 * 0.2;
        const npsScore = ((metrics.nps + 100) / 200) * 100 * 0.25;
        return ratingScore + returnScore + deliveryScore + npsScore;
    }

    function generateCXInsights(ourMetrics, comparison) {
        const insights = [];

        // Rating insights
        const betterRating = comparison.filter(c => c.ratingGap >= 0);
        if (betterRating.length < comparison.length / 2) {
            insights.push({
                type: 'ALERT',
                area: 'Ratings',
                message: `Our rating (${ourMetrics.avgRating}) is below ${comparison.length - betterRating.length} of ${comparison.length} competitors`,
                impact: 'Lower ratings correlate with 12-18% lower conversion'
            });
        }

        // Return rate insights
        const avgCompetitorReturn = comparison.reduce((sum, c) => sum + c.returnRate, 0) / comparison.length;
        if (ourMetrics.returnRate > avgCompetitorReturn + 5) {
            insights.push({
                type: 'CRITICAL',
                area: 'Returns',
                message: `Return rate ${Math.round(ourMetrics.returnRate - avgCompetitorReturn)}% higher than competitors`,
                impact: `₹${Math.round((ourMetrics.returnRate - avgCompetitorReturn) * 50000)} monthly margin loss`
            });
        }

        // Delivery insights
        const avgCompetitorDelivery = comparison.reduce((sum, c) => sum + c.deliveryDays, 0) / comparison.length;
        if (ourMetrics.avgDeliveryDays > avgCompetitorDelivery + 1) {
            insights.push({
                type: 'WARNING',
                area: 'Delivery',
                message: `Delivery ${Math.round(ourMetrics.avgDeliveryDays - avgCompetitorDelivery)} days slower than market`,
                impact: 'Consider 3PL optimization or regional warehouse expansion'
            });
        }

        return insights;
    }

    function getCXPriorityActions(ourMetrics, comparison) {
        const actions = [];

        const avgCompReturn = comparison.reduce((sum, c) => sum + c.returnRate, 0) / comparison.length;
        if (ourMetrics.returnRate > avgCompReturn) {
            actions.push({
                priority: 1,
                area: 'Returns Reduction',
                action: 'Implement AI size recommendation on product pages',
                expectedROI: '+₹2L monthly savings',
                effort: 'Medium'
            });
        }

        if (ourMetrics.avgRating < 4.0) {
            actions.push({
                priority: 2,
                area: 'Rating Improvement',
                action: 'Quality audit on low-rated categories + supplier CAPA',
                expectedROI: '+15% conversion on improved SKUs',
                effort: 'High'
            });
        }

        actions.push({
            priority: 3,
            area: 'NPS Improvement',
            action: 'Post-delivery feedback loop + loyalty program',
            expectedROI: '+8% repeat purchase rate',
            effort: 'Medium'
        });

        return actions;
    }

    // ============== PRODUCT ASSORTMENT BENCHMARKING ==============
    function analyzeAssortmentBenchmark() {
        const products = window.uniqloData?.getProducts() || [];

        // Analyze our assortment
        const byCategory = products.reduce((acc, p) => {
            if (!acc[p.category]) acc[p.category] = { count: 0, subcategories: new Set(), priceRanges: {} };
            acc[p.category].count++;
            acc[p.category].subcategories.add(p.subcategory);

            const priceRange = p.sellingPrice < 500 ? 'Budget (<₹500)' :
                p.sellingPrice < 1000 ? 'Value (₹500-999)' :
                    p.sellingPrice < 2000 ? 'Mid (₹1000-1999)' :
                        'Premium (₹2000+)';
            acc[p.category].priceRanges[priceRange] = (acc[p.category].priceRanges[priceRange] || 0) + 1;
            return acc;
        }, {});

        // Competitor benchmarks (simulated)
        const competitorAssortment = {
            'Bewakoof': { 'Men': 450, 'Women': 380, 'Accessories': 120, 'Footwear': 80 },
            'Myntra': { 'Men': 2500, 'Women': 3000, 'Accessories': 800, 'Footwear': 600 },
            'Ajio': { 'Men': 1800, 'Women': 2200, 'Accessories': 500, 'Footwear': 400 }
        };

        // Identify gaps
        const gaps = [];
        Object.entries(byCategory).forEach(([category, data]) => {
            const ourCount = data.count;
            const bewakoofCount = competitorAssortment['Bewakoof'][category] || 0;

            if (bewakoofCount > ourCount * 2) {
                gaps.push({
                    category,
                    ourCount,
                    competitorCount: bewakoofCount,
                    gap: bewakoofCount - ourCount,
                    recommendation: `Expand ${category} assortment by ${Math.round((bewakoofCount - ourCount) / ourCount * 100)}%`
                });
            }

            // Price band gaps
            if (!data.priceRanges['Value (₹500-999)'] || data.priceRanges['Value (₹500-999)'] < ourCount * 0.3) {
                gaps.push({
                    category,
                    type: 'Price Band',
                    gap: 'Under-represented in ₹500-999 range',
                    recommendation: 'Add products in high-demand value segment',
                    impact: 'Capture 35% of market demand in this band'
                });
            }
        });

        return {
            ourAssortment: Object.entries(byCategory).map(([cat, data]) => ({
                category: cat,
                productCount: data.count,
                subcategories: data.subcategories.size,
                priceRanges: data.priceRanges
            })),
            competitorComparison: competitorAssortment,
            gaps,
            insights: [
                {
                    type: 'OPPORTUNITY',
                    message: 'Value segment (₹500-999) under-represented vs Bewakoof',
                    impact: 'Missing high-demand, high-volume segment'
                }
            ]
        };
    }

    // ============== COMPETITIVE SCORECARD ==============
    function getCompetitiveScorecard() {
        const pricing = analyzePricingBenchmark();
        const cx = analyzeCXBenchmark();
        const discount = analyzeDiscountBenchmark();
        const assortment = analyzeAssortmentBenchmark();

        // Calculate overall scores
        const priceCompetitiveness = 100 - Math.abs(pricing.summary.avgPriceIndex - 1) * 50;
        const cxScore = cx.cxScore;
        const operationalScore = Math.max(0, 100 - cx.ourMetrics.avgDeliveryDays * 10 - cx.ourMetrics.returnRate);

        const overallScore = Math.round((priceCompetitiveness * 0.3 + cxScore * 0.4 + operationalScore * 0.3));

        // Generate CEO summary
        const ceoSummary = {
            overallScore,
            grade: overallScore >= 80 ? 'A' : overallScore >= 65 ? 'B' : overallScore >= 50 ? 'C' : 'D',
            keyGaps: [],
            topPriorities: [],
            potentialROI: 0
        };

        // Identify key gaps
        if (pricing.summary.overpricedPercent > 25) {
            ceoSummary.keyGaps.push({
                area: 'Pricing',
                gap: `${pricing.summary.overpricedPercent}% products overpriced`,
                impact: 'Revenue leakage'
            });
            ceoSummary.potentialROI += 200000;
        }

        if (cx.cxGap < 0) {
            ceoSummary.keyGaps.push({
                area: 'Customer Experience',
                gap: `CX score ${Math.abs(cx.cxGap)} points below market`,
                impact: 'Lower conversion & repeat purchase'
            });
            ceoSummary.potentialROI += 300000;
        }

        // Top priorities from all analyses
        ceoSummary.topPriorities = [
            ...cx.priorityActions.slice(0, 2),
            { priority: 3, area: 'Pricing', action: 'Optimize overpriced SKUs', expectedROI: '+₹2L/month' }
        ];

        return {
            overallScore,
            grade: ceoSummary.grade,
            scores: {
                priceCompetitiveness: Math.round(priceCompetitiveness),
                customerExperience: cxScore,
                operational: Math.round(operationalScore)
            },
            ceoSummary,
            pricingBenchmark: pricing,
            cxBenchmark: cx,
            discountBenchmark: discount,
            assortmentBenchmark: assortment,
            competitors: COMPETITORS
        };
    }

    // ============== AI RECOMMENDATION ENGINE ==============
    function generateAIRecommendations() {
        const scorecard = getCompetitiveScorecard();
        const recommendations = [];
        let recId = 1;

        // Pricing recommendations
        scorecard.pricingBenchmark.products
            .filter(p => p.pricePosition === 'Overpriced' && p.rating < 4.0)
            .slice(0, 10)
            .forEach(p => {
                recommendations.push({
                    id: recId++,
                    sku: p.sku,
                    product: p.name,
                    category: p.category,
                    issue: 'Overpriced + Low Rating',
                    issueDetails: `Price ${p.priceGap}% above market, Rating ${p.rating}/5`,
                    recommendation: `Reduce price by ${p.recommendation.amount}%`,
                    expectedImpact: p.recommendation.expectedImpact,
                    priority: 'Critical',
                    type: 'PRICING'
                });
            });

        // CX recommendations
        scorecard.cxBenchmark.insights.forEach(insight => {
            if (insight.type === 'CRITICAL' || insight.type === 'ALERT') {
                recommendations.push({
                    id: recId++,
                    sku: '-',
                    product: insight.area,
                    category: '-',
                    issue: insight.type,
                    issueDetails: insight.message,
                    recommendation: insight.area === 'Returns' ? 'Size chart optimization + quality audit' : 'Improve product quality/imagery',
                    expectedImpact: insight.impact,
                    priority: insight.type === 'CRITICAL' ? 'Critical' : 'High',
                    type: 'CX'
                });
            }
        });

        // Discount recommendations
        if (scorecard.discountBenchmark.comparison.efficiency === 'Over-discounting') {
            recommendations.push({
                id: recId++,
                sku: '-',
                product: 'Discount Strategy',
                category: 'All',
                issue: 'Over-discounting',
                issueDetails: scorecard.discountBenchmark.comparison.vsMarketAvg + '% above market average',
                recommendation: 'Reduce discount depth by 5-8%',
                expectedImpact: '+₹1.5L monthly margin',
                priority: 'High',
                type: 'DISCOUNT'
            });
        }

        return {
            recommendations,
            summary: {
                total: recommendations.length,
                critical: recommendations.filter(r => r.priority === 'Critical').length,
                high: recommendations.filter(r => r.priority === 'High').length,
                byType: {
                    PRICING: recommendations.filter(r => r.type === 'PRICING').length,
                    CX: recommendations.filter(r => r.type === 'CX').length,
                    DISCOUNT: recommendations.filter(r => r.type === 'DISCOUNT').length
                }
            }
        };
    }

    // ============== PRICE POSITION INDEX (PPI) ==============
    function calculatePricePositionIndex() {
        const products = window.uniqloData?.getProducts() || [];
        const competitors = window.uniqloData?.getCompetitors() || [];

        // Calculate category-level PPI
        const categoryPPI = {};
        const categories = [...new Set(products.map(p => p.category))];

        categories.forEach(cat => {
            const catProducts = products.filter(p => p.category === cat);
            const catCompetitors = competitors.filter(c => {
                const prod = products.find(p => p.productId === c.productId);
                return prod?.category === cat;
            });

            const ourAvgPrice = catProducts.reduce((sum, p) => sum + p.sellingPrice, 0) / catProducts.length;
            const compAvgPrice = catCompetitors.length > 0
                ? catCompetitors.reduce((sum, c) => sum + c.competitorPrice, 0) / catCompetitors.length
                : ourAvgPrice;

            const ppi = (ourAvgPrice / compAvgPrice) * 100;
            categoryPPI[cat] = {
                ppi: Math.round(ppi),
                ourAvgPrice: Math.round(ourAvgPrice),
                marketAvgPrice: Math.round(compAvgPrice),
                position: ppi < 95 ? 'Value Leader' : ppi > 105 ? 'Premium' : 'Competitive',
                opportunity: ppi > 110 ? 'High Risk - Consider price reduction' :
                    ppi < 90 ? 'Margin Opportunity - Room to increase' : 'Well Positioned'
            };
        });

        // Overall PPI
        const allPPIs = Object.values(categoryPPI).map(c => c.ppi);
        const overallPPI = Math.round(allPPIs.reduce((a, b) => a + b, 0) / allPPIs.length);

        return {
            overallPPI,
            position: overallPPI < 95 ? 'Value Leader' : overallPPI > 105 ? 'Premium Positioned' : 'Market Competitive',
            byCategory: categoryPPI,
            industryBenchmark: 100,
            gap: overallPPI - 100
        };
    }

    // ============== WIN RATE ANALYSIS ==============
    function calculateWinRate() {
        const products = window.uniqloData?.getProducts() || [];
        const competitors = window.uniqloData?.getCompetitors() || [];
        const transactions = window.uniqloData?.getTransactions() || [];

        const winRateAnalysis = products.slice(0, 50).map(product => {
            const productComps = competitors.filter(c => c.productId === product.productId);
            const productTxns = transactions.filter(t => t.productId === product.productId);

            if (productComps.length === 0) {
                return { ...product, winRate: 50, status: 'No Competition Data' };
            }

            const avgCompPrice = productComps.reduce((sum, c) => sum + c.competitorPrice, 0) / productComps.length;
            const priceDiff = ((product.sellingPrice - avgCompPrice) / avgCompPrice) * 100;

            // Simulate win rate based on price position and rating
            let baseWinRate = 50;
            if (priceDiff < -10) baseWinRate = 75; // Much cheaper = high win rate
            else if (priceDiff < -5) baseWinRate = 65;
            else if (priceDiff < 5) baseWinRate = 55;
            else if (priceDiff < 10) baseWinRate = 40;
            else baseWinRate = 30; // Much more expensive = low win rate

            // Adjust for rating
            const ratingBonus = (product.rating - 4) * 10;
            const winRate = Math.min(95, Math.max(15, baseWinRate + ratingBonus));

            return {
                sku: product.sku,
                name: product.name,
                category: product.category,
                ourPrice: product.sellingPrice,
                competitorPrice: Math.round(avgCompPrice),
                priceDiff: Math.round(priceDiff),
                rating: product.rating,
                winRate: Math.round(winRate),
                status: winRate > 60 ? 'Winning' : winRate > 40 ? 'Competitive' : 'At Risk',
                lostSales: winRate < 50 ? Math.round((50 - winRate) * productTxns.length * 0.1) : 0
            };
        });

        const avgWinRate = Math.round(winRateAnalysis.reduce((sum, p) => sum + p.winRate, 0) / winRateAnalysis.length);
        const atRiskProducts = winRateAnalysis.filter(p => p.status === 'At Risk');
        const totalLostSales = winRateAnalysis.reduce((sum, p) => sum + p.lostSales, 0);

        return {
            avgWinRate,
            status: avgWinRate > 55 ? 'Strong Position' : avgWinRate > 45 ? 'Neutral' : 'Weak Position',
            products: winRateAnalysis,
            atRiskCount: atRiskProducts.length,
            estimatedLostSales: totalLostSales,
            monthlyRevenueAtRisk: totalLostSales * 1500 // Avg order value estimate
        };
    }

    // ============== MARKDOWN OPTIMIZATION ==============
    function getMarkdownRecommendations() {
        const products = window.uniqloData?.getProducts() || [];
        const inventory = window.uniqloData?.getInventory() || [];

        const markdownRecs = products.slice(0, 30).map(product => {
            const productInv = inventory.filter(i => i.productId === product.productId);
            const totalStock = productInv.reduce((sum, i) => sum + i.stockLevel, 0);
            const avgDaysOfStock = productInv.length > 0
                ? productInv.reduce((sum, i) => sum + i.daysOfStock, 0) / productInv.length
                : 30;

            // Markdown logic based on velocity and stock
            let markdownDepth = 0;
            let urgency = 'Low';
            let optimalDate = 'Not Required';

            if (avgDaysOfStock > 90 && product.velocity === 'low') {
                markdownDepth = 30;
                urgency = 'Critical';
                optimalDate = 'Immediate';
            } else if (avgDaysOfStock > 60) {
                markdownDepth = 20;
                urgency = 'High';
                optimalDate = 'Within 7 days';
            } else if (avgDaysOfStock > 45 && product.velocity !== 'high') {
                markdownDepth = 15;
                urgency = 'Medium';
                optimalDate = 'Within 14 days';
            } else if (avgDaysOfStock > 30) {
                markdownDepth = 10;
                urgency = 'Low';
                optimalDate = 'Within 30 days';
            }

            const projectedLift = markdownDepth > 0 ? Math.round(markdownDepth * 2.5) : 0; // Volume lift estimate

            return {
                sku: product.sku,
                name: product.name,
                category: product.category,
                currentPrice: product.sellingPrice,
                currentStock: totalStock,
                daysOfStock: Math.round(avgDaysOfStock),
                velocity: product.velocity,
                markdownDepth,
                urgency,
                optimalDate,
                projectedVolumeLift: projectedLift + '%',
                marginImpact: markdownDepth > 0 ? `-${markdownDepth}%` : 'N/A'
            };
        }).filter(p => p.markdownDepth > 0);

        return {
            totalRecommendations: markdownRecs.length,
            criticalCount: markdownRecs.filter(r => r.urgency === 'Critical').length,
            highCount: markdownRecs.filter(r => r.urgency === 'High').length,
            recommendations: markdownRecs.sort((a, b) => {
                const urgencyOrder = { 'Critical': 0, 'High': 1, 'Medium': 2, 'Low': 3 };
                return urgencyOrder[a.urgency] - urgencyOrder[b.urgency];
            }),
            estimatedClearanceValue: markdownRecs.reduce((sum, r) => sum + r.currentStock * r.currentPrice * 0.7, 0)
        };
    }

    // ============== INDUSTRY KPI BENCHMARKS ==============
    function getIndustryKPIBenchmarks() {
        const kpis = window.uniqloData?.getKPIs() || {};
        const transactions = window.uniqloData?.getTransactions() || [];
        const products = window.uniqloData?.getProducts() || [];

        // Industry benchmarks for fashion e-commerce
        const industryBenchmarks = {
            avgDiscount: { industry: 22, unit: '%' },
            grossMargin: { industry: 45, unit: '%' },
            returnRate: { industry: 18, unit: '%' },
            avgOrderValue: { industry: 1800, unit: '₹' },
            conversionRate: { industry: 2.5, unit: '%' },
            avgRating: { industry: 4.2, unit: '' },
            repeatPurchaseRate: { industry: 25, unit: '%' },
            cartAbandonmentRate: { industry: 70, unit: '%' }
        };

        // Calculate UNIQLO metrics
        const avgDiscount = products.reduce((sum, p) => sum + p.discount, 0) / products.length;
        const grossMargin = kpis.grossMargin || 38;
        const returnRate = kpis.returnRate || 15;
        const avgOrderValue = kpis.avgOrderValue || 2200;
        const avgRating = kpis.avgRating || 4.1;

        const uniqloMetrics = {
            avgDiscount: Math.round(avgDiscount),
            grossMargin: Math.round(grossMargin),
            returnRate: Math.round(returnRate),
            avgOrderValue: Math.round(avgOrderValue),
            conversionRate: 3.2, // Simulated
            avgRating: avgRating,
            repeatPurchaseRate: 32, // Simulated
            cartAbandonmentRate: 65 // Simulated
        };

        // Calculate gaps
        const comparison = Object.keys(industryBenchmarks).map(key => {
            const industry = industryBenchmarks[key].industry;
            const ours = uniqloMetrics[key];
            const gap = ours - industry;
            const isPositive = ['avgDiscount', 'returnRate', 'cartAbandonmentRate'].includes(key)
                ? gap < 0 : gap > 0;

            return {
                metric: key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase()),
                uniqlo: ours,
                industry,
                gap: gap > 0 ? `+${gap.toFixed(1)}` : gap.toFixed(1),
                unit: industryBenchmarks[key].unit,
                status: isPositive ? 'outperforming' : Math.abs(gap) < 3 ? 'at_par' : 'underperforming',
                insight: generateKPIInsight(key, gap, isPositive)
            };
        });

        return {
            comparison,
            overallHealthScore: Math.round(comparison.filter(c => c.status === 'outperforming').length / comparison.length * 100),
            topStrengths: comparison.filter(c => c.status === 'outperforming').slice(0, 3),
            topWeaknesses: comparison.filter(c => c.status === 'underperforming').slice(0, 3)
        };
    }

    function generateKPIInsight(metric, gap, isPositive) {
        const insights = {
            avgDiscount: isPositive
                ? 'Lower discounting improves margin health'
                : 'Higher discounting may erode profitability',
            grossMargin: isPositive
                ? 'Strong margin indicates pricing power'
                : 'Consider cost optimization or price increases',
            returnRate: isPositive
                ? 'Lower returns indicate good product-market fit'
                : 'High returns suggest quality or sizing issues',
            avgOrderValue: isPositive
                ? 'Strong AOV drives revenue efficiency'
                : 'Bundle offers could increase AOV',
            conversionRate: isPositive
                ? 'Excellent conversion indicates UX strength'
                : 'UX/pricing optimization needed',
            avgRating: isPositive
                ? 'High ratings drive organic growth'
                : 'Product quality improvement needed',
            repeatPurchaseRate: isPositive
                ? 'Strong loyalty indicates customer satisfaction'
                : 'Retention programs recommended',
            cartAbandonmentRate: isPositive
                ? 'Low abandonment indicates smooth checkout'
                : 'Checkout optimization needed'
        };
        return insights[metric] || '';
    }

    // ============== PROMOTIONAL LIFT CALCULATOR ==============
    function calculatePromotionalLift(discountPercent = 20) {
        const products = window.uniqloData?.getProducts() || [];

        // Elasticity-based lift calculation
        const avgElasticity = products.reduce((sum, p) => sum + (p.elasticity || 1.2), 0) / products.length;
        const volumeLift = discountPercent * avgElasticity;
        const revenueImpact = (100 + volumeLift) * (100 - discountPercent) / 100 - 100;
        const marginImpact = -discountPercent + (volumeLift * 0.3); // Partial margin recovery from volume

        return {
            discountPercent,
            elasticity: avgElasticity.toFixed(2),
            projectedVolumeLift: `+${volumeLift.toFixed(1)}%`,
            projectedRevenueImpact: `${revenueImpact > 0 ? '+' : ''}${revenueImpact.toFixed(1)}%`,
            projectedMarginImpact: `${marginImpact.toFixed(1)}%`,
            recommendation: revenueImpact > 0 ? 'Profitable Promotion' : 'Margin Erosion Risk',
            breakEvenVolumeLift: `${(discountPercent / (1 - discountPercent / 100) * 100 / avgElasticity).toFixed(1)}%`
        };
    }

    // ============== PUBLIC API ==============
    return {
        analyzePricingBenchmark,
        analyzeDiscountBenchmark,
        analyzeCXBenchmark,
        analyzeAssortmentBenchmark,
        getCompetitiveScorecard,
        generateAIRecommendations,
        calculatePricePositionIndex,
        calculateWinRate,
        getMarkdownRecommendations,
        getIndustryKPIBenchmarks,
        calculatePromotionalLift,
        COMPETITORS
    };
})();

window.benchmarkingModule = BenchmarkingModule;
