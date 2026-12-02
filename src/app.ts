import express from 'express';
import cors from 'cors';

import supplierARoutes from './suppliers/supplier-a.controller';
import supplierBRoutes from './suppliers/supplier-b.controller';
import hotelsRoutes from './hotels/hotels.controller';
import healthRoutes from './health/health.controller';
import supplierHealthRoutes from './suppliers/supplier-health.controller';

const app = express();

app.use(cors());
app.use(express.json());

// Supplier mock APIs
app.use('/supplierA', supplierARoutes);
app.use('/supplierB', supplierBRoutes);
app.use('/api', hotelsRoutes);
app.use('/health', healthRoutes);
app.use('/api', supplierHealthRoutes);

app.get('/', (req, res) => {
  res.json({
    message: 'Hotel Offer Orchestrator API is running',
  });
});

export default app;