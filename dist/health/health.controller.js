"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const router = (0, express_1.Router)();
const SUPPLIER_A_URL = process.env.SUPPLIER_A_URL || 'http://localhost:3000/supplierA';
const SUPPLIER_B_URL = process.env.SUPPLIER_B_URL || 'http://localhost:3000/supplierB';
async function checkSupplier(supplierUrl) {
    const startTime = Date.now();
    try {
        // Your existing supplier mock endpoints require a city parameter.
        const response = await fetch(`${supplierUrl}/hotels?city=delhi`, {
            signal: AbortSignal.timeout(5000),
        });
        const responseTimeMs = Date.now() - startTime;
        if (!response.ok) {
            return {
                status: 'DOWN',
                responseTimeMs,
                message: `HTTP ${response.status}`,
            };
        }
        const data = await response.json();
        if (!Array.isArray(data)) {
            return {
                status: 'DOWN',
                responseTimeMs,
                message: 'Invalid supplier response',
            };
        }
        return {
            status: 'UP',
            responseTimeMs,
            message: 'Supplier is responding successfully',
        };
    }
    catch (error) {
        return {
            status: 'DOWN',
            responseTimeMs: Date.now() - startTime,
            message: error instanceof Error ? error.message : 'Unknown error',
        };
    }
}
router.get('/', async (_req, res) => {
    const [supplierA, supplierB] = await Promise.all([
        checkSupplier(SUPPLIER_A_URL),
        checkSupplier(SUPPLIER_B_URL),
    ]);
    const overallStatus = supplierA.status === 'UP' && supplierB.status === 'UP'
        ? 'healthy'
        : 'degraded';
    const response = {
        status: overallStatus,
        timestamp: new Date().toISOString(),
        suppliers: {
            supplierA,
            supplierB,
        },
    };
    res
        .status(overallStatus === 'healthy' ? 200 : 503)
        .json(response);
});
exports.default = router;
//# sourceMappingURL=health.controller.js.map