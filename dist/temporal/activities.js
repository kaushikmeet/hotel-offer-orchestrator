"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.fetchSupplierA = fetchSupplierA;
exports.fetchSupplierB = fetchSupplierB;
exports.saveHotelOffers = saveHotelOffers;
exports.closeRedisConnection = closeRedisConnection;
const redis_1 = require("../config/redis");
const SUPPLIER_A_URL = process.env.SUPPLIER_A_URL || 'http://localhost:3000/supplierA';
const SUPPLIER_B_URL = process.env.SUPPLIER_B_URL || 'http://localhost:3000/supplierB';
// Common supplier API function
async function fetchHotels(supplierUrl, city) {
    const url = `${supplierUrl}/hotels?city=${encodeURIComponent(city)}`;
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`Supplier API failed: ${response.status} ${response.statusText}`);
    }
    return (await response.json());
}
// Fetch Supplier A hotels
async function fetchSupplierA(city) {
    console.log('Calling Supplier A:', city);
    const hotels = await fetchHotels(SUPPLIER_A_URL, city);
    console.log('Supplier A response:', hotels.length, hotels);
    return hotels;
}
async function fetchSupplierB(city) {
    console.log('Calling Supplier B:', city);
    const hotels = await fetchHotels(SUPPLIER_B_URL, city);
    console.log('Supplier B response:', hotels.length, hotels);
    return hotels;
}
// Save deduplicated hotel offers in Redis
async function saveHotelOffers(city, hotels) {
    const redisKey = `hotel-offers:${city.toLowerCase()}`;
    console.log('Saving hotels to Redis:', hotels.length);
    console.log('Redis key:', redisKey);
    await redis_1.redis.del(redisKey);
    if (hotels.length === 0) {
        console.log('No hotels available to save');
        return;
    }
    const values = hotels.flatMap((hotel) => [
        hotel.price,
        JSON.stringify(hotel),
    ]);
    const result = await redis_1.redis.zadd(redisKey, ...values);
    console.log('Redis ZADD result:', result);
    console.log('Redis saved count:', await redis_1.redis.zcard(redisKey));
}
// Close Redis connection when the worker shuts down
async function closeRedisConnection() {
    await redis_1.redis.quit();
}
//# sourceMappingURL=activities.js.map