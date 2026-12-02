
import dotenv from 'dotenv';
dotenv.config();

import {
  Client,
  Connection,
} from '@temporalio/client';

const TEMPORAL_ADDRESS =
  process.env.TEMPORAL_ADDRESS || 'localhost:7233';

const TEMPORAL_NAMESPACE =
  process.env.TEMPORAL_NAMESPACE || 'default';

export const HOTEL_TASK_QUEUE =
  'hotel-offer-task-queue';

let temporalClient: Client | null = null;

export async function getTemporalClient(): Promise<Client> {
  if (temporalClient) {
    return temporalClient;
  }

  const connection = await Connection.connect({
    address: TEMPORAL_ADDRESS,
  });

  temporalClient = new Client({
    connection,
    namespace: TEMPORAL_NAMESPACE,
  });

  return temporalClient;
}
