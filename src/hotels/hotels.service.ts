
import { randomUUID } from 'crypto';
import {
  getTemporalClient,
  HOTEL_TASK_QUEUE,
} from '../config/temporal';
import { redis } from '../config/redis';
import { hotelOfferWorkflow } from '../temporal/workflows';
import type { HotelOffer } from '../types/hotel.types';

export class HotelsService {
  async getHotels(
    city: string,
    minPrice?: number,
    maxPrice?: number,
  ): Promise<HotelOffer[]> {
    const normalizedCity = city.trim().toLowerCase();

    const redisKey = `hotel-offers:${normalizedCity}`;

    console.log('========== HOTEL API START ==========');
    console.log('Requested city:', normalizedCity);
    console.log('API Redis status:', redis.status);
    console.log('API Redis keys before workflow:', await redis.keys('hotel-offers:*'));

    // 1. Connect to Temporal
    const temporalClient = await getTemporalClient();

    // 2. Start workflow
    const workflowId =
      `hotel-offers-${normalizedCity}-${randomUUID()}`;

    const workflowHandle = await temporalClient.workflow.start(
      hotelOfferWorkflow,
      {
        taskQueue: HOTEL_TASK_QUEUE,
        workflowId,
        args: [normalizedCity],
      },
    );

    console.log('Workflow started:', workflowId);

    // 3. Wait for workflow completion
    const workflowResult = await workflowHandle.result();

    console.log('Workflow completed');
    console.log('Workflow returned:', workflowResult);

    // 4. Check Redis after workflow
    const redisKeys = await redis.keys('hotel-offers:*');

    console.log('API Redis keys after workflow:', redisKeys);

    const redisCount = await redis.zcard(redisKey);

    console.log('API Redis hotel count:', redisCount);

    // 5. Filter hotels inside Redis
    const min = minPrice ?? '-inf';
    const max = maxPrice ?? '+inf';

    const cachedHotels = await redis.zrangebyscore(
      redisKey,
      min,
      max,
    );

    console.log('API Redis result:', cachedHotels);

    const hotels = cachedHotels.map(
      (hotel) => JSON.parse(hotel) as HotelOffer,
    );

    console.log('Final hotel count:', hotels.length);
    console.log('========== HOTEL API END ==========');

    return hotels;
  }
}
