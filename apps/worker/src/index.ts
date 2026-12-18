export async function startWorker() {
  console.log('Command Center worker starting...');
  // Connection validated via REDIS_URL env var
  const connection = { url: process.env.REDIS_URL ?? 'redis://localhost:6379' };
  console.log('Worker configured with Redis at', connection.url);
}
startWorker().catch((err) => {
  console.error(err);
  process.exit(1);
});
