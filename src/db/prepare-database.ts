import { migrate } from 'drizzle-orm/expo-sqlite/migrator';

import { bundledDataFiles } from '@/data/data-files';
import { applyDataFile } from '@/db/apply-data-file';
import { db } from '@/db/client';
import migrations from '@/db/migrations/migrations';

export async function prepareDatabase(): Promise<void> {
  await migrate(db, migrations);
  for (const file of bundledDataFiles) applyDataFile(file);
}
