"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const router = (0, express_1.Router)();
const SUPPLIER_A_URL = process.env.SUPPLIER_A_URL || 'http://localhost:3000/supplierA';
const SUPPLIER_B_URL = process.env.SUPPLIER_B_URL || 'http://localhost:3000/supplierB';
const HEALTH_CHECK_CITY = process.env.HEALTH_CHECK_CITY || 'delhi';
async function checkSupplier(supplierName, supplierUrl) {
    const startTime = Date.now();
    try {
        const url = `${supplierUrl}/hotels?city=${encodeURIComponent(HEALTH_CHECK_CITY)}`;
        const response = await fetch(url, {
            signal: AbortSignal.timeout(5000),
        });
        const responseTimeMs = Date.now() - startTime;
        if (!response.ok) {
            return {
                supplier: supplierName,
                status: 'unhealthy',
                responseTimeMs,
                message: `Supplier returned HTTP ${response.status}`,
            };
        }
        const data = await response.json();
        if (!Array.isArray(data)) {
            return {
                supplier: supplierName,
                status: 'unhealthy',
                responseTimeMs,
                message: 'Invalid supplier response format',
            };
        }
        return {
            supplier: supplierName,
            status: 'healthy',
            responseTimeMs,
            message: 'Supplier API is responding successfully',
        };
    }
    catch (error) {
        return {
            supplier: supplierName,
            status: 'unhealthy',
            responseTimeMs: Date.now() - startTime,
            message: error instanceof Error ? error.message : 'Unknown supplier error',
        };
    }
}
router.get('/health/suppliers', async (_req, res) => {
    const [supplierA, supplierB] = await Promise.all([
        checkSupplier('Supplier A', SUPPLIER_A_URL),
        checkSupplier('Supplier B', SUPPLIER_B_URL),
    ]);
    const suppliers = [supplierA, supplierB];
    const healthyCount = suppliers.filter((supplier) => supplier.status === 'healthy').length;
    const overallStatus = healthyCount === suppliers.length
        ? 'healthy'
        : healthyCount === 0
            ? 'unhealthy'
            : 'degraded';
    res.status(healthyCount === suppliers.length ? 200 : 503).json({
        success: healthyCount === suppliers.length,
        status: overallStatus,
        timestamp: new Date().toISOString(),
        suppliers,
    });
});
exports.default = router;
//# sourceMappingURL=supplier-health.controller.js.map