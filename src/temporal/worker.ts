
import dotenv from 'dotenv';
dotenv.config();

import { NativeConnection, Worker } from '@temporalio/worker';
import * as activities from './activities';

async function runWorker(): Promise<void> {
  const address =
    process.env.TEMPORAL_ADDRESS || 'localhost:7233';

  const namespace =
    process.env.TEMPORAL_NAMESPACE || 'default';

  const taskQueue = 'hotel-offer-task-queue';

  const connection = await NativeConnection.connect({
    address,
  });

  try {
    const worker = await Worker.create({
      connection,
      namespace,
      taskQueue,

      // Works with ts-node-dev locally and compiled JS in Docker.
      workflowsPath: require.resolve('./workflows'),

      activities: {
        fetchSupplierA: activities.fetchSupplierA,
        fetchSupplierB: activities.fetchSupplierB,
        saveHotelOffers: activities.saveHotelOffers,
      },
    });

    console.log('Temporal worker started successfully');
    console.log(`Temporal address: ${address}`);
    console.log(`Namespace: ${namespace}`);
    console.log(`Task queue: ${taskQueue}`);

    await worker.run();
  } finally {
    await activities.closeRedisConnection();
    await connection.close();
  }
}

runWorker().catch((error) => {
  console.error('Temporal worker failed:', error);
  process.exit(1);
});
