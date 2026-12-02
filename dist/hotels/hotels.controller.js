"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const hotels_service_1 = require("./hotels.service");
const router = (0, express_1.Router)();
const hotelsService = new hotels_service_1.HotelsService();
router.get('/hotels', async (req, res) => {
    try {
        const city = req.query.city;
        if (typeof city !== 'string' || !city.trim()) {
            return res.status(400).json({
                success: false,
                message: 'City query parameter is required',
            });
        }
        const minPrice = req.query.minPrice !== undefined
            ? Number(req.query.minPrice)
            : undefined;
        const maxPrice = req.query.maxPrice !== undefined
            ? Number(req.query.maxPrice)
            : undefined;
        if ((minPrice !== undefined && !Number.isFinite(minPrice)) ||
            (maxPrice !== undefined && !Number.isFinite(maxPrice))) {
            return res.status(400).json({
                success: false,
                message: 'minPrice and maxPrice must be valid numbers',
            });
        }
        if (minPrice !== undefined &&
            maxPrice !== undefined &&
            minPrice > maxPrice) {
            return res.status(400).json({
                success: false,
                message: 'minPrice cannot be greater than maxPrice',
            });
        }
        const hotels = await hotelsService.getHotels(city, minPrice, maxPrice);
        return res.status(200).json({
            success: true,
            city: city.toLowerCase(),
            count: hotels.length,
            data: hotels,
        });
    }
    catch (error) {
        console.error('Failed to fetch hotels:', error);
        return res.status(500).json({
            success: false,
            message: 'Failed to fetch hotel offers',
        });
    }
});
exports.default = router;
//# sourceMappingURL=hotels.controller.js.map