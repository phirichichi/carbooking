// backend/src/server.ts
import app from "./main.js";

const PORT = Number(process.env.PORT) || 5000;

app.listen(PORT, "0.0.0.0", () => {
  console.log("================================");
  console.log("       CARBOOKING BACKEND");
  console.log("================================");
  console.log(`Server running on port ${PORT}`);
  console.log(`Health: http://localhost:${PORT}/api/health`);
});
