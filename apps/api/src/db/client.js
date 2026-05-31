"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDb = getDb;
exports.closeDb = closeDb;
exports.pingDb = pingDb;
const pg_1 = require("pg");
const node_postgres_1 = require("drizzle-orm/node-postgres");
const env_1 = require("../config/env");
const schema = __importStar(require("./schema"));
let pool = null;
let db = null;
function getDb() {
    if (!db) {
        pool = new pg_1.Pool({
            connectionString: env_1.env.DATABASE_URL,
            max: 10,
            idleTimeoutMillis: 30_000,
        });
        db = (0, node_postgres_1.drizzle)(pool, { schema });
    }
    return db;
}
async function closeDb() {
    if (pool) {
        await pool.end();
        pool = null;
        db = null;
    }
}
async function pingDb() {
    try {
        const conn = await (pool ?? (getDb(), pool)).connect();
        try {
            await conn.query('SELECT 1');
        }
        finally {
            conn.release();
        }
        return true;
    }
    catch {
        return false;
    }
}
