"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const supplier_a_controller_1 = __importDefault(require("./suppliers/supplier-a.controller"));
const supplier_b_controller_1 = __importDefault(require("./suppliers/supplier-b.controller"));
const hotels_controller_1 = __importDefault(require("./hotels/hotels.controller"));
const health_controller_1 = __importDefault(require("./health/health.controller"));
const supplier_health_controller_1 = __importDefault(require("./suppliers/supplier-health.controller"));
const app = (0, express_1.default)();
app.use((0, cors_1.default)());
app.use(express_1.default.json());
// Supplier mock APIs
app.use('/supplierA', supplier_a_controller_1.default);
app.use('/supplierB', supplier_b_controller_1.default);
app.use('/api', hotels_controller_1.default);
app.use('/health', health_controller_1.default);
app.use('/api', supplier_health_controller_1.default);
app.get('/', (req, res) => {
    res.json({
        message: 'Hotel Offer Orchestrator API is running',
    });
});
exports.default = app;
//# sourceMappingURL=app.js.map