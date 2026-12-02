
import { proxyActivities } from '@temporalio/workflow';

import type * as activities from './activities';
import type { Hotel, HotelOffer } from '../types/hotel.types';

const {
  fetchSupplierA,
  fetchSupplierB,
  saveHotelOffers,
} = proxyActivities<typeof activities>({
  startToCloseTimeout: '30 seconds',
  retry: {
    initialInterval: '1 second',
    maximumInterval: '10 seconds',
    maximumAttempts: 3,
  },
});

export async function hotelOfferWorkflow(
  city: string,
): Promise<HotelOffer[]> {

  // Fetch both suppliers concurrently.
  const [supplierAHotels, supplierBHotels] = await Promise.all([
    fetchSupplierA(city),
    fetchSupplierB(city),
  ]);

  // Convert supplier responses into a common format.
  const allHotels: HotelOffer[] = [
    ...supplierAHotels.map((hotel: Hotel) => ({
      name: hotel.name,
      price: hotel.price,
      supplier: 'Supplier A',
      commissionPct: hotel.commissionPct,
    })),
    ...supplierBHotels.map((hotel: Hotel) => ({
      name: hotel.name,
      price: hotel.price,
      supplier: 'Supplier B',
      commissionPct: hotel.commissionPct,
    })),
  ];

  // Find the cheapest offer for each hotel.
  const cheapestHotels = new Map<string, HotelOffer>();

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
