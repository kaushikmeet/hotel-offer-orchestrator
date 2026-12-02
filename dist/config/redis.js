"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.redis = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const ioredis_1 = __importDefault(require("ioredis"));
exports.redis = new ioredis_1.default({
    host: process.env.REDIS_HOST || 'localhost',
    port: Number(process.env.REDIS_PORT || 6379),
    maxRetriesPerRequest: 3,
});
exports.redis.on('connect', () => {
    console.log('Redis connection established');
});
exports.redis.on('ready', () => {
    console.log('Redis is ready to accept commands');
});
exports.redis.on('error', (error) => {
    console.error('Redis connection error:', error.message);
});
exports.redis.on('close', () => {
    console.log('Redis connection closed');
});
//# sourceMappingURL=redis.js.map