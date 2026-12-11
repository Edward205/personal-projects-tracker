import "dotenv/config";
import app from "./app.js";
import { pool } from "./db.js";
const PORT = Number(process.env.PORT) || 3001;

try {
    await pool.query("SELECT 1");
    console.log("gfd");
    console.log("Connected to DB");
} catch (err) {
    console.error("Can't connect to DB:", err.message);
    process.exit(1);
}
app.listen(PORT, () => {
    console.log(`API running at http://localhost:${PORT}`);
});