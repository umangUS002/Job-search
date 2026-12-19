// npm run scrape: deletes all jobs, scrapes every company again, then rebuilds the search index.
import "dotenv/config"; // must stay first: the Redis config reads env vars on import
import mongoose from "mongoose";
import { Queue, Worker } from "bullmq";
import { redisConnection } from "../configs/redis.js";
import { esClient } from "../configs/elasticSearch.js";
import connectDB from "../configs/db.js";
import Job from "../models/Job.js";
import { processCompany } from "../services/processCompany.js";
import { discoverGreenhouseCompanies } from "../scraper/utils/discoverCompanies.js";
import { createAndSyncIndex } from "./createIndex.js";

// Separate queue, so a running server's worker does not take these jobs
const QUEUE_NAME = "manualScrape";

const run = async () => {
  await Promise.race([
    redisConnection.ping(),
    new Promise((_, reject) => setTimeout(() => reject(new Error("Cannot reach Redis. Run: docker compose up -d redis")), 10000).unref())
  ]);
  await connectDB();

  const companies = [...await discoverGreenhouseCompanies(), "majorComps"];

  const queue = new Queue(QUEUE_NAME, { connection: redisConnection });
  await queue.obliterate({ force: true }); // drop leftovers from an interrupted run

  console.log("🧹 Deleting old jobs...");
  const { deletedCount } = await Job.deleteMany({});
  console.log(`Deleted ${deletedCount} jobs`);

  await queue.addBulk(companies.map(companySlug => ({ name: "scrape-company", data: { companySlug } })));
  console.log(`Queued ${companies.length} companies`);

  const worker = new Worker(QUEUE_NAME, processCompany, { connection: redisConnection, concurrency: 3 });

  await new Promise((resolve) => {
    let finished = 0;
    const onFinished = () => { if (++finished === companies.length) resolve(); };
    worker.on("completed", onFinished);
    worker.on("failed", onFinished);
  });

  await worker.close();
  await queue.close();

  console.log(`🎉 Scraping done: ${await Job.countDocuments()} jobs in the database`);

  if (await esClient.ping().catch(() => false)) {
    await esClient.indices.delete({ index: "jobs", ignore_unavailable: true }); // remove old search results
    await createAndSyncIndex();
  } else {
    console.log("⚠️ Elasticsearch is not running, so the search index was not updated");
  }
};

run()
  .catch((err) => {
    console.error("❌ Scrape failed:", err.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
    redisConnection.disconnect();
    process.exit();
  });
