/* =====================================================
   UNIQLO Charts Module - Enhanced Visualizations
   Chart.js configurations for all dashboard modules
   ===================================================== */

const UniqloChartsModule = (function () {
    let charts = {};

    // Color palette - UNIQLO Brand Colors
    const colors = {
        primary: '#ED1D24', // UNIQLO RED
        primaryLight: '#ff4d4d',
        secondary: '#000000', // Black
        success: '#10b981',
        warning: '#f59e0b',
        danger: '#ED1D24',
        info: '#3b82f6',
        gray: '#6b7280',
        pink: '#ec4899',
        teal: '#14b8a6',
        orange: '#f97316',
        indigo: '#4f46e5'
    };

    const colorArray = [colors.primary, colors.success, colors.warning, colors.info, colors.pink, colors.teal, colors.orange, colors.secondary];

    // Common chart options
    const commonOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                labels: {
                    color: '#a0a0b0',
                    font: { family: 'Inter', size: 11 }
                }
            },
            tooltip: {
                backgroundColor: '#1a1a25',
                titleColor: '#fff',
                bodyColor: '#a0a0b0',
                borderColor: 'rgba(255,255,255,0.1)',
                borderWidth: 1,
                padding: 12,
                cornerRadius: 8
            }
        },
        scales: {
            x: {
                grid: { color: 'rgba(255,255,255,0.05)' },
                ticks: { color: '#6b6b7b', font: { family: 'Inter', size: 10 } }
            },
            y: {
                grid: { color: 'rgba(255,255,255,0.05)' },
                ticks: { color: '#6b6b7b', font: { family: 'Inter', size: 10 } }
            }
        }
    };

    // ============== EXECUTIVE DASHBOARD CHARTS ==============
    function initExecutiveCharts() {
        initRevenueChart();
        initCategoryChart();
        initSegmentChart();
        initConversionFunnel();
    }

    function initRevenueChart() {
        const ctx = document.getElementById('revenueChart')?.getContext('2d');
        if (!ctx) return;

        const salesByDate = window.uniqloData?.getSalesByDate(30) || {};
        const labels = Object.keys(salesByDate).slice(-15);
        const revenues = labels.map(l => salesByDate[l]?.revenue || 0);
        const profits = labels.map(l => salesByDate[l]?.profit || 0);

        if (charts.revenue) charts.revenue.destroy();

        charts.revenue = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels.length ? labels : ['No Data'],
                datasets: [
                    {
                        label: 'Revenue',
                        data: revenues,
                        borderColor: colors.primary,
                        backgroundColor: 'rgba(99, 102, 241, 0.1)',
                        borderWidth: 2,
                        fill: true,
                        tension: 0.4,
                        pointRadius: 0
                    },
                    {
                        label: 'Profit',
                        data: profits,
                        borderColor: colors.success,
                        backgroundColor: 'rgba(16, 185, 129, 0.1)',
                        borderWidth: 2,
                        fill: true,
                        tension: 0.4,
                        pointRadius: 0
                    }
                ]
            },
            options: {
                ...commonOptions,
                plugins: {
                    ...commonOptions.plugins,
                    legend: { position: 'top', align: 'end' }
                },
                scales: {
                    ...commonOptions.scales,
                    y: {
                        ...commonOptions.scales.y,
                        ticks: {
                            ...commonOptions.scales.y.ticks,
                            callback: (v) => '₹' + (v / 1000).toFixed(0) + 'k'
                        }
                    }
                }
            }
        });
    }

    function initCategoryChart() {
        const ctx = document.getElementById('categoryChart')?.getContext('2d');
        if (!ctx) return;

        const categories = window.uniqloData?.getCategoryPerformance() || {};
        const labels = Object.keys(categories);
        const revenues = labels.map(l => categories[l].revenue);

        if (charts.category) charts.category.destroy();

        charts.category = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels.length ? labels : ['No Data'],
                datasets: [{
                    label: 'Revenue',
                    data: revenues,
                    backgroundColor: colorArray.slice(0, labels.length),
                    borderRadius: 6
                }]
            },
            options: {
                ...commonOptions,
                plugins: { ...commonOptions.plugins, legend: { display: false } },
                scales: {
                    ...commonOptions.scales,
                    y: {
                        ...commonOptions.scales.y,
                        ticks: {
                            ...commonOptions.scales.y.ticks,
                            callback: (v) => '₹' + (v / 1000).toFixed(0) + 'k'
                        }
                    }
                }
            }
        });
    }

    function initSegmentChart() {
        const ctx = document.getElementById('segmentChart')?.getContext('2d');
        if (!ctx) return;

        const segments = window.uniqloData?.getCustomerSegments() || {};
        const labels = Object.keys(segments);
        const data = Object.values(segments);

        if (charts.segment) charts.segment.destroy();

        charts.segment = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: labels.length ? labels : ['No Data'],
                datasets: [{
                    data: data.length ? data : [1],
                    backgroundColor: colorArray,
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '65%',
                plugins: {
                    legend: {
                        position: 'right',
                        labels: { color: '#a0a0b0', font: { size: 11 }, padding: 12 }
                    }
                }
            }
        });
    }

    function initConversionFunnel() {
        const container = document.getElementById('funnelChart');
        if (!container) return;

        const webData = window.uniqloData?.getWebAnalytics()?.[0] || {};
        const funnelData = [
            { label: 'Sessions', value: webData.sessions || 10000, color: colors.primary },
            { label: 'Product Views', value: webData.productViews || 6500, color: colors.info },
            { label: 'Add to Cart', value: webData.addToCart || 2100, color: colors.warning },
            { label: 'Checkout', value: webData.checkoutStarted || 1200, color: colors.secondary },
            { label: 'Purchase', value: webData.purchases || 850, color: colors.success }
        ];

        const maxValue = funnelData[0].value;
        container.innerHTML = funnelData.map((step, idx) => {
            const width = (step.value / maxValue * 100);
            const rate = idx > 0 ? ((step.value / funnelData[idx - 1].value) * 100).toFixed(0) : 100;
            return `
                <div class="funnel-step">
                    <div class="funnel-label">${step.label}</div>
                    <div class="funnel-bar-wrap">
                        <div class="funnel-bar" style="width: ${width}%; background: ${step.color}">
                            ${step.value.toLocaleString()}
                        </div>
                    </div>
                    <div class="funnel-rate">${rate}%</div>
                </div>
            `;
        }).join('');
    }

    // ============== PRICING MODULE CHARTS ==============
    function initPricingCharts() {
        initPriceOptimizationChart();
        initCompetitorChart();
        initElasticityChart();
    }

    function initPriceOptimizationChart() {
        const ctx = document.getElementById('priceOptChart')?.getContext('2d');
        if (!ctx) return;

        const results = window.advancedPricingModule?.getOptimizationResults() || [];
        const topProducts = results.slice(0, 12);

        if (charts.priceOpt) charts.priceOpt.destroy();

        charts.priceOpt = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: topProducts.map(p => p.name?.substring(0, 15) + '...'),
                datasets: [
                    {
                        label: 'Current',
                        data: topProducts.map(p => p.currentPrice),
                        backgroundColor: 'rgba(107, 114, 128, 0.6)',
                        borderRadius: 4
                    },
                    {
                        label: 'Recommended',
                        data: topProducts.map(p => p.recommendedPrice),
                        backgroundColor: 'rgba(99, 102, 241, 0.8)',
                        borderRadius: 4
                    }
                ]
            },
            options: {
                ...commonOptions,
                indexAxis: 'y',
                plugins: { ...commonOptions.plugins, legend: { position: 'top' } },
                scales: {
                    x: {
                        ...commonOptions.scales.x,
                        ticks: { callback: (v) => '₹' + v }
                    }
                }
            }
        });
    }

    function initCompetitorChart() {
        const ctx = document.getElementById('competitorChart')?.getContext('2d');
        if (!ctx) return;

        const analysis = window.advancedPricingModule?.analyzeCompetitors() || {};
        const competitors = analysis.competitorSummary || [];

        if (charts.competitor) charts.competitor.destroy();

        charts.competitor = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: competitors.map(c => c.competitor),
                datasets: [
                    {
                        label: 'Cheaper %',
                        data: competitors.map(c => c.cheaperPercent),
                        backgroundColor: colors.success
                    },
                    {
                        label: 'Same %',
                        data: competitors.map(c => 100 - c.cheaperPercent - c.pricierPercent),
                        backgroundColor: colors.gray
                    },
                    {
                        label: 'Pricier %',
                        data: competitors.map(c => c.pricierPercent),
                        backgroundColor: colors.danger
                    }
                ]
            },
            options: {
                ...commonOptions,
                plugins: { ...commonOptions.plugins, legend: { position: 'top' } },
                scales: {
                    ...commonOptions.scales,
                    x: { stacked: true, ...commonOptions.scales.x },
                    y: { stacked: true, max: 100, ...commonOptions.scales.y }
                }
            }
        });
    }

    function initElasticityChart() {
        const ctx = document.getElementById('elasticityChart')?.getContext('2d');
        if (!ctx) return;

        const products = window.uniqloData?.getProducts()?.slice(0, 20) || [];

        if (charts.elasticity) charts.elasticity.destroy();

        charts.elasticity = new Chart(ctx, {
            type: 'scatter',
            data: {
                datasets: [{
                    label: 'Products',
                    data: products.map(p => ({ x: p.sellingPrice, y: p.elasticity, name: p.name })),
                    backgroundColor: colors.primary,
                    pointRadius: 6
                }]
            },
            options: {
                ...commonOptions,
                plugins: {
                    ...commonOptions.plugins,
                    tooltip: {
                        callbacks: {
                            label: (ctx) => `${ctx.raw.name}: ₹${ctx.raw.x}, Elasticity: ${ctx.raw.y}`
                        }
                    }
                },
                scales: {
                    x: { ...commonOptions.scales.x, title: { display: true, text: 'Price (₹)', color: '#6b6b7b' } },
                    y: { ...commonOptions.scales.y, title: { display: true, text: 'Elasticity', color: '#6b6b7b' } }
                }
            }
        });
    }

    // ============== FORECASTING MODULE CHARTS ==============
    function initForecastingCharts(productId = null) {
        initDemandForecastChart(productId);
        initSeasonalityChart(productId);
        initTrendChart(productId);
    }

    function initDemandForecastChart(productId = null) {
        const ctx = document.getElementById('demandForecastChart')?.getContext('2d');
        if (!ctx) return;

        const products = window.uniqloData?.getProducts() || [];

        // Find the specific product or use first one as fallback
        let targetProduct = null;
        if (productId) {
            targetProduct = products.find(p => p.productId === productId);
        }
        if (!targetProduct && products.length > 0) {
            targetProduct = products[0];
        }

        if (!targetProduct) return;

        const forecast = window.forecastingModule?.forecastDemand(targetProduct.productId, 30);
        if (!forecast) return;

        if (charts.demandForecast) charts.demandForecast.destroy();

        // Update chart title to show product name
        const chartHeader = document.querySelector('#module-forecasting .chart-card.large .chart-header h3');
        if (chartHeader && productId) {
            chartHeader.textContent = `30-Day Forecast: ${targetProduct.name?.substring(0, 30)}...`;
        } else if (chartHeader) {
            chartHeader.textContent = '30-Day Demand Forecast';
        }

        charts.demandForecast = new Chart(ctx, {
            type: 'line',
            data: {
                labels: forecast.forecast.map(f => f.date.substring(5)),
                datasets: [
                    {
                        label: 'Predicted',
                        data: forecast.forecast.map(f => f.predicted),
                        borderColor: colors.primary,
                        borderWidth: 2,
                        fill: false,
                        tension: 0.4
                    },
                    {
                        label: 'Upper Bound',
                        data: forecast.forecast.map(f => f.upperBound),
                        borderColor: 'rgba(99, 102, 241, 0.3)',
                        borderWidth: 1,
                        fill: '+1',
                        backgroundColor: 'rgba(99, 102, 241, 0.1)',
                        tension: 0.4
                    },
                    {
                        label: 'Lower Bound',
                        data: forecast.forecast.map(f => f.lowerBound),
                        borderColor: 'rgba(99, 102, 241, 0.3)',
                        borderWidth: 1,
                        tension: 0.4
                    }
                ]
            },
            options: {
                ...commonOptions,
                plugins: {
                    ...commonOptions.plugins,
                    legend: { display: true, position: 'top' }
                }
            }
        });
    }

    function initSeasonalityChart() {
        const ctx = document.getElementById('seasonalityChart')?.getContext('2d');
        if (!ctx) return;

        const seasonality = window.forecastingModule?.analyzeSeasonality();
        if (!seasonality) return;

        if (charts.seasonality) charts.seasonality.destroy();

        charts.seasonality = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: seasonality.monthly.map(m => m.month),
                datasets: [{
                    label: 'Seasonal Index',
                    data: seasonality.monthly.map(m => m.seasonalIndex),
                    backgroundColor: seasonality.monthly.map(m =>
                        m.level === 'Peak' ? colors.success : m.level === 'Low' ? colors.danger : colors.primary
                    ),
                    borderRadius: 4
                }]
            },
            options: {
                ...commonOptions,
                plugins: { ...commonOptions.plugins, legend: { display: false } },
                scales: {
                    ...commonOptions.scales,
                    y: { ...commonOptions.scales.y, min: 0, max: 2 }
                }
            }
        });
    }

    function initTrendChart() {
        const ctx = document.getElementById('trendChart')?.getContext('2d');
        if (!ctx) return;

        const trends = window.forecastingModule?.analyzeTrends() || [];

        if (charts.trend) charts.trend.destroy();

        charts.trend = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: trends.map(t => t.category),
                datasets: [{
                    label: 'Week-over-Week Growth %',
                    data: trends.map(t => t.growthPercent),
                    backgroundColor: trends.map(t => t.growthPercent >= 0 ? colors.success : colors.danger),
                    borderRadius: 4
                }]
            },
            options: {
                ...commonOptions,
                indexAxis: 'y',
                plugins: { ...commonOptions.plugins, legend: { display: false } }
            }
        });
    }

    // ============== TQM MODULE CHARTS ==============
    function initTQMCharts() {
        initSupplierChart();
        initDefectParetoChart();
        initSPCChart();
    }

    function initSupplierChart() {
        const ctx = document.getElementById('supplierChart')?.getContext('2d');
        if (!ctx) return;

        const scores = window.tqmModule?.calculateSupplierScores() || [];

        if (charts.supplier) charts.supplier.destroy();

        charts.supplier = new Chart(ctx, {
            type: 'radar',
            data: {
                labels: ['Quality', 'Delivery', 'Cost', 'Inspection'],
                datasets: scores.slice(0, 4).map((s, i) => ({
                    label: s.supplierName,
                    data: [s.scores.quality, s.scores.delivery, s.scores.cost, s.scores.inspection],
                    borderColor: colorArray[i],
                    backgroundColor: colorArray[i].replace(')', ', 0.1)').replace('rgb', 'rgba'),
                    borderWidth: 2
                }))
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { position: 'right', labels: { color: '#a0a0b0' } } },
                scales: {
                    r: {
                        grid: { color: 'rgba(255,255,255,0.1)' },
                        pointLabels: { color: '#a0a0b0' },
                        ticks: { display: false },
                        min: 0,
                        max: 100
                    }
                }
            }
        });
    }

    function initDefectParetoChart() {
        const ctx = document.getElementById('paretoChart')?.getContext('2d');
        if (!ctx) return;

        const defects = window.tqmModule?.analyzeDefects() || {};
        const pareto = defects.paretoChart || [];

        if (charts.pareto) charts.pareto.destroy();

        charts.pareto = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: pareto.map(p => p.label?.substring(0, 15) + '...'),
                datasets: [
                    {
                        type: 'bar',
                        label: 'Count',
                        data: pareto.map(p => p.count),
                        backgroundColor: colors.primary,
                        borderRadius: 4,
                        yAxisID: 'y'
                    },
                    {
                        type: 'line',
                        label: 'Cumulative %',
                        data: pareto.map(p => p.cumulativePercent),
                        borderColor: colors.danger,
                        borderWidth: 2,
                        pointRadius: 4,
                        yAxisID: 'y1'
                    }
                ]
            },
            options: {
                ...commonOptions,
                plugins: { ...commonOptions.plugins, legend: { position: 'top' } },
                scales: {
                    x: commonOptions.scales.x,
                    y: { ...commonOptions.scales.y, position: 'left' },
                    y1: {
                        ...commonOptions.scales.y,
                        position: 'right',
                        max: 100,
                        grid: { display: false },
                        ticks: { callback: (v) => v + '%' }
                    }
                }
            }
        });
    }

    function initSPCChart() {
        const ctx = document.getElementById('spcChart')?.getContext('2d');
        if (!ctx) return;

        const spc = window.tqmModule?.calculateSPCMetrics() || {};
        const data = spc.dataPoints || [];

        if (charts.spc) charts.spc.destroy();

        charts.spc = new Chart(ctx, {
            type: 'line',
            data: {
                labels: data.map((d, i) => i + 1),
                datasets: [
                    {
                        label: 'Defect Rate',
                        data: data.map(d => d.value),
                        borderColor: colors.primary,
                        borderWidth: 2,
                        pointRadius: 3,
                        pointBackgroundColor: data.map(d => d.outOfControl ? colors.danger : colors.primary)
                    },
                    {
                        label: 'UCL',
                        data: data.map(() => spc.statistics?.UCL || 0),
                        borderColor: colors.danger,
                        borderWidth: 1,
                        borderDash: [5, 5],
                        pointRadius: 0
                    },
                    {
                        label: 'Mean',
                        data: data.map(() => spc.statistics?.mean || 0),
                        borderColor: colors.success,
                        borderWidth: 1,
                        pointRadius: 0
                    },
                    {
                        label: 'LCL',
                        data: data.map(() => spc.statistics?.LCL || 0),
                        borderColor: colors.danger,
                        borderWidth: 1,
                        borderDash: [5, 5],
                        pointRadius: 0
                    }
                ]
            },
            options: {
                ...commonOptions,
                plugins: { ...commonOptions.plugins, legend: { position: 'top' } }
            }
        });
    }

    // ============== CLTV MODULE CHARTS ==============
    function initCLTVCharts() {
        initCLTVDistributionChart();
        initChurnRiskChart();
        initCohortChart();
    }

    function initCLTVDistributionChart() {
        const ctx = document.getElementById('cltvChart')?.getContext('2d');
        if (!ctx) return;

        const dist = window.cltvModule?.getCLTVDistribution() || {};
        const tiers = dist.distribution || {};

        if (charts.cltv) charts.cltv.destroy();

        charts.cltv = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: Object.keys(tiers),
                datasets: [{
                    data: Object.values(tiers).map(t => t.count),
                    backgroundColor: [colors.primary, colors.warning, colors.info, colors.gray],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '60%',
                plugins: {
                    legend: { position: 'right', labels: { color: '#a0a0b0' } }
                }
            }
        });
    }

    function initChurnRiskChart() {
        const ctx = document.getElementById('churnChart')?.getContext('2d');
        if (!ctx) return;

        const atRisk = window.cltvModule?.getAtRiskCustomers(0.3) || {};
        const customers = atRisk.customers || [];

        if (charts.churn) charts.churn.destroy();

        const riskBuckets = {
            'Low (30-50%)': customers.filter(c => c.churnProbability >= 30 && c.churnProbability < 50).length,
            'Medium (50-70%)': customers.filter(c => c.churnProbability >= 50 && c.churnProbability < 70).length,
            'High (70%+)': customers.filter(c => c.churnProbability >= 70).length
        };

        charts.churn = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: Object.keys(riskBuckets),
                datasets: [{
                    data: Object.values(riskBuckets),
                    backgroundColor: [colors.warning, colors.orange, colors.danger],
                    borderRadius: 6
                }]
            },
            options: {
                ...commonOptions,
                plugins: { ...commonOptions.plugins, legend: { display: false } }
            }
        });
    }

    function initCohortChart() {
        const ctx = document.getElementById('cohortChart')?.getContext('2d');
        if (!ctx) return;

        const cohorts = window.cltvModule?.getCohortAnalysis() || [];

        if (charts.cohort) charts.cohort.destroy();

        charts.cohort = new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['M0', 'M1', 'M2', 'M3', 'M4', 'M5', 'M6'],
                datasets: cohorts.slice(0, 4).map((cohort, i) => ({
                    label: cohort.month,
                    data: Object.values(cohort.retention).map(r => r.rate),
                    borderColor: colorArray[i],
                    borderWidth: 2,
                    tension: 0.4
                }))
            },
            options: {
                ...commonOptions,
                plugins: { ...commonOptions.plugins, legend: { position: 'top' } },
                scales: {
                    ...commonOptions.scales,
                    y: {
                        ...commonOptions.scales.y,
                        max: 100,
                        ticks: { callback: (v) => v + '%' }
                    }
                }
            }
        });
    }

    // ============== BENCHMARKING MODULE CHARTS ==============
    function initBenchmarkingCharts() {
        initBenchmarkRadarChart();
        initPriceHeatmapChart();
        initCXComparisonChart();
        initDiscountCompareChart();
        initDiscountDepthChart();
    }

    function initBenchmarkRadarChart() {
        const ctx = document.getElementById('benchmarkRadarChart')?.getContext('2d');
        if (!ctx) return;

        const scorecard = window.benchmarkingModule?.getCompetitiveScorecard();
        if (!scorecard) return;

        if (charts.benchmarkRadar) charts.benchmarkRadar.destroy();

        // Normalize metrics for radar
        const ourMetrics = scorecard.cxBenchmark.ourMetrics;
        const competitors = scorecard.competitors;

        charts.benchmarkRadar = new Chart(ctx, {
            type: 'radar',
            data: {
                labels: ['Rating', 'Returns', 'Delivery', 'NPS', 'Conversion'],
                datasets: [
                    {
                        label: 'UNIQLO',
                        data: [
                            ourMetrics.avgRating * 20,
                            100 - ourMetrics.returnRate * 3,
                            100 - ourMetrics.avgDeliveryDays * 10,
                            ourMetrics.nps + 50,
                            ourMetrics.conversionRate * 20
                        ],
                        borderColor: colors.primary,
                        backgroundColor: 'rgba(99, 102, 241, 0.2)',
                        borderWidth: 2
                    },
                    {
                        label: 'Bewakoof',
                        data: [
                            competitors.Bewakoof.avgRating * 20,
                            100 - competitors.Bewakoof.returnRate * 3,
                            100 - competitors.Bewakoof.deliveryDays * 10,
                            competitors.Bewakoof.nps + 50,
                            competitors.Bewakoof.conversionRate * 20
                        ],
                        borderColor: colors.success,
                        backgroundColor: 'rgba(16, 185, 129, 0.1)',
                        borderWidth: 2
                    },
                    {
                        label: 'The Souled Store',
                        data: [
                            competitors['The Souled Store'].avgRating * 20,
                            100 - competitors['The Souled Store'].returnRate * 3,
                            100 - competitors['The Souled Store'].deliveryDays * 10,
                            competitors['The Souled Store'].nps + 50,
                            competitors['The Souled Store'].conversionRate * 20
                        ],
                        borderColor: colors.warning,
                        backgroundColor: 'rgba(245, 158, 11, 0.1)',
                        borderWidth: 2
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { position: 'top', labels: { color: '#a0a0b0' } } },
                scales: {
                    r: {
                        grid: { color: 'rgba(255,255,255,0.1)' },
                        pointLabels: { color: '#a0a0b0', font: { size: 11 } },
                        ticks: { display: false },
                        min: 0,
                        max: 100
                    }
                }
            }
        });
    }

    function initPriceHeatmapChart() {
        const ctx = document.getElementById('priceHeatmapChart')?.getContext('2d');
        if (!ctx) return;

        const pricing = window.benchmarkingModule?.analyzePricingBenchmark();
        if (!pricing) return;

        if (charts.priceHeatmap) charts.priceHeatmap.destroy();

        // Group by category
        const byCategory = pricing.products.reduce((acc, p) => {
            if (!acc[p.category]) acc[p.category] = { overpriced: 0, competitive: 0, underpriced: 0 };
            if (p.pricePosition === 'Overpriced' || p.pricePosition === 'Slightly High') acc[p.category].overpriced++;
            else if (p.pricePosition === 'Underpriced' || p.pricePosition === 'Value Leader') acc[p.category].underpriced++;
            else acc[p.category].competitive++;
            return acc;
        }, {});

        const categories = Object.keys(byCategory);

        charts.priceHeatmap = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: categories,
                datasets: [
                    {
                        label: 'Overpriced',
                        data: categories.map(c => byCategory[c].overpriced),
                        backgroundColor: colors.danger
                    },
                    {
                        label: 'Competitive',
                        data: categories.map(c => byCategory[c].competitive),
                        backgroundColor: colors.success
                    },
                    {
                        label: 'Underpriced',
                        data: categories.map(c => byCategory[c].underpriced),
                        backgroundColor: colors.info
                    }
                ]
            },
            options: {
                ...commonOptions,
                plugins: { ...commonOptions.plugins, legend: { position: 'top' } },
                scales: {
                    x: { stacked: true, ...commonOptions.scales.x },
                    y: { stacked: true, ...commonOptions.scales.y }
                }
            }
        });
    }

    function initCXComparisonChart() {
        const ctx = document.getElementById('cxComparisonChart')?.getContext('2d');
        if (!ctx) return;

        const cx = window.benchmarkingModule?.analyzeCXBenchmark();
        if (!cx) return;

        if (charts.cxComparison) charts.cxComparison.destroy();

        const labels = ['Koovs', ...cx.competitorComparison.map(c => c.competitor)];

        charts.cxComparison = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['Rating', 'Return Rate', 'Delivery Days', 'NPS'],
                datasets: [
                    {
                        label: 'UNIQLO',
                        data: [cx.ourMetrics.avgRating, cx.ourMetrics.returnRate, cx.ourMetrics.avgDeliveryDays, cx.ourMetrics.nps],
                        backgroundColor: colors.primary,
                        borderRadius: 4
                    },
                    ...cx.competitorComparison.slice(0, 3).map((c, i) => ({
                        label: c.competitor,
                        data: [c.avgRating + c.ratingGap, c.returnRate - c.returnGap, c.deliveryDays - c.deliveryGap, c.nps - c.npsGap],
                        backgroundColor: colorArray[i + 1],
                        borderRadius: 4
                    }))
                ]
            },
            options: {
                ...commonOptions,
                plugins: { ...commonOptions.plugins, legend: { position: 'top' } }
            }
        });
    }

    function initDiscountCompareChart() {
        const ctx = document.getElementById('discountCompareChart')?.getContext('2d');
        if (!ctx) return;

        const discount = window.benchmarkingModule?.analyzeDiscountBenchmark();
        if (!discount) return;

        if (charts.discountCompare) charts.discountCompare.destroy();

        const labels = ['UNIQLO', ...discount.competitorBenchmarks.map(c => c.competitor)];
        const data = [discount.ourMetrics.avgDiscount, ...discount.competitorBenchmarks.map(c => c.avgDiscount)];

        charts.discountCompare = new Chart(ctx, {
            type: 'bar',
            data: {
                labels,
                datasets: [{
                    label: 'Avg Discount %',
                    data,
                    backgroundColor: labels.map((l, i) => i === 0 ? colors.primary : colorArray[i]),
                    borderRadius: 6
                }]
            },
            options: {
                ...commonOptions,
                plugins: { ...commonOptions.plugins, legend: { display: false } },
                scales: {
                    ...commonOptions.scales,
                    y: { ...commonOptions.scales.y, max: 50, ticks: { callback: v => v + '%' } }
                }
            }
        });
    }

    function initDiscountDepthChart() {
        const ctx = document.getElementById('discountDepthChart')?.getContext('2d');
        if (!ctx) return;

        const discount = window.benchmarkingModule?.analyzeDiscountBenchmark();
        if (!discount) return;

        if (charts.discountDepth) charts.discountDepth.destroy();

        charts.discountDepth = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Heavy (>30%)', 'Moderate (10-30%)', 'Light (1-10%)', 'No Discount'],
                datasets: [{
                    data: [
                        discount.ourMetrics.heavyDiscount,
                        discount.ourMetrics.moderateDiscount,
                        discount.ourMetrics.lightDiscount,
                        100 - discount.ourMetrics.discountFrequency
                    ],
                    backgroundColor: [colors.danger, colors.warning, colors.success, colors.gray],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '60%',
                plugins: { legend: { position: 'right', labels: { color: '#a0a0b0' } } }
            }
        });
    }

    // ============== REFRESH ALL ==============
    function refreshAll() {
        initExecutiveCharts();
        initPricingCharts();
        initForecastingCharts();
        initTQMCharts();
        initCLTVCharts();
        initBenchmarkingCharts();
    }

    // Public API
    return {
        initExecutiveCharts,
        initPricingCharts,
        initForecastingCharts,
        initTQMCharts,
        initCLTVCharts,
        initBenchmarkingCharts,
        refreshAll,
        charts,
        colors
    };
})();

window.uniqloCharts = UniqloChartsModule;
