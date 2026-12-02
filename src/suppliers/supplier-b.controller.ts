import { Router, Request, Response } from 'express';
import { supplierBHotels } from './supplier.data';

const router = Router();

router.get('/hotels', (req: Request, res: Response) => {
  try {
    const city = req.query.city as string;

    if (!city) {
      return res.status(400).json({
        message: 'City query parameter is required',
      });
    }

    const hotels = supplierBHotels.filter(
      (hotel) =>
        hotel.city.toLowerCase() === city.toLowerCase(),
    );

    return res.status(200).json(hotels);
  } catch (error) {
    return res.status(500).json({
      message: 'Supplier B failed to fetch hotels',
    });
  }
});

export default router;