/* =====================================================
   UNIQLO CLTV Module - Customer Lifetime Value & Churn
   Predictive analytics for customer retention
   ===================================================== */

const CLTVModule = (function () {

    // ============== CLTV CALCULATION ==============
    function calculateCLTV(customerId) {
        const customer = window.uniqloData.getCustomers().find(c => c.customerId === customerId);
        const transactions = window.uniqloData.getTransactions().filter(t => t.customerId === customerId);

        if (!customer || transactions.length === 0) return null;

        // RFM Scores
        const daysSinceLastPurchase = Math.floor((Date.now() - new Date(customer.lastPurchaseDate)) / (1000 * 60 * 60 * 24));
        const recencyScore = daysSinceLastPurchase < 30 ? 5 : daysSinceLastPurchase < 60 ? 4 : daysSinceLastPurchase < 90 ? 3 : daysSinceLastPurchase < 180 ? 2 : 1;
        const frequencyScore = customer.totalOrders > 15 ? 5 : customer.totalOrders > 10 ? 4 : customer.totalOrders > 5 ? 3 : customer.totalOrders > 2 ? 2 : 1;
        const monetaryScore = customer.totalSpent > 30000 ? 5 : customer.totalSpent > 15000 ? 4 : customer.totalSpent > 7000 ? 3 : customer.totalSpent > 2000 ? 2 : 1;

        // Calculate historical metrics
        const avgOrderValue = customer.totalSpent / customer.totalOrders;
        const purchaseFrequency = customer.totalOrders / 12; // Average orders per month (assuming 12 months of data)

        // Projected CLTV (3-year horizon)
        const churnProb = customer.churnRisk;
        const retentionRate = 1 - churnProb;
        const projectedMonths = 36;
        const discountRate = 0.10 / 12; // 10% annual, monthly

        let projectedCLTV = 0;
        for (let m = 1; m <= projectedMonths; m++) {
            const survivalProb = Math.pow(retentionRate, m);
            const monthlyValue = avgOrderValue * purchaseFrequency;
            projectedCLTV += (monthlyValue * survivalProb) / Math.pow(1 + discountRate, m);
        }

        return {
            customerId,
            customerName: customer.fullName,
            segment: customer.segment,
            rfm: {
                recency: recencyScore,
                frequency: frequencyScore,
                monetary: monetaryScore,
                totalScore: recencyScore + frequencyScore + monetaryScore
            },
            metrics: {
                historicalValue: customer.totalSpent,
                avgOrderValue: Math.round(avgOrderValue),
                totalOrders: customer.totalOrders,
                purchaseFrequency: Math.round(purchaseFrequency * 100) / 100,
                daysSinceLastPurchase
            },
            projectedCLTV: Math.round(projectedCLTV),
            churnRisk: customer.churnRisk,
            tier: projectedCLTV > 50000 ? 'Platinum' : projectedCLTV > 25000 ? 'Gold' : projectedCLTV > 10000 ? 'Silver' : 'Bronze',
            recommendations: generateCustomerRecommendations(customer, recencyScore, frequencyScore)
        };
    }

    function calculateAllCLTV() {
        const customers = window.uniqloData.getCustomers();
        return customers.map(c => calculateCLTV(c.customerId)).filter(c => c !== null);
    }

    function getCLTVDistribution() {
        const allCLTV = calculateAllCLTV();

        const tiers = {
            Platinum: allCLTV.filter(c => c.tier === 'Platinum'),
            Gold: allCLTV.filter(c => c.tier === 'Gold'),
            Silver: allCLTV.filter(c => c.tier === 'Silver'),
            Bronze: allCLTV.filter(c => c.tier === 'Bronze')
        };

        return {
            distribution: {
                Platinum: { count: tiers.Platinum.length, totalValue: tiers.Platinum.reduce((sum, c) => sum + c.projectedCLTV, 0) },
                Gold: { count: tiers.Gold.length, totalValue: tiers.Gold.reduce((sum, c) => sum + c.projectedCLTV, 0) },
                Silver: { count: tiers.Silver.length, totalValue: tiers.Silver.reduce((sum, c) => sum + c.projectedCLTV, 0) },
                Bronze: { count: tiers.Bronze.length, totalValue: tiers.Bronze.reduce((sum, c) => sum + c.projectedCLTV, 0) }
            },
            totalCustomers: allCLTV.length,
            totalProjectedValue: allCLTV.reduce((sum, c) => sum + c.projectedCLTV, 0),
            avgCLTV: Math.round(allCLTV.reduce((sum, c) => sum + c.projectedCLTV, 0) / allCLTV.length),
            topCustomers: allCLTV.sort((a, b) => b.projectedCLTV - a.projectedCLTV).slice(0, 10)
        };
    }

    // ============== CHURN PREDICTION ==============
    function predictChurn(customerId) {
        const customer = window.uniqloData.getCustomers().find(c => c.customerId === customerId);
        const transactions = window.uniqloData.getTransactions().filter(t => t.customerId === customerId);
        const returns = window.uniqloData.getReturns().filter(r => r.customerId === customerId);

        if (!customer) return null;

        const daysSinceLastPurchase = Math.floor((Date.now() - new Date(customer.lastPurchaseDate)) / (1000 * 60 * 60 * 24));
        const returnRate = transactions.length > 0 ? returns.length / transactions.length : 0;

        // Feature contributions to churn
        const features = {
            recency: {
                value: daysSinceLastPurchase,
                contribution: daysSinceLastPurchase > 90 ? 0.25 : daysSinceLastPurchase > 60 ? 0.15 : daysSinceLastPurchase > 30 ? 0.08 : 0.02,
                interpretation: daysSinceLastPurchase > 90 ? 'High (inactive for >90 days)' : 'Normal'
            },
            frequency: {
                value: customer.totalOrders,
                contribution: customer.totalOrders < 2 ? 0.20 : customer.totalOrders < 5 ? 0.10 : 0.02,
                interpretation: customer.totalOrders < 2 ? 'Low order count' : 'Adequate engagement'
            },
            monetary: {
                value: customer.totalSpent,
                contribution: customer.totalSpent < 2000 ? 0.15 : customer.totalSpent < 5000 ? 0.08 : 0.03,
                interpretation: customer.totalSpent < 2000 ? 'Low spend' : 'Healthy spend level'
            },
            returnRate: {
                value: Math.round(returnRate * 100),
                contribution: returnRate > 0.3 ? 0.15 : returnRate > 0.15 ? 0.08 : 0.02,
                interpretation: returnRate > 0.3 ? 'High return rate indicates dissatisfaction' : 'Normal'
            },
            engagement: {
                value: customer.newsletterSubscriber ? 'Subscribed' : 'Not subscribed',
                contribution: customer.newsletterSubscriber ? -0.05 : 0.08,
                interpretation: customer.newsletterSubscriber ? 'Engaged with communications' : 'Limited engagement'
            }
        };

        // Calculate total churn probability
        const baseChurn = 0.15;
        const featureContribution = Object.values(features).reduce((sum, f) => sum + f.contribution, 0);
        const churnProbability = Math.min(0.95, Math.max(0.05, baseChurn + featureContribution));

        return {
            customerId,
            customerName: customer.fullName,
            segment: customer.segment,
            churnProbability: Math.round(churnProbability * 100),
            riskLevel: churnProbability > 0.6 ? 'High' : churnProbability > 0.35 ? 'Medium' : 'Low',
            features,
            topRiskFactors: Object.entries(features)
                .filter(([key, val]) => val.contribution > 0.1)
                .map(([key, val]) => ({ factor: key, contribution: val.contribution, interpretation: val.interpretation })),
            retentionActions: generateRetentionActions(churnProbability, features, customer)
        };
    }

    function getAtRiskCustomers(threshold = 0.5) {
        const customers = window.uniqloData.getCustomers();
        const atRisk = customers
            .filter(c => c.churnRisk >= threshold)
            .map(c => predictChurn(c.customerId))
            .filter(c => c !== null)
            .sort((a, b) => b.churnProbability - a.churnProbability);

        return {
            totalAtRisk: atRisk.length,
            highRisk: atRisk.filter(c => c.riskLevel === 'High').length,
            mediumRisk: atRisk.filter(c => c.riskLevel === 'Medium').length,
            customers: atRisk.slice(0, 50),
            potentialRevenueLoss: atRisk.reduce((sum, c) => {
                const cltv = calculateCLTV(c.customerId);
                return sum + (cltv ? cltv.projectedCLTV * c.churnProbability / 100 : 0);
            }, 0)
        };
    }

    function generateRetentionActions(churnProb, features, customer) {
        const actions = [];

        if (features.recency.contribution > 0.15) {
            actions.push({
                action: 'Win-back Campaign',
                type: 'Email',
                offer: '20% off next purchase',
                priority: 'High',
                expectedImpact: 'Reduce churn by 15-20%'
            });
        }

        if (features.frequency.contribution > 0.1) {
            actions.push({
                action: 'Loyalty Program Enrollment',
                type: 'In-App',
                offer: 'Double loyalty points for 30 days',
                priority: 'Medium',
                expectedImpact: 'Increase purchase frequency'
            });
        }

        if (features.returnRate.contribution > 0.1) {
            actions.push({
                action: 'Quality Assurance Follow-up',
                type: 'Personal Call',
                offer: 'Free exchange on next purchase',
                priority: 'High',
                expectedImpact: 'Address dissatisfaction, improve NPS'
            });
        }

        if (churnProb > 0.7) {
            actions.push({
                action: 'VIP Retention Offer',
                type: 'Personal Email',
                offer: '₹500 store credit + free shipping for 6 months',
                priority: 'Critical',
                expectedImpact: 'High-value save attempt'
            });
        }

        return actions.length > 0 ? actions : [{
            action: 'Maintain Engagement',
            type: 'Newsletter',
            offer: 'Personalized recommendations',
            priority: 'Low',
            expectedImpact: 'Keep top of mind'
        }];
    }

    function generateCustomerRecommendations(customer, recencyScore, frequencyScore) {
        const recommendations = [];

        if (recencyScore <= 2) {
            recommendations.push('Send re-engagement email with personalized offers');
        }
        if (frequencyScore <= 2) {
            recommendations.push('Enroll in loyalty program with bonus points');
        }
        if (customer.segment === 'VIP') {
            recommendations.push('Priority access to new arrivals and exclusive sales');
        }
        if (customer.segment === 'At-Risk') {
            recommendations.push('Immediate outreach with win-back offer');
        }

        return recommendations.length > 0 ? recommendations : ['Maintain current engagement strategy'];
    }

    // ============== CUSTOMER SEGMENTATION ==============
    function getAdvancedSegmentation() {
        const customers = window.uniqloData.getCustomers();
        const allCLTV = calculateAllCLTV();

        // Segment by RFM
        const rfmSegments = {
            'Champions': allCLTV.filter(c => c.rfm.totalScore >= 13),
            'Loyal': allCLTV.filter(c => c.rfm.totalScore >= 10 && c.rfm.totalScore < 13 && c.rfm.recency >= 4),
            'Potential Loyalist': allCLTV.filter(c => c.rfm.totalScore >= 7 && c.rfm.totalScore < 10 && c.rfm.recency >= 4),
            'At Risk': allCLTV.filter(c => c.rfm.recency <= 2 && c.rfm.frequency >= 3),
            'Hibernating': allCLTV.filter(c => c.rfm.recency <= 2 && c.rfm.frequency <= 2),
            'New': allCLTV.filter(c => c.metrics.totalOrders <= 2 && c.metrics.daysSinceLastPurchase < 60)
        };

        // Segment by demographics
        const demographicSegments = {
            byGender: customers.reduce((acc, c) => {
                acc[c.gender] = (acc[c.gender] || 0) + 1;
                return acc;
            }, {}),
            byAgeGroup: customers.reduce((acc, c) => {
                acc[c.ageGroup] = (acc[c.ageGroup] || 0) + 1;
                return acc;
            }, {}),
            byCityTier: customers.reduce((acc, c) => {
                acc[c.cityTier] = (acc[c.cityTier] || 0) + 1;
                return acc;
            }, {})
        };

        // Segment by behavior
        const behaviorSegments = {
            appUsers: customers.filter(c => c.appUser).length,
            webOnly: customers.filter(c => !c.appUser).length,
            newsletterSubscribers: customers.filter(c => c.newsletterSubscriber).length,
            codPreference: customers.filter(c => c.preferredPayment === 'COD').length,
            digitalPayment: customers.filter(c => ['UPI', 'Credit Card', 'Debit Card', 'Wallet'].includes(c.preferredPayment)).length
        };

        return {
            rfmSegments: Object.entries(rfmSegments).map(([name, customers]) => ({
                segment: name,
                count: customers.length,
                totalCLTV: customers.reduce((sum, c) => sum + c.projectedCLTV, 0),
                avgCLTV: customers.length > 0 ? Math.round(customers.reduce((sum, c) => sum + c.projectedCLTV, 0) / customers.length) : 0
            })),
            demographicSegments,
            behaviorSegments,
            insights: generateSegmentInsights(rfmSegments, customers)
        };
    }

    function generateSegmentInsights(rfmSegments, customers) {
        const insights = [];

        const atRiskCount = rfmSegments['At Risk']?.length || 0;
        const championCount = rfmSegments['Champions']?.length || 0;
        const totalCustomers = customers.length;

        if (atRiskCount > totalCustomers * 0.15) {
            insights.push({
                type: 'Warning',
                message: `${Math.round(atRiskCount / totalCustomers * 100)}% of customers are at risk of churning. Immediate retention campaigns recommended.`,
                impact: 'High'
            });
        }

        if (championCount < totalCustomers * 0.05) {
            insights.push({
                type: 'Opportunity',
                message: 'Champion customer base is small. Focus on upgrading Loyal customers with VIP benefits.',
                impact: 'Medium'
            });
        }

        const tier1Customers = customers.filter(c => c.cityTier === 'Tier 1').length;
        if (tier1Customers > totalCustomers * 0.6) {
            insights.push({
                type: 'Opportunity',
                message: 'Heavy concentration in Tier 1 cities. Consider expansion campaigns in Tier 2/3 markets.',
                impact: 'Medium'
            });
        }

        return insights;
    }

    // ============== COHORT ANALYSIS ==============
    function getCohortAnalysis() {
        const customers = window.uniqloData.getCustomers();
        const transactions = window.uniqloData.getTransactions();

        // Group customers by signup month
        const cohorts = {};
        customers.forEach(customer => {
            const signupMonth = customer.signupDate.substring(0, 7); // YYYY-MM
            if (!cohorts[signupMonth]) {
                cohorts[signupMonth] = {
                    month: signupMonth,
                    customers: [],
                    retention: {}
                };
            }
            cohorts[signupMonth].customers.push(customer);
        });

        // Calculate retention for each cohort
        Object.values(cohorts).forEach(cohort => {
            const cohortCustomerIds = new Set(cohort.customers.map(c => c.customerId));

            for (let monthOffset = 0; monthOffset <= 6; monthOffset++) {
                const targetDate = new Date(cohort.month + '-01');
                targetDate.setMonth(targetDate.getMonth() + monthOffset);
                const targetMonth = targetDate.toISOString().substring(0, 7);

                const activeInMonth = transactions.filter(t => {
                    const txnMonth = t.date.substring(0, 7);
                    return txnMonth === targetMonth && cohortCustomerIds.has(t.customerId);
                });

                const uniqueActiveCustomers = new Set(activeInMonth.map(t => t.customerId)).size;
                cohort.retention[`M${monthOffset}`] = {
                    active: uniqueActiveCustomers,
                    rate: cohort.customers.length > 0 ? Math.round(uniqueActiveCustomers / cohort.customers.length * 100) : 0
                };
            }
        });

        return Object.values(cohorts)
            .sort((a, b) => a.month.localeCompare(b.month))
            .slice(-6); // Last 6 cohorts
    }

    // ============== PUBLIC API ==============
    return {
        calculateCLTV,
        calculateAllCLTV,
        getCLTVDistribution,
        predictChurn,
        getAtRiskCustomers,
        getAdvancedSegmentation,
        getCohortAnalysis
    };
})();

window.cltvModule = CLTVModule;
