"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.HOTEL_TASK_QUEUE = void 0;
exports.getTemporalClient = getTemporalClient;
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const client_1 = require("@temporalio/client");
const TEMPORAL_ADDRESS = process.env.TEMPORAL_ADDRESS || 'localhost:7233';
const TEMPORAL_NAMESPACE = process.env.TEMPORAL_NAMESPACE || 'default';
exports.HOTEL_TASK_QUEUE = 'hotel-offer-task-queue';
let temporalClient = null;
async function getTemporalClient() {
    if (temporalClient) {
        return temporalClient;
    }
    const connection = await client_1.Connection.connect({
        address: TEMPORAL_ADDRESS,
    });
    temporalClient = new client_1.Client({
        connection,
        namespace: TEMPORAL_NAMESPACE,
    });
    return temporalClient;
}
//# sourceMappingURL=temporal.js.map