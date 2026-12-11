import express from "express";
import cors from "cors";
import projectsRouter from "./routes/projects.js";
import categoriesRouter from "./routes/categories.js";
const app = express();
app.use(cors({ origin: process.env.CORS_ORIGIN || "http://localhost:5173" }));
app.use(express.json());
app.get("/health", (req, res) => {
    res.json({ status: "ok" });
});

app.use("/projects", projectsRouter);
app.use("/categorii", categoriesRouter);
app.use((req, res) => {
    res.status(404).json({ error: "Route does not exist" });
});
app.use((err, req, res, next) => {
    if (err.code === "ER_NO_REFERENCED_ROW_2") {
        return res.status(400).json({ error: "Category does not exist" });
    }
    console.error(err);
    const status = err.status || 500;
    res.status(status).json({
        error: status === 500 ? "Interal error" :
            err.message
    });
});
export default app;