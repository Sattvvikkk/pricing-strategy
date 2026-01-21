/* =====================================================
   Charts Module - Chart.js Configurations
   ===================================================== */

const ChartsModule = (function () {
    // Chart instances storage
    let charts = {};

    // Color palette
    const colors = {
        primary: '#6366f1',
        primaryLight: '#818cf8',
        secondary: '#8b5cf6',
        success: '#10b981',
        warning: '#f59e0b',
        danger: '#ef4444',
        info: '#3b82f6',
        gray: '#6b7280'
    };

    // Gradient helpers
    function createGradient(ctx, color1, color2) {
        const gradient = ctx.createLinearGradient(0, 0, 0, 300);
        gradient.addColorStop(0, color1);
        gradient.addColorStop(1, color2);
        return gradient;
    }

    // Common chart options
    const commonOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                labels: {
                    color: '#a0a0b0',
                    font: {
                        family: 'Inter',
                        size: 12
                    }
                }
            },
            tooltip: {
                backgroundColor: '#1a1a25',
                titleColor: '#ffffff',
                bodyColor: '#a0a0b0',
                borderColor: 'rgba(255,255,255,0.1)',
                borderWidth: 1,
                cornerRadius: 8,
                padding: 12,
                titleFont: {
                    family: 'Inter',
                    size: 13,
                    weight: 600
                },
                bodyFont: {
                    family: 'Inter',
                    size: 12
                }
            }
        },
        scales: {
            x: {
                grid: {
                    color: 'rgba(255,255,255,0.05)'
                },
                ticks: {
                    color: '#6b6b7b',
                    font: {
                        family: 'Inter',
                        size: 11
                    }
                }
            },
            y: {
                grid: {
                    color: 'rgba(255,255,255,0.05)'
                },
                ticks: {
                    color: '#6b6b7b',
                    font: {
                        family: 'Inter',
                        size: 11
                    }
                }
            }
        }
    };

    // Initialize all dashboard charts
    function initDashboardCharts() {
        initRevenueChart();
        initSegmentChart();
        initCategoryChart();
        initOptimizationChart();
        initSentimentChart();
    }

    // Revenue & Pricing Trends Chart
    function initRevenueChart() {
        const ctx = document.getElementById('revenueChart')?.getContext('2d');
        if (!ctx) return;

        const salesData = window.dataModule.getSalesByDate(30);
        const labels = Object.keys(salesData).slice(-15);
        const revenues = labels.map(l => salesData[l]?.revenue || 0);
        const profits = labels.map(l => salesData[l]?.profit || 0);

        if (charts.revenue) charts.revenue.destroy();

        charts.revenue = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels.length ? labels : ['No Data'],
                datasets: [
                    {
                        label: 'Revenue',
                        data: revenues.length ? revenues : [0],
                        borderColor: colors.primary,
                        backgroundColor: 'rgba(99, 102, 241, 0.1)',
                        borderWidth: 3,
                        fill: true,
                        tension: 0.4,
                        pointRadius: 0,
                        pointHitRadius: 20
                    },
                    {
                        label: 'Profit',
                        data: profits.length ? profits : [0],
                        borderColor: colors.success,
                        backgroundColor: 'rgba(16, 185, 129, 0.1)',
                        borderWidth: 3,
                        fill: true,
                        tension: 0.4,
                        pointRadius: 0,
                        pointHitRadius: 20
                    }
                ]
            },
            options: {
                ...commonOptions,
                plugins: {
                    ...commonOptions.plugins,
                    legend: {
                        position: 'top',
                        align: 'end',
                        labels: {
                            ...commonOptions.plugins.legend.labels,
                            usePointStyle: true,
                            pointStyle: 'circle'
                        }
                    }
                },
                scales: {
                    ...commonOptions.scales,
                    y: {
                        ...commonOptions.scales.y,
                        ticks: {
                            ...commonOptions.scales.y.ticks,
                            callback: (value) => '$' + value.toLocaleString()
                        }
                    }
                }
            }
        });
    }

    // Customer Segments Doughnut Chart
    function initSegmentChart() {
        const ctx = document.getElementById('segmentChart')?.getContext('2d');
        if (!ctx) return;

        const segments = window.dataModule.getCustomerSegments();
        const labels = Object.keys(segments);
        const data = Object.values(segments);

        if (charts.segment) charts.segment.destroy();

        charts.segment = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: labels.length ? labels : ['No Data'],
                datasets: [{
                    data: data.length ? data : [1],
                    backgroundColor: [
                        colors.primary,
                        colors.success,
                        colors.info,
                        colors.warning,
                        colors.danger,
                        colors.gray
                    ],
                    borderWidth: 0,
                    hoverOffset: 10
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '65%',
                plugins: {
                    legend: {
                        position: 'right',
                        labels: {
                            color: '#a0a0b0',
                            font: {
                                family: 'Inter',
                                size: 12
                            },
                            padding: 15,
                            usePointStyle: true,
                            pointStyle: 'circle'
                        }
                    }
                }
            }
        });
    }

    // Category Performance Bar Chart
    function initCategoryChart() {
        const ctx = document.getElementById('categoryChart')?.getContext('2d');
        if (!ctx) return;

        const categories = window.dataModule.getCategoryPerformance();
        const labels = Object.keys(categories);
        const revenues = labels.map(l => categories[l].revenue);

        if (charts.category) charts.category.destroy();

        charts.category = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels.length ? labels : ['No Data'],
                datasets: [{
                    label: 'Revenue',
                    data: revenues.length ? revenues : [0],
                    backgroundColor: [
                        'rgba(99, 102, 241, 0.8)',
                        'rgba(139, 92, 246, 0.8)',
                        'rgba(16, 185, 129, 0.8)',
                        'rgba(59, 130, 246, 0.8)',
                        'rgba(245, 158, 11, 0.8)',
                        'rgba(236, 72, 153, 0.8)'
                    ],
                    borderRadius: 8,
                    borderSkipped: false
                }]
            },
            options: {
                ...commonOptions,
                plugins: {
                    ...commonOptions.plugins,
                    legend: {
                        display: false
                    }
                },
                scales: {
                    ...commonOptions.scales,
                    y: {
                        ...commonOptions.scales.y,
                        ticks: {
                            ...commonOptions.scales.y.ticks,
                            callback: (value) => '$' + (value / 1000).toFixed(0) + 'k'
                        }
                    }
                }
            }
        });
    }

    // Price Optimization Impact Chart
    function initOptimizationChart() {
        const ctx = document.getElementById('optimizationChart')?.getContext('2d');
        if (!ctx) return;

        if (charts.optimization) charts.optimization.destroy();

        // Simulated optimization data
        const labels = ['Week 1', 'Week 2', 'Week 3', 'Week 4'];
        const beforeData = [10000, 10500, 10200, 10800];
        const afterData = [10000, 11200, 12100, 13500];

        charts.optimization = new Chart(ctx, {
            type: 'line',
            data: {
                labels,
                datasets: [
                    {
                        label: 'Before Optimization',
                        data: beforeData,
                        borderColor: colors.gray,
                        backgroundColor: 'transparent',
                        borderWidth: 2,
                        borderDash: [5, 5],
                        tension: 0.4
                    },
                    {
                        label: 'After Optimization',
                        data: afterData,
                        borderColor: colors.success,
                        backgroundColor: 'rgba(16, 185, 129, 0.1)',
                        borderWidth: 3,
                        fill: true,
                        tension: 0.4
                    }
                ]
            },
            options: {
                ...commonOptions,
                plugins: {
                    ...commonOptions.plugins,
                    legend: {
                        position: 'bottom',
                        labels: {
                            ...commonOptions.plugins.legend.labels,
                            usePointStyle: true
                        }
                    }
                }
            }
        });
    }

    // Customer Sentiment Gauge Chart
    function initSentimentChart() {
        const ctx = document.getElementById('sentimentChart')?.getContext('2d');
        if (!ctx) return;

        if (charts.sentiment) charts.sentiment.destroy();

        const customers = window.dataModule.getCustomers();
        let positive = 0, neutral = 0, negative = 0;

        customers.forEach(c => {
            if (c.sentiment > 0.6) positive++;
            else if (c.sentiment > 0.3) neutral++;
            else negative++;
        });

        const total = positive + neutral + negative || 1;

        charts.sentiment = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Positive', 'Neutral', 'Negative'],
                datasets: [{
                    data: [positive, neutral, negative],
                    backgroundColor: [colors.success, colors.warning, colors.danger],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '70%',
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: '#a0a0b0',
                            font: { family: 'Inter', size: 11 },
                            usePointStyle: true
                        }
                    }
                }
            }
        });
    }

    // Pricing Module Charts
    function initPricingCharts() {
        initPricingResultsChart();
        initCompetitorChart();
        initDemandChart();
    }

    function initPricingResultsChart() {
        const ctx = document.getElementById('pricingResultsChart')?.getContext('2d');
        if (!ctx) return;

        if (charts.pricingResults) charts.pricingResults.destroy();

        const products = window.dataModule.getProducts().slice(0, 10);
        const labels = products.map(p => p.name.substring(0, 15) + '...');
        const currentPrices = products.map(p => p.currentPrice);
        const recommendedPrices = products.map(p => p.currentPrice * (1 + (Math.random() * 0.2 - 0.05)));

        charts.pricingResults = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels.length ? labels : ['No Data'],
                datasets: [
                    {
                        label: 'Current Price',
                        data: currentPrices.length ? currentPrices : [0],
                        backgroundColor: 'rgba(107, 114, 128, 0.6)',
                        borderRadius: 4
                    },
                    {
                        label: 'Recommended',
                        data: recommendedPrices.length ? recommendedPrices : [0],
                        backgroundColor: 'rgba(99, 102, 241, 0.8)',
                        borderRadius: 4
                    }
                ]
            },
            options: {
                ...commonOptions,
                indexAxis: 'y',
                plugins: {
                    ...commonOptions.plugins,
                    legend: {
                        position: 'top',
                        align: 'end',
                        labels: {
                            ...commonOptions.plugins.legend.labels,
                            usePointStyle: true
                        }
                    }
                },
                scales: {
                    x: {
                        ...commonOptions.scales.x,
                        ticks: {
                            ...commonOptions.scales.x.ticks,
                            callback: (value) => '$' + value
                        }
                    },
                    y: commonOptions.scales.y
                }
            }
        });
    }

    function initCompetitorChart() {
        const ctx = document.getElementById('competitorChart')?.getContext('2d');
        if (!ctx) return;

        if (charts.competitor) charts.competitor.destroy();

        const products = window.dataModule.getProducts().slice(0, 6);
        const competitors = window.dataModule.getCompetitors();
        const labels = products.map(p => p.name.substring(0, 12));

        charts.competitor = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels.length ? labels : ['No Data'],
                datasets: [
                    {
                        label: 'Our Price',
                        data: products.map(p => p.currentPrice),
                        backgroundColor: colors.primary,
                        borderRadius: 4
                    },
                    {
                        label: 'FashionHub',
                        data: products.map(p => {
                            const comp = competitors.find(c => c.productId === p.id && c.competitor === 'FashionHub');
                            return comp?.price || p.currentPrice * 0.95;
                        }),
                        backgroundColor: colors.warning,
                        borderRadius: 4
                    },
                    {
                        label: 'StyleMart',
                        data: products.map(p => {
                            const comp = competitors.find(c => c.productId === p.id && c.competitor === 'StyleMart');
                            return comp?.price || p.currentPrice * 1.05;
                        }),
                        backgroundColor: colors.success,
                        borderRadius: 4
                    }
                ]
            },
            options: {
                ...commonOptions,
                plugins: {
                    ...commonOptions.plugins,
                    legend: {
                        position: 'top',
                        labels: {
                            ...commonOptions.plugins.legend.labels,
                            usePointStyle: true
                        }
                    }
                }
            }
        });
    }

    function initDemandChart() {
        const ctx = document.getElementById('demandChart')?.getContext('2d');
        if (!ctx) return;

        if (charts.demand) charts.demand.destroy();

        // Simulated demand forecast
        const labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'];
        const actual = [1200, 1350, 1100, 1450, 1600, 1400, null];
        const forecast = [null, null, null, null, null, 1400, 1550];
        const upper = [null, null, null, null, null, 1500, 1700];
        const lower = [null, null, null, null, null, 1300, 1400];

        charts.demand = new Chart(ctx, {
            type: 'line',
            data: {
                labels,
                datasets: [
                    {
                        label: 'Actual Demand',
                        data: actual,
                        borderColor: colors.primary,
                        backgroundColor: 'rgba(99, 102, 241, 0.1)',
                        borderWidth: 3,
                        fill: true,
                        tension: 0.4
                    },
                    {
                        label: 'Forecast',
                        data: forecast,
                        borderColor: colors.secondary,
                        borderWidth: 3,
                        borderDash: [5, 5],
                        tension: 0.4
                    },
                    {
                        label: 'Upper Bound',
                        data: upper,
                        borderColor: 'rgba(139, 92, 246, 0.3)',
                        borderWidth: 1,
                        fill: '+1',
                        backgroundColor: 'rgba(139, 92, 246, 0.1)',
                        tension: 0.4
                    },
                    {
                        label: 'Lower Bound',
                        data: lower,
                        borderColor: 'rgba(139, 92, 246, 0.3)',
                        borderWidth: 1,
                        tension: 0.4
                    }
                ]
            },
            options: {
                ...commonOptions,
                plugins: {
                    ...commonOptions.plugins,
                    legend: {
                        position: 'top',
                        labels: {
                            ...commonOptions.plugins.legend.labels,
                            filter: (item) => !item.text.includes('Bound'),
                            usePointStyle: true
                        }
                    }
                }
            }
        });
    }

    // Customer Module Charts
    function initCustomerCharts() {
        initRFMChart();
        initCohortChart();
        initFunnelChart();
    }

    function initRFMChart() {
        const ctx = document.getElementById('rfmChart')?.getContext('2d');
        if (!ctx) return;

        if (charts.rfm) charts.rfm.destroy();

        const segments = window.dataModule.getCustomerSegments();

        charts.rfm = new Chart(ctx, {
            type: 'polarArea',
            data: {
                labels: Object.keys(segments).length ? Object.keys(segments) : ['No Data'],
                datasets: [{
                    data: Object.values(segments).length ? Object.values(segments) : [1],
                    backgroundColor: [
                        'rgba(99, 102, 241, 0.7)',
                        'rgba(16, 185, 129, 0.7)',
                        'rgba(59, 130, 246, 0.7)',
                        'rgba(245, 158, 11, 0.7)',
                        'rgba(239, 68, 68, 0.7)',
                        'rgba(107, 114, 128, 0.7)'
                    ]
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'right',
                        labels: {
                            color: '#a0a0b0',
                            font: { family: 'Inter', size: 11 },
                            padding: 10
                        }
                    }
                },
                scales: {
                    r: {
                        grid: { color: 'rgba(255,255,255,0.05)' },
                        ticks: { display: false }
                    }
                }
            }
        });
    }

    function initCohortChart() {
        const ctx = document.getElementById('cohortChart')?.getContext('2d');
        if (!ctx) return;

        if (charts.cohort) charts.cohort.destroy();

        const months = ['Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan'];

        charts.cohort = new Chart(ctx, {
            type: 'line',
            data: {
                labels: months,
                datasets: [
                    {
                        label: 'VIP',
                        data: [1500, 1650, 1800, 1950, 2100, 2300],
                        borderColor: colors.primary,
                        borderWidth: 2,
                        tension: 0.4
                    },
                    {
                        label: 'Loyal',
                        data: [800, 850, 900, 920, 980, 1050],
                        borderColor: colors.success,
                        borderWidth: 2,
                        tension: 0.4
                    },
                    {
                        label: 'Regular',
                        data: [400, 420, 450, 460, 480, 500],
                        borderColor: colors.info,
                        borderWidth: 2,
                        tension: 0.4
                    },
                    {
                        label: 'New',
                        data: [100, 150, 200, 220, 250, 280],
                        borderColor: colors.warning,
                        borderWidth: 2,
                        tension: 0.4
                    }
                ]
            },
            options: {
                ...commonOptions,
                plugins: {
                    ...commonOptions.plugins,
                    legend: {
                        position: 'top',
                        labels: {
                            ...commonOptions.plugins.legend.labels,
                            usePointStyle: true
                        }
                    }
                },
                scales: {
                    ...commonOptions.scales,
                    y: {
                        ...commonOptions.scales.y,
                        ticks: {
                            ...commonOptions.scales.y.ticks,
                            callback: (v) => '$' + v
                        }
                    }
                }
            }
        });
    }

    function initFunnelChart() {
        const container = document.getElementById('funnelChart');
        if (!container) return;

        const funnelData = [
            { label: 'Website Visitors', value: 10000, width: 100 },
            { label: 'Product Views', value: 6500, width: 85 },
            { label: 'Add to Cart', value: 3200, width: 65 },
            { label: 'Checkout', value: 1800, width: 45 },
            { label: 'Purchase', value: 1200, width: 30 }
        ];

        container.innerHTML = funnelData.map((step, idx) => `
            <div class="funnel-step">
                <span class="funnel-label">${step.label}</span>
                <div class="funnel-bar-container">
                    <div class="funnel-bar" style="width: ${step.width}%; opacity: ${1 - idx * 0.12}">
                        ${step.value.toLocaleString()}
                    </div>
                </div>
                <span class="funnel-value">${idx > 0 ? ((step.value / funnelData[idx - 1].value) * 100).toFixed(0) + '%' : '100%'}</span>
            </div>
        `).join('');
    }

    // Analytics Module Charts
    function initAnalyticsCharts() {
        initModelCharts();
        initFeatureImportanceChart();
        initAccuracyTimeChart();
        initConfidenceChart();
    }

    function initModelCharts() {
        ['priceModel', 'demandModel', 'churnModel'].forEach((modelId, idx) => {
            const ctx = document.getElementById(`${modelId}Chart`)?.getContext('2d');
            if (!ctx) return;

            if (charts[modelId]) charts[modelId].destroy();

            const data = Array.from({ length: 20 }, () => 0.85 + Math.random() * 0.12);

            charts[modelId] = new Chart(ctx, {
                type: 'line',
                data: {
                    labels: data.map((_, i) => ''),
                    datasets: [{
                        data,
                        borderColor: [colors.primary, colors.success, colors.secondary][idx],
                        borderWidth: 2,
                        fill: true,
                        backgroundColor: `rgba(${[99, 16, 139][idx]}, ${[102, 185, 92][idx]}, ${[241, 129, 246][idx]}, 0.1)`,
                        tension: 0.4,
                        pointRadius: 0
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: {
                        x: { display: false },
                        y: { display: false, min: 0.8, max: 1 }
                    }
                }
            });
        });
    }

    function initFeatureImportanceChart() {
        const ctx = document.getElementById('featureImportanceChart')?.getContext('2d');
        if (!ctx) return;

        if (charts.featureImportance) charts.featureImportance.destroy();

        charts.featureImportance = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['Demand Score', 'Competitor Price', 'Seasonality', 'Inventory Level', 'Category', 'Day of Week', 'Customer Segment'],
                datasets: [{
                    data: [0.28, 0.22, 0.18, 0.12, 0.09, 0.06, 0.05],
                    backgroundColor: [
                        colors.primary,
                        colors.primaryLight,
                        colors.secondary,
                        colors.success,
                        colors.info,
                        colors.warning,
                        colors.gray
                    ],
                    borderRadius: 6
                }]
            },
            options: {
                ...commonOptions,
                indexAxis: 'y',
                plugins: {
                    ...commonOptions.plugins,
                    legend: { display: false }
                },
                scales: {
                    x: {
                        ...commonOptions.scales.x,
                        max: 0.35,
                        ticks: {
                            ...commonOptions.scales.x.ticks,
                            callback: (v) => (v * 100).toFixed(0) + '%'
                        }
                    },
                    y: commonOptions.scales.y
                }
            }
        });
    }

    function initAccuracyTimeChart() {
        const ctx = document.getElementById('accuracyTimeChart')?.getContext('2d');
        if (!ctx) return;

        if (charts.accuracyTime) charts.accuracyTime.destroy();

        const labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];

        charts.accuracyTime = new Chart(ctx, {
            type: 'line',
            data: {
                labels,
                datasets: [
                    {
                        label: 'Price Model',
                        data: [91.2, 92.1, 92.8, 93.4, 93.9, 94.2],
                        borderColor: colors.primary,
                        borderWidth: 2,
                        tension: 0.4
                    },
                    {
                        label: 'Demand Model',
                        data: [88.5, 89.2, 90.1, 90.8, 91.3, 91.8],
                        borderColor: colors.success,
                        borderWidth: 2,
                        tension: 0.4
                    },
                    {
                        label: 'Churn Model',
                        data: [85.2, 86.1, 87.3, 88.0, 88.9, 89.5],
                        borderColor: colors.secondary,
                        borderWidth: 2,
                        tension: 0.4
                    }
                ]
            },
            options: {
                ...commonOptions,
                plugins: {
                    ...commonOptions.plugins,
                    legend: {
                        position: 'top',
                        labels: {
                            ...commonOptions.plugins.legend.labels,
                            usePointStyle: true
                        }
                    }
                },
                scales: {
                    ...commonOptions.scales,
                    y: {
                        ...commonOptions.scales.y,
                        min: 80,
                        max: 100,
                        ticks: {
                            ...commonOptions.scales.y.ticks,
                            callback: (v) => v + '%'
                        }
                    }
                }
            }
        });
    }

    function initConfidenceChart() {
        const ctx = document.getElementById('confidenceChart')?.getContext('2d');
        if (!ctx) return;

        if (charts.confidence) charts.confidence.destroy();

        const labels = ['50-60%', '60-70%', '70-80%', '80-90%', '90-95%', '95-100%'];
        const data = [50, 120, 280, 450, 380, 220];

        charts.confidence = new Chart(ctx, {
            type: 'bar',
            data: {
                labels,
                datasets: [{
                    label: 'Predictions',
                    data,
                    backgroundColor: data.map((_, i) => {
                        const alpha = 0.4 + (i * 0.1);
                        return `rgba(99, 102, 241, ${alpha})`;
                    }),
                    borderRadius: 8
                }]
            },
            options: {
                ...commonOptions,
                plugins: {
                    ...commonOptions.plugins,
                    legend: { display: false }
                }
            }
        });
    }

    // Refresh all charts
    function refreshAllCharts() {
        initDashboardCharts();
        initPricingCharts();
        initCustomerCharts();
        initAnalyticsCharts();
    }

    // Public API
    return {
        initDashboardCharts,
        initPricingCharts,
        initCustomerCharts,
        initAnalyticsCharts,
        refreshAllCharts,
        charts
    };
})();

// Expose to global scope
window.chartsModule = ChartsModule;
