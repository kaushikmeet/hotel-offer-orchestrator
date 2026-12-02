
import type { Hotel, HotelOffer } from '../types/hotel.types';
import { redis } from '../config/redis';

const SUPPLIER_A_URL =
  process.env.SUPPLIER_A_URL || 'http://localhost:3000/supplierA';

const SUPPLIER_B_URL =
  process.env.SUPPLIER_B_URL || 'http://localhost:3000/supplierB';

// Common supplier API function
async function fetchHotels(
  supplierUrl: string,
  city: string,
): Promise<Hotel[]> {
  const url = `${supplierUrl}/hotels?city=${encodeURIComponent(city)}`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(
      `Supplier API failed: ${response.status} ${response.statusText}`,
    );
  }

  return (await response.json()) as Hotel[];
}

// Fetch Supplier A hotels
export async function fetchSupplierA(city: string): Promise<Hotel[]> {
  console.log('Calling Supplier A:', city);

  const hotels = await fetchHotels(SUPPLIER_A_URL, city);

  console.log('Supplier A response:', hotels.length, hotels);

  return hotels;
}

export async function fetchSupplierB(city: string): Promise<Hotel[]> {
  console.log('Calling Supplier B:', city);

  const hotels = await fetchHotels(SUPPLIER_B_URL, city);

  console.log('Supplier B response:', hotels.length, hotels);

  return hotels;
}

// Save deduplicated hotel offers in Redis
export async function saveHotelOffers(
  city: string,
  hotels: HotelOffer[],
): Promise<void> {
  const redisKey = `hotel-offers:${city.toLowerCase()}`;

  console.log('Saving hotels to Redis:', hotels.length);
  console.log('Redis key:', redisKey);

  await redis.del(redisKey);

  if (hotels.length === 0) {
    console.log('No hotels available to save');
    return;
  }

  const values = hotels.flatMap((hotel) => [
    hotel.price,
    JSON.stringify(hotel),
  ]);

  const result = await redis.zadd(redisKey, ...values);

  console.log('Redis ZADD result:', result);
  console.log('Redis saved count:', await redis.zcard(redisKey));
}

// Close Redis connection when the worker shuts down
export async function closeRedisConnection(): Promise<void> {
  await redis.quit();
}
