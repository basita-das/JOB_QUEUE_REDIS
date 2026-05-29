import express from "express";
import Redis from "ioredis";

const app = express();
const PORT = 3000;

app.use(express.json());

// 1. Redis Client Setup
const redis = new Redis({
  host: "localhost",
  port: 6379,
});

// 2. Queue Key Name
const EMAIL_QUEUE = "queue:email";

// 3. Routes

// POST: Add an email job to the queue (Producer)
app.post("/emails", async (req, res) => {
  const { to, subject, body } = req.body;

  const job = {
    //can have a set of info
    to,
    subject,
    body,
    createdAt: new Date().toISOString(),
  };

  // LPUSH: Add job to the left side of the list
  await redis.lpush(EMAIL_QUEUE, JSON.stringify(job));
  //pushed to the left side of the list, so it will be processed first (LIFO)
  //1
  //2 1
  //3 2 1

  res.json({ success: true, queued: true, job });
});

// GET: Process a job from the queue (Consumer)
app.get("/emails/process", async (req, res) => {
  // RPOP: Remove job from the right side of the list
  const rawJob = await redis.rpop(EMAIL_QUEUE);
  //3 2 1
  //3 2
  //3

  if (!rawJob) {
    return res.json({ message: "No jobs in queue" });
  }

  const job = JSON.parse(rawJob);

  // Simulating email processing
  console.log(`Processing email to: ${job.to}`);

  res.json({ message: "Email processed successfully", job });
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
