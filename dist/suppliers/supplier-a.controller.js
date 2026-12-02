"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const supplier_data_1 = require("./supplier.data");
const router = (0, express_1.Router)();
router.get('/hotels', (req, res) => {
    try {
        const city = req.query.city;
        if (!city) {
            return res.status(400).json({
                message: 'City query parameter is required',
            });
        }
        const hotels = supplier_data_1.supplierAHotels.filter((hotel) => hotel.city.toLowerCase() === city.toLowerCase());
        return res.status(200).json(hotels);
    }
    catch (error) {
        return res.status(500).json({
            message: 'Supplier A failed to fetch hotels',
        });
    }
});
exports.default = router;
//# sourceMappingURL=supplier-a.controller.js.map