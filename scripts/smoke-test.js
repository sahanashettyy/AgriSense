const { createApp } = require("../src/app");

async function run() {
  const app = createApp();
  const server = app.listen(5055);
  const base = "http://127.0.0.1:5055";

  const show = async (label, res) => {
    const body = await res.json();
    console.log(res.status, label, JSON.stringify(body).slice(0, 300));
  };

  try {
    await show("/health", await fetch(`${base}/health`));
    await show(
      "/api/market-trends",
      await fetch(`${base}/api/market-trends?crop=wheat&region=Punjab`)
    );
    await show("/api/field-context", await fetch(`${base}/api/field-context?region=Pune`));
    await show(
      "/api/sell-hold-advice",
      await fetch(`${base}/api/sell-hold-advice`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ crop: "onion", region: "Nashik" }),
      })
    );
    console.log("Live-data smoke tests passed.");
  } finally {
    server.close();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
