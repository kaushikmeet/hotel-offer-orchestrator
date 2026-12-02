"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.hotelOfferWorkflow = hotelOfferWorkflow;
const workflow_1 = require("@temporalio/workflow");
const { fetchSupplierA, fetchSupplierB, saveHotelOffers, } = (0, workflow_1.proxyActivities)({
    startToCloseTimeout: '30 seconds',
    retry: {
        initialInterval: '1 second',
        maximumInterval: '10 seconds',
        maximumAttempts: 3,
    },
});
async function hotelOfferWorkflow(city) {
    // Fetch both suppliers concurrently.
    const [supplierAHotels, supplierBHotels] = await Promise.all([
        fetchSupplierA(city),
        fetchSupplierB(city),
    ]);
    // Convert supplier responses into a common format.
    const allHotels = [
        ...supplierAHotels.map((hotel) => ({
            name: hotel.name,
            price: hotel.price,
            supplier: 'Supplier A',
            commissionPct: hotel.commissionPct,
        })),
        ...supplierBHotels.map((hotel) => ({
            name: hotel.name,
            price: hotel.price,
            supplier: 'Supplier B',
            commissionPct: hotel.commissionPct,
        })),
    ];
    // Find the cheapest offer for each hotel.
    const cheapestHotels = new Map();
    for (const hotel of allHotels) {
        const key = hotel.name.trim().toLowerCase();
        const existingHotel = cheapestHotels.get(key);
        if (!existingHotel || hotel.price < existingHotel.price) {
            cheapestHotels.set(key, hotel);
        }
    }
    const finalOffers = Array.from(cheapestHotels.values());
    // Save deduplicated offers in Redis.
    await saveHotelOffers(city, finalOffers);
    return finalOffers;
}
//# sourceMappingURL=workflows.js.map