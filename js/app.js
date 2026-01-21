/* =====================================================
   Main Application - App Controller
   ===================================================== */

// Application State
const AppState = {
    currentModule: 'dashboard',
    theme: 'dark',
    dataLoaded: false,

    // Initialize application
    init() {
        this.setupNavigation();
        this.setupThemeToggle();
        this.setupDataTabs();
        this.setupPreviewTabs();
        this.setupFileUpload();
        this.setupForms();
        this.updateDate();
        this.initCharts();

        // Check for saved theme
        const savedTheme = localStorage.getItem('theme') || 'dark';
        this.setTheme(savedTheme);

        console.log('PriceIQ Dashboard initialized');
    },

    // Navigation setup
    setupNavigation() {
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const module = item.dataset.module;
                this.showModule(module);

                // Update active state
                document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
                item.classList.add('active');

                // Close mobile sidebar
                document.getElementById('sidebar').classList.remove('open');
            });
        });

        // Mobile menu toggle
        document.getElementById('menuToggle')?.addEventListener('click', () => {
            document.getElementById('sidebar').classList.toggle('open');
        });
    },

    // Show specific module
    showModule(moduleName) {
        this.currentModule = moduleName;

        document.querySelectorAll('.module').forEach(m => m.classList.remove('active'));
        const targetModule = document.getElementById(`module-${moduleName}`);
        if (targetModule) {
            targetModule.classList.add('active');
        }

        // Initialize module-specific charts
        setTimeout(() => {
            switch (moduleName) {
                case 'dashboard':
                    window.chartsModule.initDashboardCharts();
                    break;
                case 'pricing':
                    window.chartsModule.initPricingCharts();
                    if (this.dataLoaded) {
                        window.pricingModule.renderPricingTable();
                    }
                    break;
                case 'customer':
                    window.chartsModule.initCustomerCharts();
                    if (this.dataLoaded) {
                        window.customerModule.updateCustomerUI();
                    }
                    break;
                case 'analytics':
                    window.chartsModule.initAnalyticsCharts();
                    break;
                case 'products':
                    this.renderProducts();
                    break;
            }
        }, 100);
    },

    // Theme toggle
    setupThemeToggle() {
        document.getElementById('themeToggle')?.addEventListener('click', () => {
            const newTheme = this.theme === 'dark' ? 'light' : 'dark';
            this.setTheme(newTheme);
        });

        document.getElementById('darkModeToggle')?.addEventListener('change', (e) => {
            this.setTheme(e.target.checked ? 'dark' : 'light');
        });
    },

    setTheme(theme) {
        this.theme = theme;
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);

        const toggle = document.getElementById('darkModeToggle');
        if (toggle) toggle.checked = theme === 'dark';
    },

    // Data input tabs
    setupDataTabs() {
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const tabId = btn.dataset.tab;

                document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
                document.getElementById(`tab-${tabId}`)?.classList.add('active');
            });
        });
    },

    // Preview tabs
    setupPreviewTabs() {
        document.querySelectorAll('.preview-tab').forEach(btn => {
            btn.addEventListener('click', () => {
                const type = btn.dataset.preview;

                document.querySelectorAll('.preview-tab').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                window.dataModule.renderPreviewTable(type);
            });
        });
    },

    // File upload
    setupFileUpload() {
        const uploadZone = document.getElementById('uploadZone');
        const fileInput = document.getElementById('fileInput');

        if (uploadZone) {
            uploadZone.addEventListener('dragover', (e) => {
                e.preventDefault();
                uploadZone.classList.add('dragover');
            });

            uploadZone.addEventListener('dragleave', () => {
                uploadZone.classList.remove('dragover');
            });

            uploadZone.addEventListener('drop', (e) => {
                e.preventDefault();
                uploadZone.classList.remove('dragover');
                const files = e.dataTransfer.files;
                if (files.length) {
                    window.dataModule.handleFileUpload(files);
                }
            });
        }

        if (fileInput) {
            fileInput.addEventListener('change', (e) => {
                if (e.target.files.length) {
                    window.dataModule.handleFileUpload(e.target.files);
                }
            });
        }
    },

    // Forms
    setupForms() {
        document.getElementById('productForm')?.addEventListener('submit', (e) => {
            e.preventDefault();

            const product = {
                sku: document.getElementById('prod-sku').value,
                name: document.getElementById('prod-name').value,
                category: document.getElementById('prod-category').value,
                basePrice: parseFloat(document.getElementById('prod-price').value),
                cost: parseFloat(document.getElementById('prod-cost').value),
                inventory: parseInt(document.getElementById('prod-inventory').value)
            };

            // Add to products
            const products = window.dataModule.getProducts();
            product.id = products.length + 1;
            product.currentPrice = product.basePrice;
            product.salesVelocity = 5;
            product.elasticity = 1;
            products.push(product);

            showToast(`Product "${product.name}" added successfully!`, 'success');
            e.target.reset();
        });

        // Settings range value display
        document.getElementById('confidenceThreshold')?.addEventListener('input', (e) => {
            const display = e.target.nextElementSibling;
            if (display) display.textContent = e.target.value + '%';
        });
    },

    // Update date display
    updateDate() {
        const dateEl = document.getElementById('currentDate');
        if (dateEl) {
            const now = new Date();
            dateEl.textContent = now.toLocaleDateString('en-US', {
                weekday: 'short',
                month: 'short',
                day: 'numeric',
                year: 'numeric'
            });
        }
    },

    // Initialize charts
    initCharts() {
        // Initialize empty charts on load
        setTimeout(() => {
            window.chartsModule.initDashboardCharts();
        }, 500);
    },

    // Update dashboard with data
    updateDashboard() {
        this.dataLoaded = true;

        // Update KPIs
        const kpis = window.dataModule.getKPIs();

        const animateValue = (el, end, prefix = '', suffix = '') => {
            const start = 0;
            const duration = 1500;
            const startTime = performance.now();

            const animate = (currentTime) => {
                const elapsed = currentTime - startTime;
                const progress = Math.min(elapsed / duration, 1);
                const easeProgress = 1 - Math.pow(1 - progress, 3);
                const current = start + (end - start) * easeProgress;

                if (typeof end === 'number' && end > 1000) {
                    el.textContent = prefix + Math.round(current).toLocaleString() + suffix;
                } else if (typeof end === 'number') {
                    el.textContent = prefix + current.toFixed(1) + suffix;
                }

                if (progress < 1) {
                    requestAnimationFrame(animate);
                }
            };

            requestAnimationFrame(animate);
        };

        const revenueEl = document.getElementById('kpi-revenue');
        const productsEl = document.getElementById('kpi-products');
        const customersEl = document.getElementById('kpi-customers');
        const accuracyEl = document.getElementById('kpi-accuracy');

        if (revenueEl) animateValue(revenueEl, kpis.revenue, '$');
        if (productsEl) productsEl.textContent = kpis.productCount;
        if (customersEl) customersEl.textContent = kpis.customerCount.toLocaleString();
        if (accuracyEl) animateValue(accuracyEl, 94.2, '', '%');

        // Refresh all charts
        window.chartsModule.refreshAllCharts();

        // Update recommendations
        this.refreshRecommendations();

        // Update products grid
        this.renderProducts();

        // Update customer module if active
        window.customerModule.updateCustomerUI();
    },

    // AI Recommendations
    refreshRecommendations() {
        const container = document.getElementById('recommendations');
        if (!container) return;

        const products = window.dataModule.getProducts();
        const customers = window.dataModule.getCustomers();

        if (!products.length) {
            container.innerHTML = '<p style="color: var(--text-muted); text-align: center; padding: 20px;">Load data to see AI recommendations</p>';
            return;
        }

        const recommendations = [
            {
                type: 'Pricing',
                icon: '💰',
                title: 'Price Increase Opportunity',
                description: `${products.filter(p => p.salesVelocity > 7).length} products have high demand - consider 5-10% price increase`,
                impact: '+$12,500',
                color: 'primary'
            },
            {
                type: 'Inventory',
                icon: '📦',
                title: 'Low Stock Alert',
                description: `${products.filter(p => p.inventory < 30).length} products running low on inventory - restock recommended`,
                impact: 'Prevent $8,200 lost sales',
                color: 'warning'
            },
            {
                type: 'Customer',
                icon: '👥',
                title: 'Retention Campaign',
                description: `${customers.filter(c => c.churnRisk > 0.5).length} customers at risk of churning - trigger retention campaign`,
                impact: 'Save $45,000 CLV',
                color: 'danger'
            },
            {
                type: 'Competitor',
                icon: '🎯',
                title: 'Competitive Pricing',
                description: '12 products are priced 15% above competitors - review pricing strategy',
                impact: '+8% conversions',
                color: 'info'
            },
            {
                type: 'Seasonal',
                icon: '📈',
                title: 'Seasonal Trend',
                description: 'Outerwear demand predicted to increase 40% next month - adjust prices',
                impact: '+$18,000 revenue',
                color: 'success'
            },
            {
                type: 'Bundle',
                icon: '🎁',
                title: 'Bundle Opportunity',
                description: 'Frequently purchased together: Tops + Accessories - create bundle deal',
                impact: '+15% AOV',
                color: 'secondary'
            }
        ];

        // Show random selection of 3 recommendations
        const selected = recommendations.sort(() => Math.random() - 0.5).slice(0, 3);

        container.innerHTML = selected.map(rec => `
            <div class="recommendation-card">
                <span class="rec-type">${rec.icon} ${rec.type}</span>
                <h4>${rec.title}</h4>
                <p>${rec.description}</p>
                <div class="rec-impact">
                    <span>Potential Impact:</span>
                    <span class="value">${rec.impact}</span>
                </div>
            </div>
        `).join('');
    },

    // Render products grid
    renderProducts() {
        const grid = document.getElementById('productsGrid');
        if (!grid) return;

        const products = window.dataModule.getProducts();
        const searchQuery = document.getElementById('productSearch')?.value.toLowerCase() || '';
        const categoryFilter = document.getElementById('categoryFilter')?.value || '';

        let filtered = products;

        if (searchQuery) {
            filtered = filtered.filter(p =>
                p.name.toLowerCase().includes(searchQuery) ||
                p.sku.toLowerCase().includes(searchQuery)
            );
        }

        if (categoryFilter) {
            filtered = filtered.filter(p => p.category === categoryFilter);
        }

        if (!filtered.length) {
            grid.innerHTML = '<p style="color: var(--text-muted); text-align: center; padding: 40px; grid-column: 1/-1;">No products found. Load sample data to see products.</p>';
            return;
        }

        const categoryEmojis = {
            'Tops': '👕',
            'Bottoms': '👖',
            'Dresses': '👗',
            'Outerwear': '🧥',
            'Accessories': '👜',
            'Footwear': '👟'
        };

        grid.innerHTML = filtered.slice(0, 20).map(product => `
            <div class="product-card">
                <div class="product-image">
                    ${categoryEmojis[product.category] || '📦'}
                </div>
                <div class="product-info">
                    <span class="product-category">${product.category}</span>
                    <h4 class="product-name">${product.name}</h4>
                    <div class="product-pricing">
                        <span class="product-price">$${product.currentPrice.toFixed(2)}</span>
                        <span class="product-change ${product.salesVelocity > 5 ? 'up' : ''}">
                            ${product.salesVelocity > 5 ? '↑ High Demand' : '→ Normal'}
                        </span>
                    </div>
                </div>
            </div>
        `).join('');
    }
};

// Global function for showing modules
function showModule(moduleName) {
    AppState.showModule(moduleName);

    // Update navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.toggle('active', item.dataset.module === moduleName);
    });
}

// Initialize on DOM load
document.addEventListener('DOMContentLoaded', () => {
    AppState.init();
});

// Expose to global scope
window.appState = AppState;
window.showModule = showModule;
