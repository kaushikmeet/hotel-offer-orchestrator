
import {
  Router,
  Request,
  Response,
} from 'express';

import { HotelsService } from './hotels.service';

const router = Router();
const hotelsService = new HotelsService();

router.get('/hotels', async (req: Request, res: Response) => {
  try {
    const city = req.query.city;

    if (typeof city !== 'string' || !city.trim()) {
      return res.status(400).json({
        success: false,
        message: 'City query parameter is required',
      });
    }

    const minPrice =
      req.query.minPrice !== undefined
        ? Number(req.query.minPrice)
        : undefined;

    const maxPrice =
      req.query.maxPrice !== undefined
        ? Number(req.query.maxPrice)
        : undefined;

    if (
      (minPrice !== undefined && !Number.isFinite(minPrice)) ||
      (maxPrice !== undefined && !Number.isFinite(maxPrice))
    ) {
      return res.status(400).json({
        success: false,
        message: 'minPrice and maxPrice must be valid numbers',
      });
    }

    if (
      minPrice !== undefined &&
      maxPrice !== undefined &&
      minPrice > maxPrice
    ) {
      return res.status(400).json({
        success: false,
        message: 'minPrice cannot be greater than maxPrice',
      });
    }

    const hotels = await hotelsService.getHotels(
      city,
      minPrice,
      maxPrice,
    );

    return res.status(200).json({
      success: true,
      city: city.toLowerCase(),
      count: hotels.length,
      data: hotels,
    });
  } catch (error) {
    console.error('Failed to fetch hotels:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to fetch hotel offers',
    });
  }
});

export default router;
