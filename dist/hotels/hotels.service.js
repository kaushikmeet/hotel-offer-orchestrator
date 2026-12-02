"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.HotelsService = void 0;
const crypto_1 = require("crypto");
const temporal_1 = require("../config/temporal");
const redis_1 = require("../config/redis");
const workflows_1 = require("../temporal/workflows");
class HotelsService {
    async getHotels(city, minPrice, maxPrice) {
        const normalizedCity = city.trim().toLowerCase();
        const redisKey = `hotel-offers:${normalizedCity}`;
        console.log('========== HOTEL API START ==========');
        console.log('Requested city:', normalizedCity);
        console.log('API Redis status:', redis_1.redis.status);
        console.log('API Redis keys before workflow:', await redis_1.redis.keys('hotel-offers:*'));
        // 1. Connect to Temporal
        const temporalClient = await (0, temporal_1.getTemporalClient)();
        // 2. Start workflow
        const workflowId = `hotel-offers-${normalizedCity}-${(0, crypto_1.randomUUID)()}`;
        const workflowHandle = await temporalClient.workflow.start(workflows_1.hotelOfferWorkflow, {
            taskQueue: temporal_1.HOTEL_TASK_QUEUE,
            workflowId,
            args: [normalizedCity],
        });
        console.log('Workflow started:', workflowId);
        // 3. Wait for workflow completion
        const workflowResult = await workflowHandle.result();
        console.log('Workflow completed');
        console.log('Workflow returned:', workflowResult);
        // 4. Check Redis after workflow
        const redisKeys = await redis_1.redis.keys('hotel-offers:*');
        console.log('API Redis keys after workflow:', redisKeys);
        const redisCount = await redis_1.redis.zcard(redisKey);
        console.log('API Redis hotel count:', redisCount);
        // 5. Filter hotels inside Redis
        const min = minPrice ?? '-inf';
        const max = maxPrice ?? '+inf';
        const cachedHotels = await redis_1.redis.zrangebyscore(redisKey, min, max);
        console.log('API Redis result:', cachedHotels);
        const hotels = cachedHotels.map((hotel) => JSON.parse(hotel));
        console.log('Final hotel count:', hotels.length);
        console.log('========== HOTEL API END ==========');
        return hotels;
    }
}
exports.HotelsService = HotelsService;
//# sourceMappingURL=hotels.service.js.map