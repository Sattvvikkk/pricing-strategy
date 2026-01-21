/* =====================================================
   UNIQLO TQM & Supply Chain Quality Module
   Supplier performance, SPC charts, and quality triage
   ===================================================== */

const TQMModule = (function () {

    // ============== SUPPLIER SCORING ==============
    function calculateSupplierScores() {
        const supplierData = window.uniqloData.getSuppliers();
        const returns = window.uniqloData.getReturns();

        // Group by supplier
        const supplierGroups = {};
        supplierData.forEach(batch => {
            if (!supplierGroups[batch.supplierId]) {
                supplierGroups[batch.supplierId] = {
                    supplierId: batch.supplierId,
                    supplierName: batch.supplierName,
                    location: batch.location,
                    specialty: batch.specialty,
                    batches: [],
                    totalOrders: 0,
                    totalDefects: 0,
                    onTimeCount: 0,
                    totalReworkCost: 0
                };
            }
            supplierGroups[batch.supplierId].batches.push(batch);
            supplierGroups[batch.supplierId].totalOrders += batch.orderQuantity;
            supplierGroups[batch.supplierId].totalDefects += batch.defectsCount;
            supplierGroups[batch.supplierId].onTimeCount += batch.onTimeDelivery ? 1 : 0;
            supplierGroups[batch.supplierId].totalReworkCost += batch.reworkCost;
        });

        // Calculate scores
        const supplierScores = Object.values(supplierGroups).map(supplier => {
            const batchCount = supplier.batches.length;
            const defectRate = (supplier.totalDefects / supplier.totalOrders * 100);
            const onTimeRate = (supplier.onTimeCount / batchCount * 100);
            const avgInspectionScore = supplier.batches.reduce((sum, b) => sum + b.inspectionScore, 0) / batchCount;

            // Weighted scoring (Quality: 40%, On-Time: 30%, Cost: 20%, Inspection: 10%)
            const qualityScore = Math.max(0, 100 - defectRate * 10);
            const deliveryScore = onTimeRate;
            const costScore = Math.max(0, 100 - (supplier.totalReworkCost / supplier.totalOrders * 2));
            const inspectionScoreNorm = avgInspectionScore;

            const overallScore = (qualityScore * 0.4) + (deliveryScore * 0.3) + (costScore * 0.2) + (inspectionScoreNorm * 0.1);

            return {
                supplierId: supplier.supplierId,
                supplierName: supplier.supplierName,
                location: supplier.location,
                specialty: supplier.specialty,
                batchCount: batchCount,
                totalUnits: supplier.totalOrders,
                defectRate: Math.round(defectRate * 100) / 100,
                onTimeRate: Math.round(onTimeRate * 10) / 10,
                avgInspectionScore: Math.round(avgInspectionScore),
                reworkCost: supplier.totalReworkCost,
                scores: {
                    quality: Math.round(qualityScore),
                    delivery: Math.round(deliveryScore),
                    cost: Math.round(costScore),
                    inspection: Math.round(inspectionScoreNorm)
                },
                overallScore: Math.round(overallScore),
                grade: overallScore >= 85 ? 'A' : overallScore >= 70 ? 'B' : overallScore >= 55 ? 'C' : 'D',
                status: overallScore >= 85 ? 'Excellent' : overallScore >= 70 ? 'Good' : overallScore >= 55 ? 'Needs Improvement' : 'At Risk',
                recommendation: generateSupplierRecommendation(qualityScore, onTimeRate, defectRate)
            };
        });

        return supplierScores.sort((a, b) => b.overallScore - a.overallScore);
    }

    function generateSupplierRecommendation(qualityScore, onTimeRate, defectRate) {
        const recommendations = [];

        if (defectRate > 5) {
            recommendations.push('Implement quality improvement program');
        }
        if (onTimeRate < 85) {
            recommendations.push('Review production planning and logistics');
        }
        if (qualityScore < 70) {
            recommendations.push('Consider supplier audit and corrective action');
        }

        return recommendations.length > 0 ? recommendations : ['Maintain current standards'];
    }

    // ============== DEFECT ANALYSIS (PARETO) ==============
    function analyzeDefects() {
        const returns = window.uniqloData.getReturns();
        const qualityReturns = returns.filter(r =>
            r.reasonCode === 'QUALITY_DEFECT' ||
            r.reasonCode === 'COLOR_MISMATCH' ||
            r.reasonCode === 'NOT_AS_EXPECTED'
        );

        // Group by reason
        const reasonCounts = {};
        qualityReturns.forEach(ret => {
            if (!reasonCounts[ret.reasonCode]) {
                reasonCounts[ret.reasonCode] = {
                    code: ret.reasonCode,
                    label: ret.reasonLabel,
                    count: 0,
                    cost: 0
                };
            }
            reasonCounts[ret.reasonCode].count += 1;
            reasonCounts[ret.reasonCode].cost += ret.refundAmount;
        });

        // Sort by count (Pareto)
        const sorted = Object.values(reasonCounts).sort((a, b) => b.count - a.count);
        const total = sorted.reduce((sum, r) => sum + r.count, 0);

        let cumulative = 0;
        const paretoData = sorted.map(item => {
            cumulative += item.count;
            return {
                ...item,
                percentage: Math.round(item.count / total * 100),
                cumulativePercent: Math.round(cumulative / total * 100)
            };
        });

        return {
            paretoChart: paretoData,
            totalDefects: total,
            totalCost: sorted.reduce((sum, r) => sum + r.cost, 0),
            top3Causes: paretoData.slice(0, 3),
            insight: `${paretoData[0]?.label || 'Unknown'} accounts for ${paretoData[0]?.percentage || 0}% of quality issues`
        };
    }

    // ============== SPC - STATISTICAL PROCESS CONTROL ==============
    function calculateSPCMetrics(metricType = 'defect_rate') {
        const supplierData = window.uniqloData.getSuppliers();

        // Get defect rates over time
        const dataPoints = supplierData.map(batch => ({
            date: batch.productionDate,
            value: batch.defectRate,
            batchId: batch.batchId,
            supplierId: batch.supplierId
        })).sort((a, b) => new Date(a.date) - new Date(b.date));

        // Calculate control limits
        const values = dataPoints.map(d => d.value);
        const mean = values.reduce((sum, v) => sum + v, 0) / values.length;
        const stdDev = Math.sqrt(values.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) / values.length);

        const UCL = mean + 3 * stdDev; // Upper Control Limit
        const LCL = Math.max(0, mean - 3 * stdDev); // Lower Control Limit
        const UWL = mean + 2 * stdDev; // Upper Warning Limit
        const LWL = Math.max(0, mean - 2 * stdDev); // Lower Warning Limit

        // Identify out-of-control points
        const controlStatus = dataPoints.map(point => ({
            ...point,
            status: point.value > UCL ? 'Out of Control (High)' :
                point.value < LCL ? 'Out of Control (Low)' :
                    point.value > UWL ? 'Warning (High)' :
                        point.value < LWL ? 'Warning (Low)' : 'In Control',
            outOfControl: point.value > UCL || point.value < LCL
        }));

        const outOfControlCount = controlStatus.filter(p => p.outOfControl).length;

        return {
            metric: metricType,
            dataPoints: controlStatus.slice(-30), // Last 30 points
            statistics: {
                mean: Math.round(mean * 100) / 100,
                stdDev: Math.round(stdDev * 100) / 100,
                UCL: Math.round(UCL * 100) / 100,
                LCL: Math.round(LCL * 100) / 100,
                UWL: Math.round(UWL * 100) / 100,
                LWL: Math.round(LWL * 100) / 100
            },
            processCapability: {
                Cp: 1.33, // Simulated - would calculate from spec limits
                Cpk: 1.15,
                status: 'Capable'
            },
            alerts: outOfControlCount > 0 ? [{
                type: 'OUT_OF_CONTROL',
                count: outOfControlCount,
                message: `${outOfControlCount} batches exceeded control limits - investigate root cause`
            }] : []
        };
    }

    // ============== CAPA - CORRECTIVE AND PREVENTIVE ACTIONS ==============
    function generateCAPA() {
        const defectAnalysis = analyzeDefects();
        const supplierScores = calculateSupplierScores();
        const spcData = calculateSPCMetrics();

        const capaItems = [];
        let capaId = 1;

        // Generate CAPA for top defects
        defectAnalysis.top3Causes.forEach(defect => {
            capaItems.push({
                capaId: `CAPA-${String(capaId++).padStart(4, '0')}`,
                type: 'Corrective',
                priority: defect.percentage > 30 ? 'Critical' : defect.percentage > 15 ? 'High' : 'Medium',
                issue: defect.label,
                category: 'Quality',
                rootCause: `High incidence of ${defect.label.toLowerCase()} in products`,
                correctiveAction: getCorrectiveAction(defect.code),
                preventiveAction: getPreventiveAction(defect.code),
                owner: 'Quality Team',
                targetDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                status: 'Open',
                impactEstimate: `₹${Math.round(defect.cost).toLocaleString()} potential savings`
            });
        });

        // Generate CAPA for poor suppliers
        supplierScores.filter(s => s.grade === 'D' || s.grade === 'C').forEach(supplier => {
            capaItems.push({
                capaId: `CAPA-${String(capaId++).padStart(4, '0')}`,
                type: 'Preventive',
                priority: supplier.grade === 'D' ? 'Critical' : 'High',
                issue: `Supplier ${supplier.supplierName} performance below standard`,
                category: 'Supplier',
                rootCause: supplier.defectRate > 5 ? 'High defect rate' : 'Delivery delays',
                correctiveAction: 'Schedule supplier audit and improvement meeting',
                preventiveAction: 'Implement supplier quality monitoring program',
                owner: 'Procurement',
                targetDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                status: 'Open',
                impactEstimate: `Reduce defects by ${Math.round(supplier.defectRate / 2)}%`
            });
        });

        // Generate CAPA for SPC alerts
        spcData.alerts.forEach(alert => {
            capaItems.push({
                capaId: `CAPA-${String(capaId++).padStart(4, '0')}`,
                type: 'Corrective',
                priority: 'High',
                issue: alert.message,
                category: 'Process',
                rootCause: 'Process variation exceeds control limits',
                correctiveAction: 'Investigate and identify special causes',
                preventiveAction: 'Update process controls and monitoring',
                owner: 'Operations',
                targetDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                status: 'Open',
                impactEstimate: 'Reduce process variation'
            });
        });

        return {
            openCAPAs: capaItems.filter(c => c.status === 'Open').length,
            criticalCAPAs: capaItems.filter(c => c.priority === 'Critical').length,
            items: capaItems,
            summary: {
                byCategory: {
                    Quality: capaItems.filter(c => c.category === 'Quality').length,
                    Supplier: capaItems.filter(c => c.category === 'Supplier').length,
                    Process: capaItems.filter(c => c.category === 'Process').length
                },
                byPriority: {
                    Critical: capaItems.filter(c => c.priority === 'Critical').length,
                    High: capaItems.filter(c => c.priority === 'High').length,
                    Medium: capaItems.filter(c => c.priority === 'Medium').length
                }
            }
        };
    }

    function getCorrectiveAction(defectCode) {
        const actions = {
            'QUALITY_DEFECT': 'Implement additional QC checkpoints during production',
            'SIZE_ISSUE': 'Review and calibrate sizing specifications with supplier',
            'COLOR_MISMATCH': 'Mandate color matching against physical swatches before shipping',
            'NOT_AS_EXPECTED': 'Update product photography and descriptions for accuracy',
            'WRONG_PRODUCT': 'Audit warehouse picking process and implement barcode verification'
        };
        return actions[defectCode] || 'Investigate root cause and implement fixes';
    }

    function getPreventiveAction(defectCode) {
        const actions = {
            'QUALITY_DEFECT': 'Establish supplier quality certification program',
            'SIZE_ISSUE': 'Provide detailed size guides and fit recommendations to customers',
            'COLOR_MISMATCH': 'Implement color consistency testing in incoming QC',
            'NOT_AS_EXPECTED': 'Add customer reviews and Q&A to product pages',
            'WRONG_PRODUCT': 'Deploy automated inventory management system'
        };
        return actions[defectCode] || 'Develop preventive controls and training';
    }

    // ============== QUALITY DASHBOARD DATA ==============
    function getQualityDashboard() {
        const supplierScores = calculateSupplierScores();
        const defectAnalysis = analyzeDefects();
        const spcData = calculateSPCMetrics();
        const capaData = generateCAPA();
        const returns = window.uniqloData.getReturns();
        const transactions = window.uniqloData.getTransactions();

        const returnRate = (returns.length / transactions.length * 100);
        const qualityReturns = returns.filter(r => r.reasonCode === 'QUALITY_DEFECT').length;

        return {
            kpis: {
                overallReturnRate: Math.round(returnRate * 10) / 10,
                qualityDefectRate: Math.round(qualityReturns / transactions.length * 100 * 10) / 10,
                avgSupplierScore: Math.round(supplierScores.reduce((sum, s) => sum + s.overallScore, 0) / supplierScores.length),
                openCAPAs: capaData.openCAPAs,
                criticalAlerts: capaData.criticalCAPAs + spcData.alerts.length
            },
            supplierScores: supplierScores,
            defectPareto: defectAnalysis,
            spcCharts: spcData,
            capaTracker: capaData,
            recommendations: [
                {
                    priority: 'High',
                    area: 'Size Issues',
                    action: 'Implement AI-powered size recommendation on product pages',
                    impact: 'Reduce size-related returns by 25-30%'
                },
                {
                    priority: 'Medium',
                    area: 'Supplier Quality',
                    action: 'Onboard backup suppliers for categories with quality issues',
                    impact: 'Reduce supply chain risk and improve quality options'
                },
                {
                    priority: 'Medium',
                    area: 'Process Control',
                    action: 'Automate QC data collection for real-time SPC monitoring',
                    impact: 'Faster detection of quality deviations'
                }
            ]
        };
    }

    // ============== PUBLIC API ==============
    return {
        calculateSupplierScores,
        analyzeDefects,
        calculateSPCMetrics,
        generateCAPA,
        getQualityDashboard
    };
})();

window.tqmModule = TQMModule;
