/* =====================================================
   UNIQLO Main Application Controller
   Enterprise AI/ML Dashboard for E-commerce Apparel
   ===================================================== */

const UniqloApp = (function () {
    let currentModule = 'dashboard';
    let dataLoaded = false;

    // Initialize application
    function init() {
        console.log('🚀 Initializing UNIQLO AI Platform...');

        setupNavigation();
        setupThemeToggle();
        setupSearch();
        setupEventListeners();
        updateDateTime();

        // Auto-load sample data for demo
        setTimeout(() => {
            if (!dataLoaded) {
                loadData();
            }
        }, 500);

        console.log('✅ UNIQLO AI Platform Ready');
    }

    // Navigation
    function setupNavigation() {
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const module = item.dataset.module;
                showModule(module);

                document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
                item.classList.add('active');

                // Close mobile sidebar
                document.getElementById('sidebar')?.classList.remove('open');
            });
        });

        document.getElementById('menuToggle')?.addEventListener('click', () => {
            document.getElementById('sidebar')?.classList.toggle('open');
        });
    }

    function showModule(moduleName) {
        currentModule = moduleName;

        document.querySelectorAll('.module').forEach(m => m.classList.remove('active'));
        const target = document.getElementById(`module-${moduleName}`);
        if (target) {
            target.classList.add('active');
        }

        // Initialize module-specific content
        setTimeout(() => {
            switch (moduleName) {
                case 'dashboard':
                    window.uniqloCharts?.initExecutiveCharts();
                    updateExecutiveKPIs();
                    break;
                case 'pricing':
                    window.uniqloCharts?.initPricingCharts();
                    updateIndustryBenchmarks();
                    break;
                case 'forecasting':
                    window.uniqloCharts?.initForecastingCharts();
                    updateForecastingUI();
                    break;
                case 'customer':
                    window.uniqloCharts?.initCLTVCharts();
                    updateCustomerUI();
                    break;
                case 'tqm':
                    window.uniqloCharts?.initTQMCharts();
                    updateTQMUI();
                    break;
                case 'inventory':
                    updateInventoryUI();
                    break;
                case 'benchmarking':
                    window.uniqloCharts?.initBenchmarkingCharts();
                    updateBenchmarkingUI();
                    break;
                case 'simulator':
                    updateSimulatorUI();
                    break;
            }
        }, 100);
    }

    // Theme Toggle
    function setupThemeToggle() {
        const toggle = document.getElementById('themeToggle');
        const savedTheme = localStorage.getItem('uniqlo-theme') || 'light';
        document.documentElement.setAttribute('data-theme', savedTheme);

        // Set initial icon
        if (toggle) toggle.textContent = savedTheme === 'dark' ? '🌙' : '☀️';

        toggle?.addEventListener('click', () => {
            const current = document.documentElement.getAttribute('data-theme');
            const next = current === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', next);
            localStorage.setItem('uniqlo-theme', next);

            // Update icon
            toggle.textContent = next === 'dark' ? '🌙' : '☀️';
        });
    }

    // Search Functionality
    function setupSearch() {
        const searchInput = document.getElementById('globalSearch');
        const resultsPanel = document.getElementById('searchResults');

        searchInput?.addEventListener('input', (e) => {
            const query = e.target.value;
            if (query.length < 2) {
                resultsPanel.style.display = 'none';
                return;
            }

            const results = window.uniqloData.searchProducts(query);
            if (results.length > 0) {
                resultsPanel.innerHTML = results.map(p => `
                    <div class="search-result-item" data-sku="${p.sku}">
                        <div class="res-info">
                            <span class="res-name">${p.name}</span>
                            <span class="res-sku">${p.sku}</span>
                        </div>
                        <span class="res-price">₹${p.sellingPrice}</span>
                    </div>
                `).join('');
                resultsPanel.style.display = 'block';

                // Add click listeners to results
                document.querySelectorAll('.search-result-item').forEach(item => {
                    item.addEventListener('click', () => {
                        const sku = item.dataset.sku;
                        handleProductSelect(sku);
                        resultsPanel.style.display = 'none';
                        searchInput.value = '';
                    });
                });
            } else {
                resultsPanel.style.display = 'none';
            }
        });

        // Close results when clicking outside
        document.addEventListener('click', (e) => {
            if (!searchInput?.contains(e.target) && !resultsPanel?.contains(e.target)) {
                resultsPanel.style.display = 'none';
            }
        });
    }

    let activeProductFilter = null;

    function handleProductSelect(sku) {
        const products = window.uniqloData.getProducts();
        const product = products.find(p => p.sku === sku);
        if (!product) return;

        showToast(`Analyzing ${product.name}...`, 'info');

        activeProductFilter = sku;

        // Update UI Indicators based on current module
        const pricingIndicator = document.getElementById('pricing-filter-info');
        const pricingSku = document.getElementById('pricing-filter-sku');
        const benchIndicator = document.getElementById('bench-filter-info');
        const benchSku = document.getElementById('bench-filter-sku');

        // Context-aware navigation - stay in current module or go to relevant one
        if (currentModule === 'forecasting') {
            // Stay in forecasting and update charts for this specific product
            window.uniqloCharts?.initForecastingCharts(product.productId);
            updateForecastingUI();
            showToast(`Showing forecast for ${product.name}`, 'success');
        } else if (currentModule === 'benchmarking') {
            // Stay in benchmarking
            if (benchIndicator) benchIndicator.style.display = 'flex';
            if (benchSku) benchSku.textContent = sku;
            updateBenchmarkingUI();
        } else {
            // Default to Dynamic Pricing
            if (pricingIndicator) pricingIndicator.style.display = 'flex';
            if (pricingSku) pricingSku.textContent = sku;
            if (benchIndicator) benchIndicator.style.display = 'flex';
            if (benchSku) benchSku.textContent = sku;
            showModule('pricing');
            updatePricingUI();
            updateBenchmarkingUI();
        }
    }

    function clearFilters() {
        activeProductFilter = null;

        // Hide UI Indicators
        const pricingIndicator = document.getElementById('pricing-filter-info');
        const benchIndicator = document.getElementById('bench-filter-info');

        if (pricingIndicator) pricingIndicator.style.display = 'none';
        if (benchIndicator) benchIndicator.style.display = 'none';

        showToast('Filters cleared', 'success');

        updatePricingUI();
        updateBenchmarkingUI();
    }

    // Event Listeners
    function setupEventListeners() {
        // Load Data Button
        document.getElementById('loadDataBtn')?.addEventListener('click', loadData);

        // Run Optimization Button
        document.getElementById('runOptimization')?.addEventListener('click', runPriceOptimization);

        // Export Buttons
        document.getElementById('exportPricing')?.addEventListener('click', exportPricingData);
        document.getElementById('exportReport')?.addEventListener('click', exportFullReport);

        // Simulator controls
        document.getElementById('runSimulation')?.addEventListener('click', runSimulation);

        // Overall Forecast button
        document.getElementById('runOverallForecast')?.addEventListener('click', runOverallForecast);

        // Tab buttons
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const tabId = btn.dataset.tab;
                document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
                document.getElementById(`tab-${tabId}`)?.classList.add('active');
            });
        });

        // Brand selector
        document.querySelectorAll('.brand-card').forEach(card => {
            card.addEventListener('click', () => {
                const brand = card.dataset.brand;
                document.querySelectorAll('.brand-card').forEach(c => c.classList.remove('active'));
                card.classList.add('active');
                selectedCompetitor = brand;
                updateBenchmarkingUI();
                showToast(`Comparing against ${brand}`, 'info');
            });
        });
    }

    // Selected competitor for comparison
    let selectedCompetitor = 'Bewakoof';

    // Data Loading
    function loadData() {
        showToast('Generating UNIQLO dataset...', 'info');

        const loadingOverlay = document.getElementById('loadingOverlay');
        if (loadingOverlay) loadingOverlay.style.display = 'flex';

        setTimeout(() => {
            const summary = window.uniqloData.generateAllData();
            dataLoaded = true;

            console.log('📊 Data Summary:', summary);

            // Update all UIs
            updateExecutiveKPIs();
            window.uniqloCharts?.refreshAll();
            updateRecommendations();

            if (loadingOverlay) loadingOverlay.style.display = 'none';

            showToast(`Data loaded! ${summary.products} products, ${summary.customers} customers, ${summary.transactions} transactions`, 'success');
        }, 1500);
    }

    // Update Executive KPIs
    function updateExecutiveKPIs() {
        if (!dataLoaded) return;

        const kpis = window.uniqloData.getKPIs();

        animateNumber('kpi-revenue', kpis.revenue, '₹');
        animateNumber('kpi-profit', kpis.profit, '₹');
        animateNumber('kpi-orders', kpis.transactionCount);
        animateNumber('kpi-customers', kpis.customerCount);
        animateNumber('kpi-aov', kpis.avgOrderValue, '₹');
        animateNumber('kpi-margin', kpis.grossMargin, '', '%');
        animateNumber('kpi-returns', kpis.returnRate, '', '%');
        animateNumber('kpi-rating', kpis.avgRating);
    }

    function animateNumber(elementId, value, prefix = '', suffix = '') {
        const el = document.getElementById(elementId);
        if (!el) return;

        const duration = 1200;
        const start = 0;
        const startTime = performance.now();

        function animate(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = start + (value - start) * eased;

            if (value >= 1000) {
                el.textContent = prefix + Math.round(current).toLocaleString() + suffix;
            } else if (value >= 10) {
                el.textContent = prefix + Math.round(current) + suffix;
            } else {
                el.textContent = prefix + current.toFixed(1) + suffix;
            }

            if (progress < 1) requestAnimationFrame(animate);
        }

        requestAnimationFrame(animate);
    }

    // Overall Demand Forecast
    function runOverallForecast() {
        if (!dataLoaded) {
            showToast('Please load data first', 'warning');
            return;
        }

        showToast('Running overall demand forecast...', 'info');

        setTimeout(() => {
            const products = window.uniqloData.getProducts();
            const transactions = window.uniqloData.getTransactions();
            const categories = [...new Set(products.map(p => p.category))];

            // Calculate overall forecast
            let totalForecast30d = 0;
            let totalRevenueForecast = 0;
            const categoryForecasts = {};

            categories.forEach(cat => {
                const catProducts = products.filter(p => p.category === cat);
                const catTransactions = transactions.filter(t => t.category === cat);
                const avgDailyOrders = catTransactions.length / 30;
                const forecast30d = Math.round(avgDailyOrders * 30 * 1.1); // 10% growth projection
                const avgPrice = catProducts.reduce((sum, p) => sum + p.sellingPrice, 0) / catProducts.length;

                categoryForecasts[cat] = {
                    forecast30d,
                    revenueForecast: Math.round(forecast30d * avgPrice),
                    avgPrice: Math.round(avgPrice),
                    productCount: catProducts.length
                };

                totalForecast30d += forecast30d;
                totalRevenueForecast += forecast30d * avgPrice;
            });

            // Update charts
            window.uniqloCharts?.initForecastingCharts();
            updateForecastingUI();

            // Show summary toast
            showToast(`Forecast complete! 30-day projection: ${totalForecast30d.toLocaleString()} units, ₹${Math.round(totalRevenueForecast / 100000)}L revenue`, 'success');

            console.log('📈 Overall Forecast:', {
                totalUnits30d: totalForecast30d,
                totalRevenue30d: totalRevenueForecast,
                byCategory: categoryForecasts
            });
        }, 1000);
    }

    // Price Optimization
    function runPriceOptimization() {
        if (!dataLoaded) {
            showToast('Please load data first', 'warning');
            return;
        }

        showToast('Running AI price optimization...', 'info');

        const strategy = document.getElementById('optStrategy')?.value || 'maximize_profit';
        const competitorWeight = (document.getElementById('competitorWeight')?.value || 30) / 100;
        const marginFloor = (document.getElementById('marginFloor')?.value || 15) / 100;

        setTimeout(() => {
            const results = window.advancedPricingModule.runOptimization({
                strategy,
                competitorWeight,
                marginFloor
            });

            updatePricingUI(results);
            window.uniqloCharts?.initPricingCharts();

            showToast(`Optimization complete! ${results.summary.totalProducts} products analyzed. ${results.summary.profitLift} projected impact.`, 'success');
        }, 1000);
    }

    function updatePricingUI(results) {
        if (!results) {
            // Generate default results if none provided
            results = window.advancedPricingModule?.runOptimization() || { summary: {}, recommendations: [] };
        }

        // Update summary cards
        document.getElementById('opt-products').textContent = results.summary.totalProducts || 0;
        document.getElementById('opt-increases').textContent = results.summary.priceIncreases || 0;
        document.getElementById('opt-decreases').textContent = results.summary.priceDecreases || 0;
        document.getElementById('opt-profit').textContent = results.summary.profitLift || 0;
        document.getElementById('opt-confidence').textContent = (results.summary.avgConfidence || 0) + '%';

        // Update recommendations table
        const tbody = document.getElementById('pricingTableBody');
        if (!tbody) return;

        let recommendations = results.recommendations;
        if (activeProductFilter) {
            recommendations = recommendations.filter(r => r.sku === activeProductFilter);
            if (recommendations.length === 0) {
                // If the filtered one isn't in optimizations, find it in general products
                const product = window.uniqloData.getProducts().find(p => p.sku === activeProductFilter);
                if (product) {
                    recommendations = [{
                        sku: product.sku,
                        name: product.name,
                        category: product.category,
                        currentPrice: product.sellingPrice,
                        recommendedPrice: product.sellingPrice,
                        priceChange: 0,
                        confidence: 100,
                        impact: { profitChange: 0 },
                        productId: product.productId
                    }];
                }
            }
        }

        tbody.innerHTML = recommendations.slice(0, 15).map(r => `
            <tr>
                <td>
                    <div class="product-cell">
                        <strong>${r.name}</strong>
                        <small>${r.sku}</small>
                    </div>
                </td>
                <td>${r.category}</td>
                <td>₹${r.currentPrice}</td>
                <td><strong>₹${r.recommendedPrice}</strong></td>
                <td class="${r.priceChange >= 0 ? 'text-success' : 'text-danger'}">
                    ${r.priceChange >= 0 ? '↑' : '↓'} ${Math.abs(r.priceChange)}%
                </td>
                <td>
                    <div class="confidence-bar">
                        <div class="fill" style="width: ${r.confidence}%"></div>
                    </div>
                    <small>${r.confidence}%</small>
                </td>
                <td>
                    <span class="${r.impact.profitChange >= 0 ? 'text-success' : 'text-danger'}">
                        ${r.impact.profitChange >= 0 ? '+' : ''}₹${r.impact.profitChange.toLocaleString()}
                    </span>
                </td>
                <td>
                    <button class="btn btn-sm btn-secondary" onclick="showExplainability(${r.productId})">
                        Why?
                    </button>
                </td>
            </tr>
        `).join('');
    }

    // Industry Benchmarks UI
    function updateIndustryBenchmarks() {
        if (!dataLoaded) return;

        // Price Position Index
        const ppi = window.benchmarkingModule?.calculatePricePositionIndex();
        if (ppi) {
            const ppiEl = document.getElementById('kpi-ppi');
            if (ppiEl) ppiEl.textContent = ppi.overallPPI;
        }

        // Win Rate Analysis
        const winRate = window.benchmarkingModule?.calculateWinRate();
        if (winRate) {
            const winRateEl = document.getElementById('kpi-win-rate');
            if (winRateEl) winRateEl.textContent = winRate.avgWinRate + '%';

            const winRateBody = document.getElementById('winRateTableBody');
            if (winRateBody) {
                winRateBody.innerHTML = winRate.products.slice(0, 15).map(p => `
                    <tr>
                        <td><strong>${p.sku}</strong></td>
                        <td>${p.name?.substring(0, 25) || 'N/A'}...</td>
                        <td>₹${p.ourPrice}</td>
                        <td>₹${p.competitorPrice}</td>
                        <td class="${p.priceDiff > 0 ? 'text-danger' : 'text-success'}">${p.priceDiff > 0 ? '+' : ''}${p.priceDiff}%</td>
                        <td>${p.rating} ⭐</td>
                        <td>
                            <div class="confidence-bar">
                                <div class="fill ${p.winRate > 60 ? 'bg-success' : p.winRate > 40 ? 'bg-warning' : 'bg-danger'}" style="width: ${p.winRate}%"></div>
                            </div>
                            <small>${p.winRate}%</small>
                        </td>
                        <td><span class="badge badge-${p.status === 'Winning' ? 'success' : p.status === 'Competitive' ? 'warning' : 'danger'}">${p.status}</span></td>
                    </tr>
                `).join('');
            }
        }

        // Industry KPI Benchmarks
        const industryKpis = window.benchmarkingModule?.getIndustryKPIBenchmarks();
        if (industryKpis) {
            const healthEl = document.getElementById('kpi-health-score');
            if (healthEl) healthEl.textContent = industryKpis.overallHealthScore + '%';

            const kpiBody = document.getElementById('industryKpiTableBody');
            if (kpiBody) {
                kpiBody.innerHTML = industryKpis.comparison.map(c => `
                    <tr>
                        <td><strong>${c.metric}</strong></td>
                        <td>${c.uniqlo}${c.unit}</td>
                        <td>${c.industry}${c.unit}</td>
                        <td class="${c.status === 'outperforming' ? 'text-success' : c.status === 'underperforming' ? 'text-danger' : ''}">${c.gap}${c.unit}</td>
                        <td><span class="badge badge-${c.status === 'outperforming' ? 'success' : c.status === 'at_par' ? 'secondary' : 'danger'}">${c.status.replace('_', ' ')}</span></td>
                        <td><small>${c.insight}</small></td>
                    </tr>
                `).join('');
            }
        }

        // Markdown Recommendations
        const markdown = window.benchmarkingModule?.getMarkdownRecommendations();
        if (markdown) {
            const markdownCountEl = document.getElementById('kpi-markdown-count');
            if (markdownCountEl) markdownCountEl.textContent = markdown.totalRecommendations;

            const markdownBody = document.getElementById('markdownTableBody');
            if (markdownBody) {
                markdownBody.innerHTML = markdown.recommendations.slice(0, 10).map(m => `
                    <tr>
                        <td><strong>${m.sku}</strong></td>
                        <td>${m.name?.substring(0, 20) || 'N/A'}...</td>
                        <td>₹${m.currentPrice}</td>
                        <td>${m.currentStock}</td>
                        <td>${m.daysOfStock} days</td>
                        <td class="text-danger">-${m.markdownDepth}%</td>
                        <td><span class="badge badge-${m.urgency === 'Critical' ? 'danger' : m.urgency === 'High' ? 'warning' : 'secondary'}">${m.urgency}</span></td>
                        <td>${m.optimalDate}</td>
                    </tr>
                `).join('');
            }
        }
    }

    // Forecasting UI
    function updateForecastingUI() {
        let trending = window.forecastingModule?.identifyTrendingProducts(50) || [];
        const tbody = document.getElementById('trendingTableBody');
        if (!tbody) return;

        // If filtering by a specific product
        if (activeProductFilter) {
            // Find the specific product
            const products = window.uniqloData?.getProducts() || [];
            const selectedProduct = products.find(p => p.sku === activeProductFilter);

            if (selectedProduct) {
                // Get forecast data for this specific product
                const forecast = window.forecastingModule?.forecastDemand(selectedProduct.productId, 30);
                const transactions = window.uniqloData?.getTransactions()?.filter(t => t.productId === selectedProduct.productId) || [];
                const recentOrders = transactions.length;
                const inventory = window.uniqloData?.getInventory()?.filter(i => i.productId === selectedProduct.productId) || [];
                const totalStock = inventory.reduce((sum, i) => sum + i.stockLevel, 0);

                // Calculate forecast metrics
                const trendMultiplier = recentOrders > 30 ? 1.5 : recentOrders > 15 ? 1.2 : 1.0;
                const forecast30d = Math.round(recentOrders * 2.5 * trendMultiplier);
                const trend = recentOrders > 30 ? 'Hot 🔥' : recentOrders > 15 ? 'Rising 📈' : 'Stable';

                // Weekly breakdown
                const week1 = Math.round(forecast30d * 0.28);
                const week2 = Math.round(forecast30d * 0.26);
                const week3 = Math.round(forecast30d * 0.24);
                const week4 = Math.round(forecast30d * 0.22);

                // Peak days analysis
                const peakDays = ['Friday', 'Saturday', 'Sunday'];
                const peakDemand = Math.round(forecast30d * 0.4 / 12); // 40% on weekends

                // Stock recommendations
                const daysOfStock = totalStock > 0 ? Math.round(totalStock / (forecast30d / 30)) : 0;
                const stockStatus = daysOfStock > 60 ? 'Overstocked' : daysOfStock > 30 ? 'Healthy' : daysOfStock > 14 ? 'Low' : 'Critical';
                const reorderQty = Math.max(0, Math.round(forecast30d * 1.2 - totalStock));

                // Elasticity impact
                const elasticity = selectedProduct.elasticity || 1.2;
                const priceImpact = elasticity > 1.5 ? 'High sensitivity - small price changes impact demand significantly' :
                    elasticity > 1 ? 'Moderate sensitivity - price competitive' : 'Low sensitivity - brand loyal customers';

                // Seasonality
                const seasonalFactors = window.forecastingModule?.getSeasonalFactors() || [];
                const currentMonth = new Date().getMonth();
                const currentSeasonality = seasonalFactors[currentMonth] || 1;
                const seasonalTrend = currentSeasonality > 1.1 ? 'Peak Season 📈' : currentSeasonality < 0.9 ? 'Off Season 📉' : 'Normal';

                // Category comparison
                const categoryProducts = window.uniqloData?.getProducts()?.filter(p => p.category === selectedProduct.category) || [];
                const categoryAvgOrders = categoryProducts.length > 0 ?
                    transactions.length / categoryProducts.length * 2 : recentOrders;
                const vsCategory = Math.round(((recentOrders / categoryAvgOrders) - 1) * 100);

                // Confidence interval
                const confidenceLow = Math.round(forecast30d * 0.85);
                const confidenceHigh = Math.round(forecast30d * 1.15);

                tbody.innerHTML = `
                    <tr class="highlighted-row">
                        <td><strong>${selectedProduct.sku}</strong></td>
                        <td>${selectedProduct.name}</td>
                        <td>${selectedProduct.category}</td>
                        <td>₹${selectedProduct.sellingPrice}</td>
                        <td>${selectedProduct.rating} ⭐</td>
                        <td>${recentOrders}</td>
                        <td class="text-success"><strong>${forecast30d}</strong> units</td>
                        <td><span class="badge ${trend.includes('Hot') ? 'badge-danger' : trend.includes('Rising') ? 'badge-success' : 'badge-secondary'}">${trend}</span></td>
                    </tr>
                    <tr>
                        <td colspan="8" class="forecast-detail-row">
                            <div class="forecast-detail-panel">
                                <h3>📊 Comprehensive 30-Day Forecast Analysis</h3>
                                <p class="forecast-product-name">${selectedProduct.name}</p>
                                
                                <div class="forecast-grid">
                                    <!-- Demand Forecast Section -->
                                    <div class="forecast-section">
                                        <h4>📈 Demand Forecast</h4>
                                        <div class="forecast-kpis">
                                            <div class="kpi-item">
                                                <span class="kpi-label">Projected Orders</span>
                                                <span class="kpi-value text-primary">${forecast30d}</span>
                                            </div>
                                            <div class="kpi-item">
                                                <span class="kpi-label">Revenue Forecast</span>
                                                <span class="kpi-value">₹${(forecast30d * selectedProduct.sellingPrice).toLocaleString()}</span>
                                            </div>
                                            <div class="kpi-item">
                                                <span class="kpi-label">Daily Avg</span>
                                                <span class="kpi-value">${Math.round(forecast30d / 30)} units</span>
                                            </div>
                                            <div class="kpi-item">
                                                <span class="kpi-label">Confidence</span>
                                                <span class="kpi-value">${confidenceLow} - ${confidenceHigh}</span>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <!-- Weekly Breakdown -->
                                    <div class="forecast-section">
                                        <h4>📅 Weekly Breakdown</h4>
                                        <div class="weekly-breakdown">
                                            <div class="week-item">
                                                <span>Week 1</span>
                                                <div class="week-bar" style="width: ${week1 / forecast30d * 100}%"></div>
                                                <span>${week1} units</span>
                                            </div>
                                            <div class="week-item">
                                                <span>Week 2</span>
                                                <div class="week-bar" style="width: ${week2 / forecast30d * 100}%"></div>
                                                <span>${week2} units</span>
                                            </div>
                                            <div class="week-item">
                                                <span>Week 3</span>
                                                <div class="week-bar" style="width: ${week3 / forecast30d * 100}%"></div>
                                                <span>${week3} units</span>
                                            </div>
                                            <div class="week-item">
                                                <span>Week 4</span>
                                                <div class="week-bar" style="width: ${week4 / forecast30d * 100}%"></div>
                                                <span>${week4} units</span>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <!-- Inventory Analysis -->
                                    <div class="forecast-section">
                                        <h4>📦 Inventory Analysis</h4>
                                        <div class="inventory-analysis">
                                            <div class="inv-item">
                                                <span>Current Stock</span>
                                                <strong>${totalStock} units</strong>
                                            </div>
                                            <div class="inv-item">
                                                <span>Days of Stock</span>
                                                <strong class="${stockStatus === 'Critical' ? 'text-danger' : stockStatus === 'Low' ? 'text-warning' : ''}">${daysOfStock} days</strong>
                                            </div>
                                            <div class="inv-item">
                                                <span>Stock Status</span>
                                                <span class="badge badge-${stockStatus === 'Critical' ? 'danger' : stockStatus === 'Low' ? 'warning' : stockStatus === 'Overstocked' ? 'info' : 'success'}">${stockStatus}</span>
                                            </div>
                                            <div class="inv-item">
                                                <span>Reorder Qty</span>
                                                <strong class="text-primary">${reorderQty} units</strong>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <!-- Peak Demand -->
                                    <div class="forecast-section">
                                        <h4>🔥 Peak Demand Analysis</h4>
                                        <div class="peak-analysis">
                                            <div class="peak-item">
                                                <span>Peak Days</span>
                                                <strong>${peakDays.join(', ')}</strong>
                                            </div>
                                            <div class="peak-item">
                                                <span>Peak Daily Demand</span>
                                                <strong>${peakDemand} units/day</strong>
                                            </div>
                                            <div class="peak-item">
                                                <span>Seasonality</span>
                                                <span class="badge badge-${seasonalTrend.includes('Peak') ? 'success' : seasonalTrend.includes('Off') ? 'warning' : 'secondary'}">${seasonalTrend}</span>
                                            </div>
                                            <div class="peak-item">
                                                <span>vs Category Avg</span>
                                                <strong class="${vsCategory >= 0 ? 'text-success' : 'text-danger'}">${vsCategory >= 0 ? '+' : ''}${vsCategory}%</strong>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <!-- Price Sensitivity -->
                                    <div class="forecast-section full-width">
                                        <h4>💰 Price Elasticity & Sensitivity</h4>
                                        <div class="elasticity-info">
                                            <div class="elasticity-value">
                                                <span>Elasticity Coefficient</span>
                                                <strong>${elasticity.toFixed(2)}</strong>
                                            </div>
                                            <div class="elasticity-insight">
                                                <p>${priceImpact}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                
                                <!-- AI Recommendations -->
                                <div class="forecast-recommendations">
                                    <h4>🤖 AI Recommendations</h4>
                                    <ul>
                                        ${stockStatus === 'Critical' || stockStatus === 'Low' ? `<li class="rec-urgent">⚠️ <strong>Urgent:</strong> Reorder ${reorderQty} units immediately to avoid stockout</li>` : ''}
                                        ${trend.includes('Hot') ? `<li class="rec-opportunity">📈 <strong>Opportunity:</strong> Consider 5-10% price increase while demand is high</li>` : ''}
                                        ${seasonalTrend.includes('Peak') ? `<li class="rec-info">🎯 <strong>Seasonal Peak:</strong> Increase marketing spend for this category</li>` : ''}
                                        ${vsCategory > 20 ? `<li class="rec-success">⭐ <strong>Top Performer:</strong> This product outperforms category by ${vsCategory}% - feature in promotions</li>` : ''}
                                        ${elasticity > 1.5 ? `<li class="rec-warning">⚡ <strong>Price Sensitive:</strong> Avoid price increases; consider bundle offers instead</li>` : ''}
                                    </ul>
                                </div>
                            </div>
                        </td>
                    </tr>
                `;
                return;
            }
        }

        // Default: show top 10 trending products
        tbody.innerHTML = trending.slice(0, 10).map(p => {
            // Calculate 30-day forecast based on recent orders and trend
            const trendMultiplier = p.trend.includes('Hot') ? 1.5 : p.trend.includes('Rising') ? 1.2 : 1.0;
            const forecast30d = Math.round(p.recentOrders * 2 * trendMultiplier);

            return `
            <tr>
                <td><strong>${p.sku || 'N/A'}</strong></td>
                <td>${p.name?.substring(0, 25) || 'N/A'}...</td>
                <td>${p.category}</td>
                <td>₹${p.price}</td>
                <td>${p.rating} ⭐</td>
                <td>${p.recentOrders}</td>
                <td class="text-success"><strong>${forecast30d}</strong> units</td>
                <td><span class="badge ${p.trend.includes('Hot') ? 'badge-danger' : p.trend.includes('Rising') ? 'badge-success' : 'badge-secondary'}">${p.trend}</span></td>
            </tr>
        `}).join('');
    }

    // Customer UI
    function updateCustomerUI() {
        const dist = window.cltvModule?.getCLTVDistribution() || {};
        const atRisk = window.cltvModule?.getAtRiskCustomers(0.5) || {};

        // Update KPIs
        document.getElementById('cust-total').textContent = dist.totalCustomers?.toLocaleString() || 0;
        document.getElementById('cust-avgcltv').textContent = '₹' + (dist.avgCLTV?.toLocaleString() || 0);
        document.getElementById('cust-atrisk').textContent = atRisk.totalAtRisk || 0;
        document.getElementById('cust-potential-loss').textContent = '₹' + Math.round(atRisk.potentialRevenueLoss || 0).toLocaleString();

        // Update at-risk table
        const tbody = document.getElementById('atRiskTableBody');
        if (!tbody || !atRisk.customers) return;

        tbody.innerHTML = atRisk.customers.slice(0, 10).map(c => `
            <tr>
                <td><strong>${c.customerName}</strong></td>
                <td>${c.segment}</td>
                <td class="${c.riskLevel === 'High' ? 'text-danger' : 'text-warning'}">
                    ${c.churnProbability}% (${c.riskLevel})
                </td>
                <td>${c.topRiskFactors.map(f => f.factor).join(', ') || 'Multiple factors'}</td>
                <td>
                    ${c.retentionActions[0]?.action || 'Standard engagement'}
                </td>
            </tr>
        `).join('');
    }

    // TQM UI
    function updateTQMUI() {
        const dashboard = window.tqmModule?.getQualityDashboard() || {};

        // Update KPIs
        document.getElementById('tqm-return-rate').textContent = (dashboard.kpis?.overallReturnRate || 0) + '%';
        document.getElementById('tqm-defect-rate').textContent = (dashboard.kpis?.qualityDefectRate || 0) + '%';
        document.getElementById('tqm-supplier-score').textContent = dashboard.kpis?.avgSupplierScore || 0;
        document.getElementById('tqm-open-capa').textContent = dashboard.kpis?.openCAPAs || 0;

        // Update supplier table
        const tbody = document.getElementById('supplierTableBody');
        if (!tbody || !dashboard.supplierScores) return;

        tbody.innerHTML = dashboard.supplierScores.map(s => `
            <tr>
                <td><strong>${s.supplierName}</strong><br><small>${s.location}</small></td>
                <td>${s.specialty}</td>
                <td>${s.defectRate}%</td>
                <td>${s.onTimeRate}%</td>
                <td>
                    <span class="badge badge-${s.grade === 'A' ? 'success' : s.grade === 'B' ? 'primary' : s.grade === 'C' ? 'warning' : 'danger'}">
                        Grade ${s.grade}
                    </span>
                </td>
                <td>${s.overallScore}</td>
            </tr>
        `).join('');

        // Update CAPA table
        const capaTbody = document.getElementById('capaTableBody');
        if (!capaTbody || !dashboard.capaTracker?.items) return;

        capaTbody.innerHTML = dashboard.capaTracker.items.slice(0, 5).map(c => `
            <tr>
                <td>${c.capaId}</td>
                <td><span class="badge badge-${c.priority === 'Critical' ? 'danger' : c.priority === 'High' ? 'warning' : 'secondary'}">${c.priority}</span></td>
                <td>${c.issue}</td>
                <td>${c.correctiveAction}</td>
                <td>${c.owner}</td>
                <td>${c.targetDate}</td>
            </tr>
        `).join('');
    }

    // Inventory UI
    function updateInventoryUI() {
        const inventory = window.uniqloData?.getInventory() || [];

        // Group by status
        const byStatus = inventory.reduce((acc, i) => {
            acc[i.stockStatus] = (acc[i.stockStatus] || 0) + 1;
            return acc;
        }, {});

        document.getElementById('inv-critical').textContent = byStatus.Critical || 0;
        document.getElementById('inv-low').textContent = byStatus.Low || 0;
        document.getElementById('inv-optimal').textContent = byStatus.Optimal || 0;
        document.getElementById('inv-excess').textContent = byStatus.Excess || 0;

        // Low stock table
        const lowStock = inventory.filter(i => i.stockStatus === 'Critical' || i.stockStatus === 'Low').slice(0, 10);
        const tbody = document.getElementById('lowStockTableBody');
        if (!tbody) return;

        tbody.innerHTML = lowStock.map(i => `
            <tr>
                <td><strong>${i.productName}</strong><br><small>${i.sku}</small></td>
                <td>${i.warehouseName}</td>
                <td class="text-danger">${i.stockLevel}</td>
                <td>${i.reorderPoint}</td>
                <td>${i.daysOfStock} days</td>
                <td><span class="badge badge-${i.stockStatus === 'Critical' ? 'danger' : 'warning'}">${i.stockStatus}</span></td>
            </tr>
        `).join('');
    }

    // Benchmarking UI
    function updateBenchmarkingUI() {
        if (!dataLoaded) return;

        const scorecard = window.benchmarkingModule?.getCompetitiveScorecard();
        if (!scorecard) return;

        // Update CEO Scorecard
        const scoreCircle = document.querySelector('#benchmark-score .score-value');
        if (scoreCircle) scoreCircle.textContent = scorecard.overallScore;

        const gradeEl = document.getElementById('benchmark-grade');
        if (gradeEl) {
            gradeEl.textContent = 'Grade ' + scorecard.grade;
            gradeEl.className = `badge badge-${scorecard.grade === 'A' ? 'success' : scorecard.grade === 'B' ? 'primary' : scorecard.grade === 'C' ? 'warning' : 'danger'}`;
        }

        // Score breakdown bars
        document.getElementById('price-comp-score').textContent = scorecard.scores.priceCompetitiveness;
        document.getElementById('price-comp-bar').style.width = scorecard.scores.priceCompetitiveness + '%';
        document.getElementById('cx-comp-score').textContent = scorecard.scores.customerExperience;
        document.getElementById('cx-comp-bar').style.width = scorecard.scores.customerExperience + '%';
        document.getElementById('ops-comp-score').textContent = scorecard.scores.operational;
        document.getElementById('ops-comp-bar').style.width = scorecard.scores.operational + '%';

        // Pricing benchmarking stats
        const pricing = scorecard.pricingBenchmark;
        document.getElementById('bench-analyzed').textContent = pricing.summary.totalAnalyzed;
        document.getElementById('bench-overpriced').textContent = pricing.summary.overpriced;
        document.getElementById('bench-competitive').textContent = pricing.summary.competitive;
        document.getElementById('bench-underpriced').textContent = pricing.summary.underpriced;
        document.getElementById('bench-avg-index').textContent = pricing.summary.avgPriceIndex;

        // Pricing table
        const benchPricingBody = document.getElementById('benchPricingTableBody');
        if (benchPricingBody) {
            let benchProducts = pricing.products.filter(p => p.avgCompetitorPrice !== null);

            if (activeProductFilter) {
                benchProducts = benchProducts.filter(p => p.sku === activeProductFilter);
            }

            benchPricingBody.innerHTML = benchProducts.slice(0, 15).map(p => {
                const positionClass = p.pricePosition === 'Overpriced' ? 'overpriced' :
                    p.pricePosition === 'Underpriced' ? 'underpriced' :
                        p.pricePosition === 'Competitive' ? 'competitive' : 'slight';
                return `
                <tr>
                    <td><strong>${p.sku}</strong></td>
                    <td>${p.name.substring(0, 20)}...</td>
                    <td>${p.category}</td>
                    <td>₹${p.ourPrice}</td>
                    <td>₹${p.avgCompetitorPrice}</td>
                    <td class="${p.priceGap > 0 ? 'text-danger' : 'text-success'}">${p.priceGap > 0 ? '+' : ''}${p.priceGap}%</td>
                    <td><span class="position-badge ${positionClass}">${p.pricePosition}</span></td>
                    <td>${p.recommendation?.action || '-'} ${p.recommendation?.amount ? p.recommendation.amount + '%' : ''}</td>
                </tr>
            `;
            }).join('');
        }

        // CX Benchmarking
        const cx = scorecard.cxBenchmark;
        document.getElementById('cx-our-rating').textContent = cx.ourMetrics.avgRating;
        document.getElementById('cx-our-returns').textContent = cx.ourMetrics.returnRate + '%';
        document.getElementById('cx-our-delivery').textContent = cx.ourMetrics.avgDeliveryDays + ' days';
        document.getElementById('cx-our-nps').textContent = cx.ourMetrics.nps;

        // Gap indicators - use selected competitor
        const competitor = cx.competitorComparison.find(c => c.competitor === selectedCompetitor);
        if (competitor) {
            updateGapIndicator('rating-gap', competitor.ratingGap, true);
            updateGapIndicator('return-gap', -competitor.returnGap, false);
            updateGapIndicator('delivery-gap', -competitor.deliveryGap, false);
            updateGapIndicator('nps-gap', competitor.npsGap, true);
        }

        // CX Actions table
        const cxActionsBody = document.getElementById('cxActionsTableBody');
        if (cxActionsBody && cx.priorityActions) {
            cxActionsBody.innerHTML = cx.priorityActions.map(a => `
                <tr>
                    <td><span class="badge badge-${a.priority === 1 ? 'danger' : a.priority === 2 ? 'warning' : 'secondary'}">#${a.priority}</span></td>
                    <td><strong>${a.area}</strong></td>
                    <td>${a.action}</td>
                    <td class="text-success">${a.expectedROI}</td>
                    <td>${a.effort}</td>
                </tr>
            `).join('');
        }

        // Discount Benchmarking
        const discount = scorecard.discountBenchmark;
        document.getElementById('disc-our-avg').textContent = discount.ourMetrics.avgDiscount + '%';
        const marketAvg = discount.competitorBenchmarks.reduce((sum, c) => sum + c.avgDiscount, 0) / discount.competitorBenchmarks.length;
        document.getElementById('disc-market-avg').textContent = Math.round(marketAvg) + '%';
        document.getElementById('disc-gap').textContent = (discount.comparison.vsMarketAvg > 0 ? '+' : '') + discount.comparison.vsMarketAvg + '%';
        document.getElementById('disc-efficiency').textContent = discount.comparison.efficiency;

        // AI Recommendations
        const aiRecs = window.benchmarkingModule?.generateAIRecommendations();
        if (aiRecs) {
            document.getElementById('ai-critical').textContent = aiRecs.summary.critical;
            document.getElementById('ai-high').textContent = aiRecs.summary.high;
            document.getElementById('ai-total').textContent = aiRecs.summary.total;
            document.getElementById('ai-potential-roi').textContent = '₹' + Math.round(scorecard.ceoSummary.potentialROI / 1000) + 'K';

            const aiRecsBody = document.getElementById('aiRecsTableBody');
            if (aiRecsBody) {
                aiRecsBody.innerHTML = aiRecs.recommendations.map(r => `
                    <tr>
                        <td><strong>${r.sku}</strong></td>
                        <td>${r.product}</td>
                        <td><span class="badge badge-${r.type === 'PRICING' ? 'primary' : r.type === 'CX' ? 'info' : 'warning'}">${r.type}</span></td>
                        <td>${r.issueDetails}</td>
                        <td><strong>${r.recommendation}</strong></td>
                        <td class="text-success">${r.expectedImpact}</td>
                        <td><span class="badge badge-${r.priority === 'Critical' ? 'danger' : 'warning'}">${r.priority}</span></td>
                    </tr>
                `).join('');
            }
        }

        // Executive Action Summary
        updateActionSummary(scorecard, cx, competitor);
    }

    function updateActionSummary(scorecard, cx, competitor) {
        const actions = generateExecutiveActions(scorecard, cx, competitor);

        // Critical action
        if (actions.critical) {
            document.getElementById('action-critical-title').textContent = actions.critical.title;
            document.getElementById('action-critical-desc').textContent = actions.critical.description;
            document.getElementById('action-critical-impact').textContent = actions.critical.impact;
        }

        // High priority action
        if (actions.high) {
            document.getElementById('action-high-title').textContent = actions.high.title;
            document.getElementById('action-high-desc').textContent = actions.high.description;
            document.getElementById('action-high-impact').textContent = actions.high.impact;
        }

        // Medium priority action
        if (actions.medium) {
            document.getElementById('action-medium-title').textContent = actions.medium.title;
            document.getElementById('action-medium-desc').textContent = actions.medium.description;
            document.getElementById('action-medium-impact').textContent = actions.medium.impact;
        }

        // Total ROI
        document.getElementById('total-monthly-roi').textContent = '₹' + Math.round(actions.totalROI / 1000) + 'K';
    }

    function generateExecutiveActions(scorecard, cx, competitor) {
        const actions = { critical: null, high: null, medium: null, totalROI: 0 };

        // Determine critical action based on lowest score
        const scores = scorecard.scores;
        const pricing = scorecard.pricingBenchmark;

        // Critical: Focus on the biggest gap
        if (scores.operational < 50) {
            actions.critical = {
                title: `Fix Delivery Gap vs ${selectedCompetitor}`,
                description: `Our delivery is ${Math.abs(competitor?.deliveryGap || 1.3)} days slower. Implement regional fulfillment centers or 3PL optimization.`,
                impact: '+₹3L/month from reduced cart abandonment'
            };
            actions.totalROI += 300000;
        } else if (scores.customerExperience < 60) {
            actions.critical = {
                title: 'Reduce Returns Rate',
                description: `Returns ${Math.round(cx.ourMetrics.returnRate)}% vs ${competitor?.returnRate || 12}% industry. Implement AI size recommendation.`,
                impact: '+₹2.5L/month margin recovery'
            };
            actions.totalROI += 250000;
        } else if (pricing.summary.overpricedPercent > 30) {
            actions.critical = {
                title: 'Reprice Overpriced SKUs',
                description: `${pricing.summary.overpriced} products priced above market. Reduce by 8-12% to boost conversion.`,
                impact: '+₹2L/month revenue lift'
            };
            actions.totalROI += 200000;
        } else {
            actions.critical = {
                title: 'Improve Product Ratings',
                description: `Rating ${cx.ourMetrics.avgRating} vs ${competitor?.avgRating || 4.3} benchmark. Focus on quality audits.`,
                impact: '+15% conversion on improved SKUs'
            };
            actions.totalROI += 150000;
        }

        // High priority: Customer experience
        if (cx.ourMetrics.nps < 40) {
            actions.high = {
                title: 'Launch NPS Improvement Program',
                description: 'NPS 35 vs 45 benchmark. Implement post-delivery feedback loop + loyalty program.',
                impact: '+8% repeat purchase rate'
            };
            actions.totalROI += 180000;
        } else {
            actions.high = {
                title: 'Optimize Discount Strategy',
                description: scorecard.discountBenchmark.comparison.efficiency === 'Over-discounting'
                    ? 'Reduce discount depth by 5-8% without impacting conversion'
                    : 'Maintain current discount levels, focus on targeting',
                impact: '+₹1.5L/month margin'
            };
            actions.totalROI += 150000;
        }

        // Medium priority: Growth opportunity
        actions.medium = {
            title: 'Expand Value Segment Assortment',
            description: 'Under-represented in ₹500-999 high-demand price band. Add 40+ products.',
            impact: '+12% category revenue'
        };
        actions.totalROI += 100000;

        return actions;
    }

    function updateGapIndicator(elementId, gap, higherIsBetter) {
        const el = document.getElementById(elementId);
        if (!el) return;

        const isPositive = higherIsBetter ? gap >= 0 : gap >= 0;
        el.className = `gap-indicator ${isPositive ? 'positive' : 'negative'}`;
        el.textContent = `${gap >= 0 ? '+' : ''}${gap} ${isPositive ? '✓ Ahead' : '⚠ Behind'}`;
    }

    // Simulator UI
    function updateSimulatorUI() {
        // Pre-populate with sample scenarios
    }

    function runSimulation() {
        const productId = parseInt(document.getElementById('simProductId')?.value || 1);
        const priceChange = parseFloat(document.getElementById('simPriceChange')?.value || 0);

        const result = window.simulatorModule?.simulatePriceChange(productId, priceChange);
        if (!result) {
            showToast('Invalid product ID', 'warning');
            return;
        }

        const container = document.getElementById('simulationResults');
        if (!container) return;

        container.innerHTML = `
            <div class="sim-result-card">
                <h4>${result.productName}</h4>
                <div class="sim-grid">
                    <div class="sim-item">
                        <span class="label">Current Price</span>
                        <span class="value">₹${result.scenario.currentPrice}</span>
                    </div>
                    <div class="sim-item">
                        <span class="label">New Price</span>
                        <span class="value">₹${result.scenario.newPrice}</span>
                    </div>
                    <div class="sim-item">
                        <span class="label">Revenue Change</span>
                        <span class="value ${result.impact.revenueChange >= 0 ? 'text-success' : 'text-danger'}">
                            ${result.impact.revenueChangePercent >= 0 ? '+' : ''}${result.impact.revenueChangePercent}%
                        </span>
                    </div>
                    <div class="sim-item">
                        <span class="label">Profit Change</span>
                        <span class="value ${result.impact.profitChange >= 0 ? 'text-success' : 'text-danger'}">
                            ${result.impact.profitChange >= 0 ? '+' : ''}₹${result.impact.profitChange.toLocaleString()}
                        </span>
                    </div>
                    <div class="sim-item">
                        <span class="label">Demand Change</span>
                        <span class="value">${result.impact.quantityChangePercent}%</span>
                    </div>
                    <div class="sim-item">
                        <span class="label">Recommendation</span>
                        <span class="value">${result.recommendation.status}</span>
                    </div>
                </div>
            </div>
        `;
    }

    // Recommendations
    function updateRecommendations() {
        const container = document.getElementById('aiRecommendations');
        if (!container) return;

        const products = window.uniqloData?.getProducts() || [];
        const customers = window.uniqloData?.getCustomers() || [];
        const inventory = window.uniqloData?.getInventory() || [];

        const lowStock = inventory.filter(i => i.stockStatus === 'Critical').length;
        const atRisk = customers.filter(c => c.churnRisk > 0.5).length;
        const highDemand = products.filter(p => p.velocity === 'high').length;

        const recommendations = [
            {
                icon: '💰',
                type: 'Pricing',
                title: 'Margin Recovery Opportunity',
                desc: `${highDemand} high-demand products can support 5-10% price increase`,
                impact: '+₹2.5L potential profit'
            },
            {
                icon: '📦',
                type: 'Inventory',
                title: 'Critical Stock Alert',
                desc: `${lowStock} products at critical stock levels across warehouses`,
                impact: 'Prevent ₹8L lost sales'
            },
            {
                icon: '👥',
                type: 'Customer',
                title: 'Retention Campaign Needed',
                desc: `${atRisk} customers at high churn risk - ₹${Math.round(atRisk * 5000).toLocaleString()} CLV at stake`,
                impact: 'Save ₹' + Math.round(atRisk * 3000).toLocaleString() + ' CLV'
            },
            {
                icon: '🎯',
                type: 'Competition',
                title: 'Competitive Pricing Alert',
                desc: 'Bewakoof undercutting on 35% of comparable products',
                impact: 'Review pricing strategy'
            }
        ];

        container.innerHTML = recommendations.map(r => `
            <div class="recommendation-card">
                <div class="rec-icon">${r.icon}</div>
                <div class="rec-content">
                    <span class="rec-type">${r.type}</span>
                    <h4>${r.title}</h4>
                    <p>${r.desc}</p>
                    <span class="rec-impact">${r.impact}</span>
                </div>
            </div>
        `).join('');
    }

    // Export Functions
    function exportPricingData() {
        const results = window.advancedPricingModule?.getOptimizationResults() || [];
        if (!results.length) {
            showToast('No optimization data to export', 'warning');
            return;
        }

        const csv = [
            'SKU,Product,Category,Current Price,Recommended Price,Change %,Confidence,Profit Impact',
            ...results.map(r =>
                `${r.sku},"${r.name}",${r.category},${r.currentPrice},${r.recommendedPrice},${r.priceChange},${r.confidence},${r.impact.profitChange}`
            )
        ].join('\n');

        downloadFile(csv, 'uniqlo_pricing_recommendations.csv', 'text/csv');
        showToast('Pricing data exported!', 'success');
    }

    function exportFullReport() {
        const summary = window.uniqloData?.getDataSummary() || {};
        const report = {
            generatedAt: new Date().toISOString(),
            dataSummary: summary,
            kpis: window.uniqloData?.getKPIs(),
            pricingResults: window.advancedPricingModule?.getOptimizationResults()?.slice(0, 20),
            tqmDashboard: window.tqmModule?.getQualityDashboard()
        };

        downloadFile(JSON.stringify(report, null, 2), 'uniqlo_ai_report.json', 'application/json');
        showToast('Full report exported!', 'success');
    }

    function downloadFile(content, filename, type) {
        const blob = new Blob([content], { type });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
    }

    // Utilities
    function updateDateTime() {
        const el = document.getElementById('currentDate');
        if (el) {
            el.textContent = new Date().toLocaleDateString('en-IN', {
                weekday: 'short',
                day: 'numeric',
                month: 'short',
                year: 'numeric'
            });
        }
    }

    function showToast(message, type = 'info') {
        const container = document.getElementById('toastContainer') || createToastContainer();
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.innerHTML = `
            <span class="toast-icon">${type === 'success' ? '✓' : type === 'warning' ? '⚠' : type === 'error' ? '✕' : 'ℹ'}</span>
            <span class="toast-message">${message}</span>
        `;
        container.appendChild(toast);

        setTimeout(() => toast.classList.add('show'), 10);
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, 4000);
    }

    function createToastContainer() {
        const container = document.createElement('div');
        container.id = 'toastContainer';
        container.className = 'toast-container';
        document.body.appendChild(container);
        return container;
    }

    // Explainability Modal
    window.showExplainability = function (productId) {
        const results = window.advancedPricingModule?.getOptimizationResults() || [];
        const product = results.find(r => r.productId === productId);
        if (!product) return;

        const modal = document.getElementById('explainModal');
        const content = document.getElementById('explainContent');

        if (content) {
            content.innerHTML = `
                <h3>${product.name}</h3>
                <p><strong>Strategy:</strong> ${product.explainability.strategy}</p>
                <h4>Key Factors:</h4>
                <ul>
                    ${product.explainability.reasoning.map(r => `<li>${r}</li>`).join('')}
                </ul>
                <h4>Feature Contributions:</h4>
                <div class="factor-bars">
                    ${product.explainability.topFactors.map(f => `
                        <div class="factor-bar">
                            <span class="factor-name">${f.factor}</span>
                            <div class="factor-fill" style="width: ${Math.min(f.impact * 5, 100)}%"></div>
                            <span class="factor-value">${f.impact.toFixed(1)}%</span>
                        </div>
                    `).join('')}
                </div>
            `;
        }

        if (modal) modal.classList.add('show');
    };

    window.closeModal = function () {
        document.getElementById('explainModal')?.classList.remove('show');
    };

    // Public API
    return {
        init,
        loadData,
        showModule,
        runPriceOptimization,
        showToast,
        clearFilters,
        isDataLoaded: () => dataLoaded
    };
})();

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', () => {
    UniqloApp.init();
});

window.uniqloApp = UniqloApp;
