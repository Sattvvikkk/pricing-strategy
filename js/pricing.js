/* =====================================================
   Pricing Module - Dynamic Pricing Engine
   ===================================================== */

const PricingModule = (function () {
    let optimizationResults = [];
    let lastOptimized = null;

    // Run price optimization algorithm
    function runOptimization() {
        const products = window.dataModule.getProducts();
        const competitors = window.dataModule.getCompetitors();
        const strategy = document.getElementById('optStrategy')?.value || 'maximize_profit';
        const elasticity = (document.getElementById('elasticity')?.value || 50) / 100;
        const competitorWeight = (document.getElementById('competitorWeight')?.value || 30) / 100;
        const marginFloor = (document.getElementById('marginFloor')?.value || 15) / 100;

        if (!products.length) {
            showToast('No products to optimize. Please load data first.', 'warning');
            return;
        }

        showToast('Running AI price optimization...', 'info');

        optimizationResults = products.map(product => {
            // Get competitor prices for this product
            const competitorPrices = competitors
                .filter(c => c.productId === product.id)
                .map(c => c.price);

            const avgCompetitorPrice = competitorPrices.length
                ? competitorPrices.reduce((a, b) => a + b, 0) / competitorPrices.length
                : product.currentPrice;

            // Calculate optimal price based on strategy
            let optimalPrice;
            let confidence;

            switch (strategy) {
                case 'maximize_profit':
                    // Balance between higher margins and demand
                    const demandFactor = 1 - (elasticity * 0.15);
                    optimalPrice = product.currentPrice * demandFactor * (1 + (1 - product.salesVelocity / 10) * 0.1);
                    if (product.salesVelocity > 7) {
                        optimalPrice = product.currentPrice * 1.08; // High demand, increase price
                    } else if (product.salesVelocity < 3) {
                        optimalPrice = product.currentPrice * 0.95; // Low demand, decrease
                    }
                    confidence = 0.85 + Math.random() * 0.12;
                    break;

                case 'maximize_revenue':
                    // Slightly lower prices for volume
                    optimalPrice = product.currentPrice * 0.95;
                    if (product.inventory > 150) {
                        optimalPrice *= 0.92; // Clear excess inventory
                    }
                    confidence = 0.80 + Math.random() * 0.15;
                    break;

                case 'competitive':
                    // Match or undercut competitors
                    optimalPrice = avgCompetitorPrice * (1 - competitorWeight * 0.1);
                    confidence = 0.75 + Math.random() * 0.20;
                    break;

                case 'penetration':
                    // Aggressive pricing for market share
                    optimalPrice = Math.min(avgCompetitorPrice * 0.85, product.currentPrice * 0.88);
                    confidence = 0.70 + Math.random() * 0.20;
                    break;

                default:
                    optimalPrice = product.currentPrice;
                    confidence = 0.90;
            }

            // Apply margin floor constraint
            const minPrice = product.cost * (1 + marginFloor);
            optimalPrice = Math.max(optimalPrice, minPrice);

            // Add some variance for realism
            optimalPrice = optimalPrice * (0.98 + Math.random() * 0.04);

            const change = ((optimalPrice - product.currentPrice) / product.currentPrice) * 100;
            const projectedRevenueLift = Math.abs(change) * 0.5 + Math.random() * 2;

            return {
                ...product,
                recommendedPrice: parseFloat(optimalPrice.toFixed(2)),
                priceChange: parseFloat(change.toFixed(1)),
                confidence: parseFloat(confidence.toFixed(2)),
                projectedLift: parseFloat(projectedRevenueLift.toFixed(1)),
                reason: getOptimizationReason(product, change, strategy)
            };
        });

        lastOptimized = new Date();
        updatePricingUI();
        window.chartsModule.initPricingCharts();

        showToast('Optimization complete! Review recommendations below.', 'success');
    }

    function getOptimizationReason(product, change, strategy) {
        if (change > 5) {
            return 'High demand and low competitor prices suggest room for increase';
        } else if (change > 0) {
            return 'Slight price increase recommended based on demand patterns';
        } else if (change < -5) {
            return 'Reduce price to improve competitiveness and clear inventory';
        } else if (change < 0) {
            return 'Minor reduction to stay competitive in market';
        }
        return 'Current price is optimal for selected strategy';
    }

    function updatePricingUI() {
        // Update stats
        const avgChange = optimizationResults.reduce((sum, r) => sum + r.priceChange, 0) / optimizationResults.length;
        const totalLift = optimizationResults.reduce((sum, r) => sum + r.projectedLift, 0);
        const alerts = optimizationResults.filter(r => Math.abs(r.priceChange) > 10).length;

        document.getElementById('avg-price-increase').textContent = (avgChange >= 0 ? '+' : '') + avgChange.toFixed(1) + '%';
        document.getElementById('profit-gain').textContent = '+$' + (totalLift * 1000).toLocaleString();
        document.getElementById('last-optimized').textContent = lastOptimized ? 'Just now' : 'Never';
        document.getElementById('price-alerts').textContent = alerts;

        // Update table
        renderPricingTable();
    }

    function renderPricingTable() {
        const tbody = document.getElementById('pricingTableBody');
        if (!tbody) return;

        tbody.innerHTML = optimizationResults.slice(0, 15).map(result => `
            <tr>
                <td>
                    <div class="product-cell">
                        <span class="product-name">${result.name}</span>
                        <span class="product-sku">${result.sku}</span>
                    </div>
                </td>
                <td>${result.category}</td>
                <td>$${result.currentPrice.toFixed(2)}</td>
                <td><strong>$${result.recommendedPrice.toFixed(2)}</strong></td>
                <td>
                    <span class="price-change ${result.priceChange >= 0 ? 'up' : 'down'}">
                        ${result.priceChange >= 0 ? '↑' : '↓'} ${Math.abs(result.priceChange).toFixed(1)}%
                    </span>
                </td>
                <td>
                    <div class="confidence-bar">
                        <div class="fill" style="width: ${result.confidence * 100}%"></div>
                    </div>
                    <span style="font-size: 0.75rem; color: var(--text-muted)">${(result.confidence * 100).toFixed(0)}%</span>
                </td>
                <td>
                    <button class="btn btn-secondary" onclick="window.pricingModule.applyPrice(${result.id})" style="padding: 6px 12px; font-size: 0.8rem;">
                        Apply
                    </button>
                </td>
            </tr>
        `).join('');
    }

    function applyPrice(productId) {
        const result = optimizationResults.find(r => r.id === productId);
        if (result) {
            const products = window.dataModule.getProducts();
            const product = products.find(p => p.id === productId);
            if (product) {
                product.currentPrice = result.recommendedPrice;
                showToast(`Price updated for ${product.name}`, 'success');
            }
        }
    }

    function applyAllRecommendations() {
        if (confirm('Apply all recommended prices? This will update all product prices.')) {
            const products = window.dataModule.getProducts();
            optimizationResults.forEach(result => {
                const product = products.find(p => p.id === result.id);
                if (product) {
                    product.currentPrice = result.recommendedPrice;
                }
            });
            showToast('All prices updated successfully!', 'success');
            window.chartsModule.initDashboardCharts();
        }
    }

    function exportPricing() {
        if (!optimizationResults.length) {
            showToast('No optimization results to export', 'warning');
            return;
        }

        const exportData = optimizationResults.map(r => ({
            SKU: r.sku,
            Product: r.name,
            Category: r.category,
            CurrentPrice: r.currentPrice,
            RecommendedPrice: r.recommendedPrice,
            Change: r.priceChange + '%',
            Confidence: (r.confidence * 100).toFixed(0) + '%',
            Reason: r.reason
        }));

        const headers = Object.keys(exportData[0]);
        const csv = [
            headers.join(','),
            ...exportData.map(row => headers.map(h => JSON.stringify(row[h])).join(','))
        ].join('\n');

        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'pricing_recommendations.csv';
        a.click();

        showToast('Pricing recommendations exported!', 'success');
    }

    // Price elasticity simulator
    function simulateElasticity(productId, priceChange) {
        const product = window.dataModule.getProducts().find(p => p.id === productId);
        if (!product) return null;

        const newPrice = product.currentPrice * (1 + priceChange / 100);
        const demandChange = -priceChange * product.elasticity;
        const currentDemand = product.salesVelocity * 30; // Monthly demand estimate
        const newDemand = currentDemand * (1 + demandChange / 100);

        const currentRevenue = product.currentPrice * currentDemand;
        const newRevenue = newPrice * newDemand;
        const currentProfit = (product.currentPrice - product.cost) * currentDemand;
        const newProfit = (newPrice - product.cost) * newDemand;

        return {
            priceChange,
            newPrice,
            demandChange,
            revenueChange: ((newRevenue - currentRevenue) / currentRevenue) * 100,
            profitChange: ((newProfit - currentProfit) / currentProfit) * 100
        };
    }

    // Get optimization results
    function getResults() {
        return optimizationResults;
    }

    // Public API
    return {
        runOptimization,
        applyPrice,
        applyAllRecommendations,
        exportPricing,
        simulateElasticity,
        getResults,
        renderPricingTable
    };
})();

// Expose to global scope
window.pricingModule = PricingModule;
