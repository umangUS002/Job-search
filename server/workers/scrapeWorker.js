import { Worker } from "bullmq";
import { redisConnection } from "../configs/redis.js";
import { processCompany } from "../services/processCompany.js";
import connectDB from "../configs/db.js";

console.log("🚀 Worker starting...");
await connectDB();

new Worker("scraperQueue", processCompany, { connection: redisConnection });
