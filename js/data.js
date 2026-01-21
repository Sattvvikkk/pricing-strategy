/* =====================================================
   Data Module - Data Input & Processing
   ===================================================== */

const DataModule = (function() {
    // Data storage
    let products = [];
    let sales = [];
    let customers = [];
    let competitors = [];

    // Sample data generator
    function generateSampleData() {
        // Generate Products
        const categories = ['Tops', 'Bottoms', 'Dresses', 'Outerwear', 'Accessories', 'Footwear'];
        const productNames = {
            'Tops': ['Classic Cotton T-Shirt', 'Premium V-Neck Tee', 'Oversized Hoodie', 'Button-Down Oxford', 'Crop Top', 'Tank Top', 'Long Sleeve Henley', 'Polo Shirt'],
            'Bottoms': ['Slim Fit Jeans', 'Cargo Pants', 'Chino Shorts', 'Jogger Sweatpants', 'High-Waist Leggings', 'Wide Leg Trousers', 'Denim Shorts'],
            'Dresses': ['Maxi Summer Dress', 'Little Black Dress', 'Floral Midi Dress', 'Casual Shirt Dress', 'Evening Gown', 'Wrap Dress', 'Bodycon Dress'],
            'Outerwear': ['Leather Jacket', 'Puffer Vest', 'Trench Coat', 'Denim Jacket', 'Windbreaker', 'Wool Peacoat', 'Bomber Jacket'],
            'Accessories': ['Canvas Tote Bag', 'Leather Belt', 'Silk Scarf', 'Baseball Cap', 'Beanie Hat', 'Sunglasses', 'Woven Bracelet'],
            'Footwear': ['Canvas Sneakers', 'Leather Boots', 'Running Shoes', 'Sandals', 'Loafers', 'High Heels', 'Flip Flops']
        };

        products = [];
        let skuCounter = 1;

        categories.forEach(category => {
            productNames[category].forEach((name, idx) => {
                const basePrice = getRandomPrice(category);
                const cost = basePrice * (0.3 + Math.random() * 0.2);
                
                products.push({
                    id: skuCounter,
                    sku: `APP-${category.substring(0, 3).toUpperCase()}-${String(skuCounter).padStart(3, '0')}`,
                    name: name,
                    category: category,
                    basePrice: parseFloat(basePrice.toFixed(2)),
                    currentPrice: parseFloat(basePrice.toFixed(2)),
                    cost: parseFloat(cost.toFixed(2)),
                    inventory: Math.floor(Math.random() * 200) + 20,
                    salesVelocity: Math.random() * 10,
                    elasticity: 0.5 + Math.random() * 1.5
                });
                skuCounter++;
            });
        });

        // Generate Customers
        const segments = ['VIP', 'Loyal', 'Regular', 'New', 'At-Risk', 'Churned'];
        const firstNames = ['Emma', 'Liam', 'Olivia', 'Noah', 'Ava', 'Ethan', 'Sophia', 'Mason', 'Isabella', 'William', 'Mia', 'James', 'Charlotte', 'Benjamin', 'Amelia', 'Lucas', 'Harper', 'Henry', 'Evelyn', 'Alexander'];
        const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin'];

        customers = [];
        for (let i = 1; i <= 500; i++) {
            const segment = segments[Math.floor(Math.random() * segments.length)];
            const clvMultiplier = {
                'VIP': 5,
                'Loyal': 3,
                'Regular': 1.5,
                'New': 0.5,
                'At-Risk': 1,
                'Churned': 0.2
            }[segment];

            const daysAgo = segment === 'Churned' ? Math.floor(Math.random() * 365) + 180 :
                           segment === 'At-Risk' ? Math.floor(Math.random() * 90) + 60 :
                           Math.floor(Math.random() * 60);

            customers.push({
                id: i,
                name: `${firstNames[Math.floor(Math.random() * firstNames.length)]} ${lastNames[Math.floor(Math.random() * lastNames.length)]}`,
                email: `customer${i}@email.com`,
                segment: segment,
                clv: parseFloat((500 + Math.random() * 2000 * clvMultiplier).toFixed(2)),
                totalOrders: Math.floor(Math.random() * 20 * clvMultiplier) + 1,
                lastPurchase: new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000),
                avgOrderValue: parseFloat((50 + Math.random() * 150).toFixed(2)),
                churnRisk: segment === 'At-Risk' ? 0.6 + Math.random() * 0.3 : 
                          segment === 'Churned' ? 0.9 : 
                          Math.random() * 0.3,
                sentiment: segment === 'VIP' || segment === 'Loyal' ? 0.7 + Math.random() * 0.3 :
                          segment === 'At-Risk' || segment === 'Churned' ? 0.2 + Math.random() * 0.3 :
                          0.4 + Math.random() * 0.4
            });
        }

        // Generate Sales
        sales = [];
        const today = new Date();
        for (let i = 0; i < 1000; i++) {
            const daysAgo = Math.floor(Math.random() * 90);
            const product = products[Math.floor(Math.random() * products.length)];
            const customer = customers[Math.floor(Math.random() * customers.length)];
            const quantity = Math.floor(Math.random() * 3) + 1;
            const priceVariance = 0.9 + Math.random() * 0.2;
            const price = product.currentPrice * priceVariance;

            sales.push({
                id: i + 1,
                date: new Date(today.getTime() - daysAgo * 24 * 60 * 60 * 1000),
                productId: product.id,
                productName: product.name,
                category: product.category,
                customerId: customer.id,
                customerName: customer.name,
                quantity: quantity,
                unitPrice: parseFloat(price.toFixed(2)),
                revenue: parseFloat((price * quantity).toFixed(2)),
                cost: parseFloat((product.cost * quantity).toFixed(2)),
                profit: parseFloat(((price - product.cost) * quantity).toFixed(2))
            });
        }

        // Generate Competitor Data
        const competitorNames = ['FashionHub', 'StyleMart', 'TrendyWear'];
        competitors = [];

        products.forEach(product => {
            competitorNames.forEach(comp => {
                const priceVariance = 0.85 + Math.random() * 0.3;
                competitors.push({
                    productId: product.id,
                    productName: product.name,
                    competitor: comp,
                    price: parseFloat((product.currentPrice * priceVariance).toFixed(2)),
                    lastUpdated: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000)
                });
            });
        });

        return {
            products: products.length,
            sales: sales.length,
            customers: customers.length,
            competitors: competitors.length
        };
    }

    function getRandomPrice(category) {
        const priceRanges = {
            'Tops': [19.99, 79.99],
            'Bottoms': [29.99, 129.99],
            'Dresses': [39.99, 199.99],
            'Outerwear': [49.99, 299.99],
            'Accessories': [9.99, 79.99],
            'Footwear': [39.99, 199.99]
        };
        const [min, max] = priceRanges[category];
        return min + Math.random() * (max - min);
    }

    // File Upload Handler
    function handleFileUpload(files) {
        const filesList = document.getElementById('filesList');
        const uploadedFilesSection = document.getElementById('uploadedFiles');
        
        Array.from(files).forEach(file => {
            const fileItem = document.createElement('div');
            fileItem.className = 'file-item';
            fileItem.innerHTML = `
                <span class="file-icon">📄</span>
                <span class="file-name">${file.name}</span>
                <span class="file-size">${formatFileSize(file.size)}</span>
                <span class="file-status">Processing...</span>
            `;
            filesList.appendChild(fileItem);
            
            // Simulate file processing
            setTimeout(() => {
                fileItem.querySelector('.file-status').textContent = '✓ Processed';
                fileItem.querySelector('.file-status').style.color = 'var(--success)';
            }, 1500);
        });

        uploadedFilesSection.style.display = 'block';
        showToast('Files uploaded successfully!', 'success');
    }

    function formatFileSize(bytes) {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    }

    // Load sample data
    async function loadSampleData() {
        const loadingEl = document.getElementById('sampleLoading');
        const btnEl = document.getElementById('loadSampleBtn');
        
        loadingEl.style.display = 'flex';
        btnEl.disabled = true;

        // Simulate loading delay
        await new Promise(resolve => setTimeout(resolve, 2000));

        const counts = generateSampleData();
        
        loadingEl.style.display = 'none';
        btnEl.disabled = false;
        btnEl.innerHTML = `
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="20 6 9 17 4 12"/>
            </svg>
            Data Loaded!
        `;
        btnEl.classList.add('btn-success');

        // Show data preview
        showDataPreview();

        // Update all modules
        if (window.appState) {
            window.appState.updateDashboard();
        }

        showToast(`Loaded ${counts.products} products, ${counts.sales} transactions, ${counts.customers} customers`, 'success');

        return counts;
    }

    function showDataPreview() {
        const previewSection = document.getElementById('dataPreview');
        previewSection.style.display = 'block';
        renderPreviewTable('products');
    }

    function renderPreviewTable(type) {
        const header = document.getElementById('previewHeader');
        const body = document.getElementById('previewBody');
        const countEl = document.getElementById('recordCount');

        let data, columns;

        switch(type) {
            case 'products':
                data = products.slice(0, 10);
                columns = ['SKU', 'Name', 'Category', 'Price', 'Cost', 'Inventory'];
                countEl.textContent = `${products.length} products`;
                break;
            case 'sales':
                data = sales.slice(0, 10);
                columns = ['Date', 'Product', 'Customer', 'Qty', 'Revenue', 'Profit'];
                countEl.textContent = `${sales.length} transactions`;
                break;
            case 'customers':
                data = customers.slice(0, 10);
                columns = ['Name', 'Segment', 'CLV', 'Orders', 'Last Purchase', 'Risk'];
                countEl.textContent = `${customers.length} customers`;
                break;
        }

        header.innerHTML = `<tr>${columns.map(c => `<th>${c}</th>`).join('')}</tr>`;

        body.innerHTML = data.map(row => {
            let cells;
            switch(type) {
                case 'products':
                    cells = [row.sku, row.name, row.category, `$${row.currentPrice}`, `$${row.cost}`, row.inventory];
                    break;
                case 'sales':
                    cells = [formatDate(row.date), row.productName, row.customerName, row.quantity, `$${row.revenue}`, `$${row.profit}`];
                    break;
                case 'customers':
                    cells = [row.name, row.segment, `$${row.clv}`, row.totalOrders, formatDate(row.lastPurchase), `${(row.churnRisk * 100).toFixed(0)}%`];
                    break;
            }
            return `<tr>${cells.map(c => `<td>${c}</td>`).join('')}</tr>`;
        }).join('');
    }

    function formatDate(date) {
        return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    }

    function processData() {
        showToast('Data processed successfully! Dashboard updated.', 'success');
        if (window.appState) {
            window.appState.updateDashboard();
        }
    }

    // Export functions
    function exportProducts() {
        downloadCSV(products, 'products.csv');
    }

    function exportAllData() {
        const allData = {
            products,
            sales,
            customers,
            competitors,
            exportDate: new Date().toISOString()
        };
        downloadJSON(allData, 'pricing_dashboard_export.json');
    }

    function downloadCSV(data, filename) {
        if (!data.length) {
            showToast('No data to export', 'warning');
            return;
        }
        const headers = Object.keys(data[0]);
        const csv = [
            headers.join(','),
            ...data.map(row => headers.map(h => JSON.stringify(row[h] || '')).join(','))
        ].join('\n');

        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        showToast('Export downloaded!', 'success');
    }

    function downloadJSON(data, filename) {
        const json = JSON.stringify(data, null, 2);
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        showToast('Export downloaded!', 'success');
    }

    function clearAllData() {
        if (confirm('Are you sure you want to clear all data? This cannot be undone.')) {
            products = [];
            sales = [];
            customers = [];
            competitors = [];
            showToast('All data cleared', 'info');
            if (window.appState) {
                window.appState.updateDashboard();
            }
        }
    }

    // Getters
    function getProducts() { return products; }
    function getSales() { return sales; }
    function getCustomers() { return customers; }
    function getCompetitors() { return competitors; }

    function getKPIs() {
        const totalRevenue = sales.reduce((sum, s) => sum + s.revenue, 0);
        const totalProfit = sales.reduce((sum, s) => sum + s.profit, 0);
        
        return {
            revenue: totalRevenue,
            profit: totalProfit,
            productCount: products.length,
            customerCount: customers.length,
            avgOrderValue: sales.length ? totalRevenue / sales.length : 0,
            profitMargin: totalRevenue ? (totalProfit / totalRevenue) * 100 : 0
        };
    }

    function getSalesByDate(days = 30) {
        const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
        return sales.filter(s => new Date(s.date) >= cutoff)
            .reduce((acc, sale) => {
                const dateKey = new Date(sale.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                if (!acc[dateKey]) {
                    acc[dateKey] = { revenue: 0, profit: 0, count: 0 };
                }
                acc[dateKey].revenue += sale.revenue;
                acc[dateKey].profit += sale.profit;
                acc[dateKey].count += 1;
                return acc;
            }, {});
    }

    function getCategoryPerformance() {
        return sales.reduce((acc, sale) => {
            if (!acc[sale.category]) {
                acc[sale.category] = { revenue: 0, quantity: 0 };
            }
            acc[sale.category].revenue += sale.revenue;
            acc[sale.category].quantity += sale.quantity;
            return acc;
        }, {});
    }

    function getCustomerSegments() {
        return customers.reduce((acc, cust) => {
            acc[cust.segment] = (acc[cust.segment] || 0) + 1;
            return acc;
        }, {});
    }

    // Public API
    return {
        loadSampleData,
        handleFileUpload,
        renderPreviewTable,
        processData,
        exportProducts,
        exportAllData,
        clearAllData,
        getProducts,
        getSales,
        getCustomers,
        getCompetitors,
        getKPIs,
        getSalesByDate,
        getCategoryPerformance,
        getCustomerSegments
    };
})();

// Toast notification helper
function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icons = {
        success: '✓',
        error: '✕',
        warning: '⚠',
        info: 'ℹ'
    };

    toast.innerHTML = `
        <span class="toast-icon">${icons[type]}</span>
        <span class="toast-message">${message}</span>
        <button class="toast-close" onclick="this.parentElement.remove()">✕</button>
    `;

    container.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 4000);
}

// Expose to global scope
window.dataModule = DataModule;
