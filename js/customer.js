/* =====================================================
   Customer Module - Customer Experience Analytics
   ===================================================== */

const CustomerModule = (function () {
    // Update customer analytics UI
    function updateCustomerUI() {
        const customers = window.dataModule.getCustomers();

        if (!customers.length) {
            return;
        }

        // Calculate metrics
        const totalCustomers = customers.length;
        const avgCLV = customers.reduce((sum, c) => sum + c.clv, 0) / totalCustomers;

        // Calculate NPS (simulated)
        const promoters = customers.filter(c => c.sentiment > 0.7).length;
        const detractors = customers.filter(c => c.sentiment < 0.3).length;
        const nps = Math.round(((promoters - detractors) / totalCustomers) * 100);

        // Churn metrics
        const atRisk = customers.filter(c => c.churnRisk > 0.5);
        const churned = customers.filter(c => c.segment === 'Churned');
        const churnRate = ((churned.length / totalCustomers) * 100).toFixed(1);
        const retentionRate = (100 - parseFloat(churnRate)).toFixed(1);

        // Update KPIs
        document.getElementById('cust-total').textContent = totalCustomers.toLocaleString();
        document.getElementById('cust-clv').textContent = '$' + avgCLV.toFixed(0);
        document.getElementById('cust-nps').textContent = nps;
        document.getElementById('cust-churn').textContent = churnRate + '%';
        document.getElementById('cust-retention').textContent = retentionRate + '%';

        // Update sentiment display
        updateSentimentDisplay(customers);

        // Update reviews list
        updateReviewsList(customers);

        // Update at-risk customers table
        updateAtRiskTable(atRisk);
    }

    function updateSentimentDisplay(customers) {
        const positive = customers.filter(c => c.sentiment > 0.6).length;
        const neutral = customers.filter(c => c.sentiment >= 0.3 && c.sentiment <= 0.6).length;
        const negative = customers.filter(c => c.sentiment < 0.3).length;
        const total = customers.length;

        const positivePercent = ((positive / total) * 100).toFixed(0);
        const neutralPercent = ((neutral / total) * 100).toFixed(0);
        const negativePercent = ((negative / total) * 100).toFixed(0);

        // Update sentiment score circle
        const scoreEl = document.getElementById('sentimentScore');
        if (scoreEl) {
            scoreEl.querySelector('.score-value').textContent = positivePercent + '%';
        }

        // Update bars
        document.getElementById('positiveBar').style.width = positivePercent + '%';
        document.getElementById('neutralBar').style.width = neutralPercent + '%';
        document.getElementById('negativeBar').style.width = negativePercent + '%';

        document.getElementById('positiveVal').textContent = positivePercent + '%';
        document.getElementById('neutralVal').textContent = neutralPercent + '%';
        document.getElementById('negativeVal').textContent = negativePercent + '%';
    }

    function updateReviewsList(customers) {
        const reviewsContainer = document.getElementById('reviewsList');
        if (!reviewsContainer) return;

        // Generate sample reviews based on customer sentiment
        const reviews = [
            { text: "Amazing quality! The fabric is so soft and comfortable. Will definitely order again.", rating: 5, date: '2 days ago', sentiment: 'positive' },
            { text: "Great fit and fast shipping. The color was exactly as shown in the pictures.", rating: 5, date: '3 days ago', sentiment: 'positive' },
            { text: "Good product overall, but delivery took longer than expected.", rating: 3, date: '4 days ago', sentiment: 'neutral' },
            { text: "Love the design! Perfect for both casual and formal occasions.", rating: 5, date: '5 days ago', sentiment: 'positive' },
            { text: "Size runs a bit small. Had to exchange for a larger size.", rating: 3, date: '1 week ago', sentiment: 'neutral' },
            { text: "Not satisfied with the stitching quality. Expected better for this price.", rating: 2, date: '1 week ago', sentiment: 'negative' }
        ];

        reviewsContainer.innerHTML = reviews.map(review => `
            <div class="review-item">
                <div class="review-header">
                    <span class="review-rating">${'★'.repeat(review.rating)}${'☆'.repeat(5 - review.rating)}</span>
                    <span class="review-date">${review.date}</span>
                </div>
                <p class="review-text">${review.text}</p>
            </div>
        `).join('');
    }

    function updateAtRiskTable(atRiskCustomers) {
        const tbody = document.getElementById('atRiskTableBody');
        const countBadge = document.getElementById('atRiskCount');

        if (!tbody) return;

        countBadge.textContent = atRiskCustomers.length + ' customers';

        const actions = [
            'Send personalized discount offer',
            'Trigger re-engagement email campaign',
            'Offer loyalty rewards bonus',
            'Assign to retention specialist',
            'Send product recommendation email'
        ];

        tbody.innerHTML = atRiskCustomers.slice(0, 10).map(customer => {
            const daysSinceLastPurchase = Math.floor((Date.now() - new Date(customer.lastPurchase)) / (1000 * 60 * 60 * 24));
            const riskLevel = customer.churnRisk > 0.7 ? 'high' : 'medium';
            const action = actions[Math.floor(Math.random() * actions.length)];

            return `
                <tr>
                    <td>
                        <div class="customer-cell">
                            <span class="customer-name">${customer.name}</span>
                            <span class="customer-email">${customer.email}</span>
                        </div>
                    </td>
                    <td>${customer.segment}</td>
                    <td>${daysSinceLastPurchase} days ago</td>
                    <td>$${customer.clv.toFixed(0)}</td>
                    <td>
                        <span class="risk-badge ${riskLevel}">
                            ${(customer.churnRisk * 100).toFixed(0)}% ${riskLevel}
                        </span>
                    </td>
                    <td style="max-width: 200px; font-size: 0.85rem; color: var(--text-secondary);">
                        ${action}
                    </td>
                </tr>
            `;
        }).join('');
    }

    // Customer segmentation analysis
    function getSegmentAnalysis() {
        const customers = window.dataModule.getCustomers();
        const segments = {};

        customers.forEach(customer => {
            if (!segments[customer.segment]) {
                segments[customer.segment] = {
                    count: 0,
                    totalCLV: 0,
                    totalOrders: 0,
                    avgSentiment: 0
                };
            }
            segments[customer.segment].count++;
            segments[customer.segment].totalCLV += customer.clv;
            segments[customer.segment].totalOrders += customer.totalOrders;
            segments[customer.segment].avgSentiment += customer.sentiment;
        });

        // Calculate averages
        Object.keys(segments).forEach(seg => {
            const s = segments[seg];
            s.avgCLV = s.totalCLV / s.count;
            s.avgOrders = s.totalOrders / s.count;
            s.avgSentiment = s.avgSentiment / s.count;
        });

        return segments;
    }

    // RFM Analysis
    function calculateRFM(customerId) {
        const customer = window.dataModule.getCustomers().find(c => c.id === customerId);
        if (!customer) return null;

        const daysSinceLastPurchase = Math.floor((Date.now() - new Date(customer.lastPurchase)) / (1000 * 60 * 60 * 24));

        // Score each dimension 1-5
        const recencyScore = daysSinceLastPurchase < 30 ? 5 : daysSinceLastPurchase < 60 ? 4 : daysSinceLastPurchase < 90 ? 3 : daysSinceLastPurchase < 180 ? 2 : 1;
        const frequencyScore = customer.totalOrders > 15 ? 5 : customer.totalOrders > 10 ? 4 : customer.totalOrders > 5 ? 3 : customer.totalOrders > 2 ? 2 : 1;
        const monetaryScore = customer.clv > 2000 ? 5 : customer.clv > 1000 ? 4 : customer.clv > 500 ? 3 : customer.clv > 200 ? 2 : 1;

        return {
            recency: recencyScore,
            frequency: frequencyScore,
            monetary: monetaryScore,
            total: recencyScore + frequencyScore + monetaryScore,
            segment: getRFMSegment(recencyScore, frequencyScore, monetaryScore)
        };
    }

    function getRFMSegment(r, f, m) {
        const score = r + f + m;
        if (score >= 13) return 'Champions';
        if (score >= 10 && r >= 4) return 'Loyal Customers';
        if (score >= 10 && r < 4) return 'At Risk';
        if (score >= 7 && r >= 4) return 'Potential Loyalists';
        if (score >= 7) return 'Need Attention';
        if (r >= 4) return 'New Customers';
        return 'Lost';
    }

    // Personalization recommendations
    function getPersonalizedRecommendations(customerId) {
        const customer = window.dataModule.getCustomers().find(c => c.id === customerId);
        const sales = window.dataModule.getSales().filter(s => s.customerId === customerId);
        const products = window.dataModule.getProducts();

        if (!customer || !products.length) return [];

        // Find categories customer has purchased from
        const purchasedCategories = [...new Set(sales.map(s => s.category))];

        // Recommend from same categories they like
        const recommendations = products
            .filter(p => purchasedCategories.includes(p.category))
            .filter(p => !sales.some(s => s.productId === p.id)) // Not already purchased
            .slice(0, 5)
            .map(p => ({
                product: p,
                reason: `Based on your interest in ${p.category}`,
                confidence: 0.7 + Math.random() * 0.25
            }));

        return recommendations;
    }

    // Journey funnel analysis
    function getJourneyFunnel() {
        const customers = window.dataModule.getCustomers();
        const sales = window.dataModule.getSales();

        // Simulated funnel data based on actual data
        const baseVisitors = customers.length * 20;

        return {
            visitors: baseVisitors,
            productViews: Math.floor(baseVisitors * 0.65),
            addToCart: Math.floor(baseVisitors * 0.32),
            checkout: Math.floor(baseVisitors * 0.18),
            purchase: sales.length
        };
    }

    // Churn prediction
    function predictChurn(customerId) {
        const customer = window.dataModule.getCustomers().find(c => c.id === customerId);
        if (!customer) return null;

        const daysSinceLastPurchase = Math.floor((Date.now() - new Date(customer.lastPurchase)) / (1000 * 60 * 60 * 24));

        // Simple churn prediction model
        let churnProbability = 0;

        // Recency factor
        if (daysSinceLastPurchase > 180) churnProbability += 0.4;
        else if (daysSinceLastPurchase > 90) churnProbability += 0.25;
        else if (daysSinceLastPurchase > 60) churnProbability += 0.15;

        // Frequency factor
        if (customer.totalOrders < 2) churnProbability += 0.2;
        else if (customer.totalOrders < 5) churnProbability += 0.1;

        // Sentiment factor
        if (customer.sentiment < 0.3) churnProbability += 0.2;
        else if (customer.sentiment < 0.5) churnProbability += 0.1;

        // CLV factor
        if (customer.clv < 200) churnProbability += 0.1;

        return {
            probability: Math.min(0.95, churnProbability),
            riskLevel: churnProbability > 0.6 ? 'High' : churnProbability > 0.3 ? 'Medium' : 'Low',
            factors: [
                daysSinceLastPurchase > 90 ? 'Long time since last purchase' : null,
                customer.totalOrders < 3 ? 'Low order frequency' : null,
                customer.sentiment < 0.4 ? 'Low satisfaction score' : null
            ].filter(Boolean)
        };
    }

    // Public API
    return {
        updateCustomerUI,
        getSegmentAnalysis,
        calculateRFM,
        getPersonalizedRecommendations,
        getJourneyFunnel,
        predictChurn
    };
})();

// Expose to global scope
window.customerModule = CustomerModule;
