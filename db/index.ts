import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";
import { requireEnv } from '@/lib/env'


const pool = new Pool({ connectionString: requireEnv("DATABASE_URL") });
export const db = drizzle(pool, { schema });