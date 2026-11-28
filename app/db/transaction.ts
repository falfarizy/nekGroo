import { neonConfig } from "@neondatabase/serverless";
import { config } from "dotenv";
import { drizzle } from "drizzle-orm/neon-serverless";
import ws from "ws";

import * as schema from "./schema";

config({ path: ".env", quiet: true });

// neon-http tidak mendukung transaksi interaktif, jadi checkout memakai WebSocket.
neonConfig.webSocketConstructor = ws;

function createTxDb() {
    const connectionString = process.env.DATABASE_URL;

    if (!connectionString) {
        throw new Error("DATABASE_URL tidak ditemukan. Pastikan .env berisi Neon pooled URL.");
    }

    return drizzle({
        connection: connectionString,
        ws,
        schema,
    });
}

type TxDb = ReturnType<typeof createTxDb>;

let cachedTxDb: TxDb | undefined;

// Lazy supaya import modul tidak mengharuskan env tersedia saat build.
export function getTxDb(): TxDb {
    if (!cachedTxDb) cachedTxDb = createTxDb();
    return cachedTxDb;
}
