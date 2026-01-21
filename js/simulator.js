/* =====================================================
   UNIQLO ROI Simulator - What-If Analysis & Business Impact
   Decision support with scenario modeling
   ===================================================== */

const SimulatorModule = (function () {

    // ============== PRICE CHANGE SIMULATOR ==============
    function simulatePriceChange(productId, priceChangePercent) {
        const product = window.uniqloData.getProducts().find(p => p.productId === productId);
        const transactions = window.uniqloData.getTransactions().filter(t => t.productId === productId);

        if (!product) return null;

        const currentPrice = product.sellingPrice;
        const newPrice = Math.round(currentPrice * (1 + priceChangePercent / 100));
        const elasticity = product.elasticity || 1.2;

        // Calculate demand change based on elasticity
        const demandChangePercent = -priceChangePercent * elasticity;

        // Current metrics
        const currentQuantity = transactions.reduce((sum, t) => sum + t.quantity, 0);
        const currentRevenue = transactions.reduce((sum, t) => sum + t.totalAmount, 0);
        const currentProfit = transactions.reduce((sum, t) => sum + t.profit, 0);
        const currentMargin = currentRevenue > 0 ? (currentProfit / currentRevenue * 100) : 0;

        // Projected metrics
        const projectedQuantity = Math.round(currentQuantity * (1 + demandChangePercent / 100));
        const projectedRevenue = projectedQuantity * newPrice;
        const projectedProfit = projectedQuantity * (newPrice - product.costPrice);
        const projectedMargin = projectedRevenue > 0 ? (projectedProfit / projectedRevenue * 100) : 0;

        return {
            productId,
            productName: product.name,
            category: product.category,
            scenario: {
                priceChange: priceChangePercent,
                currentPrice,
                newPrice,
                elasticity
            },
            current: {
                quantity: currentQuantity,
                revenue: currentRevenue,
                profit: currentProfit,
                margin: Math.round(currentMargin * 10) / 10
            },
            projected: {
                quantity: projectedQuantity,
                revenue: projectedRevenue,
                profit: projectedProfit,
                margin: Math.round(projectedMargin * 10) / 10
            },
            impact: {
                revenueChange: projectedRevenue - currentRevenue,
                revenueChangePercent: currentRevenue > 0 ? Math.round((projectedRevenue - currentRevenue) / currentRevenue * 100 * 10) / 10 : 0,
                profitChange: projectedProfit - currentProfit,
                profitChangePercent: currentProfit > 0 ? Math.round((projectedProfit - currentProfit) / currentProfit * 100 * 10) / 10 : 0,
                quantityChange: projectedQuantity - currentQuantity,
                quantityChangePercent: Math.round(demandChangePercent * 10) / 10
            },
            recommendation: getSimulationRecommendation(priceChangePercent, projectedProfit - currentProfit, projectedRevenue - currentRevenue)
        };
    }

    function simulateCategoryPriceChange(category, priceChangePercent) {
        const products = window.uniqloData.getProducts().filter(p => p.category === category);
        const results = products.map(p => simulatePriceChange(p.productId, priceChangePercent));

        const totalCurrentRevenue = results.reduce((sum, r) => sum + r.current.revenue, 0);
        const totalProjectedRevenue = results.reduce((sum, r) => sum + r.projected.revenue, 0);
        const totalCurrentProfit = results.reduce((sum, r) => sum + r.current.profit, 0);
        const totalProjectedProfit = results.reduce((sum, r) => sum + r.projected.profit, 0);

        return {
            category,
            priceChangePercent,
            productsAffected: products.length,
            aggregateImpact: {
                currentRevenue: totalCurrentRevenue,
                projectedRevenue: totalProjectedRevenue,
                revenueChange: totalProjectedRevenue - totalCurrentRevenue,
                revenueChangePercent: totalCurrentRevenue > 0 ? Math.round((totalProjectedRevenue - totalCurrentRevenue) / totalCurrentRevenue * 100 * 10) / 10 : 0,
                currentProfit: totalCurrentProfit,
                projectedProfit: totalProjectedProfit,
                profitChange: totalProjectedProfit - totalCurrentProfit,
                profitChangePercent: totalCurrentProfit > 0 ? Math.round((totalProjectedProfit - totalCurrentProfit) / totalCurrentProfit * 100 * 10) / 10 : 0
            },
            productDetails: results
        };
    }

    // ============== MARKDOWN SIMULATOR ==============
    function simulateMarkdown(productId, markdownPercent, durationDays = 14) {
        const product = window.uniqloData.getProducts().find(p => p.productId === productId);
        const inventory = window.uniqloData.getInventory().filter(i => i.productId === productId);
        const transactions = window.uniqloData.getTransactions().filter(t => t.productId === productId);

        if (!product) return null;

        const currentStock = inventory.reduce((sum, i) => sum + i.stockLevel, 0);
        const holdingCostPerUnit = inventory[0]?.holdingCostPerUnit || Math.round(product.costPrice * 0.02);
        const avgDailySales = transactions.length / 90; // Assuming 90 days of data

        // Markdown impact
        const markdownPrice = Math.round(product.sellingPrice * (1 - markdownPercent / 100));
        const demandLift = 1 + (markdownPercent * 0.04); // Each 1% markdown increases demand by ~4%
        const projectedDailySales = avgDailySales * demandLift;
        const projectedSalesDuringMarkdown = Math.round(projectedDailySales * durationDays);
        const unitsSold = Math.min(projectedSalesDuringMarkdown, currentStock);

        // Financial calculations
        const markdownRevenue = unitsSold * markdownPrice;
        const normalRevenue = Math.round(avgDailySales * durationDays) * product.sellingPrice;
        const revenueDiff = markdownRevenue - normalRevenue;

        const markdownProfit = unitsSold * (markdownPrice - product.costPrice);
        const normalProfit = Math.round(avgDailySales * durationDays) * (product.sellingPrice - product.costPrice);

        // Holding cost savings
        const remainingStock = Math.max(0, currentStock - unitsSold);
        const holdingCostSaved = unitsSold * holdingCostPerUnit * 2; // Assume 2 months of holding saved

        return {
            productId,
            productName: product.name,
            scenario: {
                markdownPercent,
                originalPrice: product.sellingPrice,
                markdownPrice,
                durationDays
            },
            inventory: {
                currentStock,
                projectedSales: unitsSold,
                remainingStock,
                clearanceRate: Math.round(unitsSold / currentStock * 100)
            },
            financial: {
                normalRevenue,
                markdownRevenue,
                revenueDifference: revenueDiff,
                normalProfit,
                markdownProfit,
                profitDifference: markdownProfit - normalProfit,
                holdingCostSaved,
                netBenefit: (markdownProfit - normalProfit) + holdingCostSaved
            },
            recommendation: markdownRevenue > normalRevenue || (markdownProfit - normalProfit + holdingCostSaved) > 0
                ? 'Markdown recommended - positive ROI expected'
                : 'Markdown not recommended - negative impact expected'
        };
    }

    // ============== RETENTION CAMPAIGN SIMULATOR ==============
    function simulateRetentionCampaign(offerType, targetSegment = 'At-Risk') {
        const customers = window.uniqloData.getCustomers().filter(c => c.segment === targetSegment);
        const cltvData = customers.map(c => window.cltvModule?.calculateCLTV(c.customerId)).filter(c => c);

        // Campaign parameters based on offer type
        const campaignParams = {
            'discount_10': { cost: 500, successRate: 0.15, reactivationValue: 0.6 },
            'discount_20': { cost: 800, successRate: 0.25, reactivationValue: 0.7 },
            'free_shipping': { cost: 200, successRate: 0.12, reactivationValue: 0.5 },
            'loyalty_bonus': { cost: 300, successRate: 0.18, reactivationValue: 0.55 },
            'personal_outreach': { cost: 150, successRate: 0.30, reactivationValue: 0.8 }
        };

        const params = campaignParams[offerType] || campaignParams['discount_10'];
        const targetCustomers = customers.length;
        const expectedConversions = Math.round(targetCustomers * params.successRate);
        const avgCLTV = cltvData.length > 0 ? cltvData.reduce((sum, c) => sum + c.projectedCLTV, 0) / cltvData.length : 5000;
        const retainedValue = expectedConversions * avgCLTV * params.reactivationValue;
        const campaignCost = targetCustomers * params.cost;
        const roi = campaignCost > 0 ? ((retainedValue - campaignCost) / campaignCost * 100) : 0;

        return {
            campaign: {
                offerType,
                targetSegment,
                parameters: params
            },
            reach: {
                targetCustomers,
                expectedConversions,
                conversionRate: Math.round(params.successRate * 100)
            },
            financials: {
                campaignCost,
                costPerCustomer: params.cost,
                avgCLTV: Math.round(avgCLTV),
                retainedValue: Math.round(retainedValue),
                netBenefit: Math.round(retainedValue - campaignCost),
                roi: Math.round(roi)
            },
            recommendation: roi > 100 ? 'Highly Recommended' : roi > 50 ? 'Recommended' : roi > 0 ? 'Marginal - Consider Alternatives' : 'Not Recommended'
        };
    }

    // ============== INVENTORY OPTIMIZATION SIMULATOR ==============
    function simulateInventoryRebalancing(fromWarehouse, toWarehouse, productId, quantity) {
        const inventory = window.uniqloData.getInventory();
        const product = window.uniqloData.getProducts().find(p => p.productId === productId);

        const fromStock = inventory.find(i => i.productId === productId && i.warehouseId === fromWarehouse);
        const toStock = inventory.find(i => i.productId === productId && i.warehouseId === toWarehouse);

        if (!fromStock || !toStock || !product) return null;

        // Transfer costs
        const transferCostPerUnit = 50; // ₹50 per unit transfer
        const transferTime = 3; // days
        const totalTransferCost = quantity * transferCostPerUnit;

        // Demand difference
        const avgDailySalesFrom = fromStock.stockLevel / Math.max(fromStock.daysOfStock || 30, 1);
        const avgDailySalesTo = toStock.stockLevel / Math.max(toStock.daysOfStock || 30, 1);

        // Benefit calculation
        const stockoutPrevented = Math.min(quantity, Math.max(0, toStock.reorderPoint - toStock.availableStock));
        const stockoutValueSaved = stockoutPrevented * product.sellingPrice * 0.5; // 50% of sales assumed lost to stockouts
        const holdingCostSaved = (quantity - stockoutPrevented) * (product.costPrice * 0.02) * 30; // 1 month holding

        const netBenefit = stockoutValueSaved + holdingCostSaved - totalTransferCost;

        return {
            transfer: {
                productId,
                productName: product.name,
                fromWarehouse,
                toWarehouse,
                quantity,
                transferTime: `${transferTime} days`
            },
            inventory: {
                fromCurrentStock: fromStock.stockLevel,
                fromAfterTransfer: fromStock.stockLevel - quantity,
                toCurrentStock: toStock.stockLevel,
                toAfterTransfer: toStock.stockLevel + quantity
            },
            financials: {
                transferCost: totalTransferCost,
                stockoutValueSaved: Math.round(stockoutValueSaved),
                holdingCostSaved: Math.round(holdingCostSaved),
                netBenefit: Math.round(netBenefit),
                paybackDays: netBenefit > 0 ? Math.round(totalTransferCost / (netBenefit / 30)) : 'N/A'
            },
            recommendation: netBenefit > 0 ? 'Transfer Recommended' : 'Transfer Not Beneficial'
        };
    }

    // ============== COMPREHENSIVE SCENARIO BUILDER ==============
    function buildComprehensiveScenario(scenario) {
        const results = {
            timestamp: new Date().toISOString(),
            scenarioName: scenario.name || 'Custom Scenario',
            components: [],
            totalImpact: {
                revenueChange: 0,
                profitChange: 0,
                costChange: 0
            }
        };

        // Price changes
        if (scenario.priceChanges) {
            scenario.priceChanges.forEach(pc => {
                const result = simulatePriceChange(pc.productId, pc.changePercent);
                if (result) {
                    results.components.push({ type: 'Price Change', result });
                    results.totalImpact.revenueChange += result.impact.revenueChange;
                    results.totalImpact.profitChange += result.impact.profitChange;
                }
            });
        }

        // Markdowns
        if (scenario.markdowns) {
            scenario.markdowns.forEach(md => {
                const result = simulateMarkdown(md.productId, md.markdownPercent, md.days);
                if (result) {
                    results.components.push({ type: 'Markdown', result });
                    results.totalImpact.revenueChange += result.financial.revenueDifference;
                    results.totalImpact.profitChange += result.financial.netBenefit;
                }
            });
        }

        // Retention campaigns
        if (scenario.retentionCampaigns) {
            scenario.retentionCampaigns.forEach(rc => {
                const result = simulateRetentionCampaign(rc.offerType, rc.segment);
                results.components.push({ type: 'Retention Campaign', result });
                results.totalImpact.profitChange += result.financials.netBenefit;
                results.totalImpact.costChange += result.financials.campaignCost;
            });
        }

        results.summary = {
            netImpact: results.totalImpact.profitChange - results.totalImpact.costChange,
            recommendation: results.totalImpact.profitChange > results.totalImpact.costChange
                ? 'Scenario shows positive ROI - Recommended'
                : 'Scenario shows negative ROI - Review components'
        };

        return results;
    }

    // ============== HELPER FUNCTIONS ==============
    function getSimulationRecommendation(priceChange, profitImpact, revenueImpact) {
        if (profitImpact > 0 && revenueImpact > 0) {
            return { status: 'Recommended', reason: 'Both profit and revenue increase' };
        } else if (profitImpact > 0 && revenueImpact <= 0) {
            return { status: 'Consider', reason: 'Profit increases but revenue may decrease' };
        } else if (profitImpact <= 0 && revenueImpact > 0) {
            return { status: 'Volume Play', reason: 'Revenue increases but profit may decrease' };
        } else {
            return { status: 'Not Recommended', reason: 'Both profit and revenue expected to decrease' };
        }
    }

    // ============== QUICK ANALYSIS PRESETS ==============
    function runQuickAnalysis(type) {
        const products = window.uniqloData.getProducts();

        switch (type) {
            case 'price_increase_5':
                return products.slice(0, 20).map(p => simulatePriceChange(p.productId, 5));

            case 'price_decrease_10':
                return products.filter(p => p.velocity === 'low').slice(0, 10)
                    .map(p => simulatePriceChange(p.productId, -10));

            case 'clearance_sale':
                const lowVelocity = products.filter(p => p.velocity === 'low');
                return lowVelocity.slice(0, 10).map(p => simulateMarkdown(p.productId, 30, 7));

            case 'retention_blitz':
                return ['discount_10', 'discount_20', 'loyalty_bonus', 'personal_outreach']
                    .map(offer => simulateRetentionCampaign(offer, 'At-Risk'));

            default:
                return null;
        }
    }

    // ============== PUBLIC API ==============
    return {
        simulatePriceChange,
        simulateCategoryPriceChange,
        simulateMarkdown,
        simulateRetentionCampaign,
        simulateInventoryRebalancing,
        buildComprehensiveScenario,
        runQuickAnalysis
    };
})();

window.simulatorModule = SimulatorModule;
