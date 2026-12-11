import { Router } from "express";
import { pool } from "../db.js"
import { parseId, validateProject } from "../validation.js";
const router = Router();

const DEMO_USER_ID = 1;
const SELECT_PROJECT = `
    SELECT p.id, p.title, p.status, p.description, p.category_id, 
        c.name AS category_name, p.created_at
    FROM personal_projects.projects p
    LEFT JOIN personal_projects.categories c ON c.id = p.category_id
`;

async function getProject(id, userId) {
    const [rows] = await pool.query(
        `${SELECT_PROJECT} WHERE p.id = ? AND p.user_id = ?`,
        [id, userId]
    );
    return rows.length ? rows[0] : null;
}

async function loadProject(req, res) {
    const id = parseId(req.params.id);
    if (!id) {
        res.status(400).json({ error: "Invalid ID" });
        return null;
    }
    const project = await getProject(id, DEMO_USER_ID);
    if (!project) {
        res.status(404).json({ error: "Project does not exist" });
        return null;
    }
    return project;
}

router.get("/", async (req, res) => {
    const [rows] = await pool.query(
        `${SELECT_PROJECT} WHERE p.user_id = ? ORDER BY p.status ASC, p.created_at DESC, p.id
DESC`,
        [DEMO_USER_ID]
    );
    res.json(rows);
});

router.get("/:id", async (req, res) => {
    const project = await loadProject(req, res);
    if (project) res.json(project);
});


router.post("/", async (req, res) => {
    const { error, data } = validateProject(req.body ?? {});
    if (error && error.length > 0) {
        return res.status(400).json({ error: error.join("; ") });
    }
    const [result] = await pool.query(
        `INSERT INTO personal_projects.projects (user_id, category_id, title, status, description)
VALUES (?, ?, ?, ?, ?)`,
        [DEMO_USER_ID, data.category_id, data.title, data.status, data.description]
    );
    res.status(201).json(await getProject(result.insertId, DEMO_USER_ID));
});

router.patch("/:id", async (req, res) => {
    const project = await loadProject(req, res);
    if (!project) return;
    const { error, data } = validateProject(req.body ?? {}, { partial: true });
    if (error && error.length > 0) {
        return res.status(400).json({ error: error.join("; ") });
    }
    const coloane = Object.keys(data);
    if (coloane.length === 0) {
        return res.status(400).json({ error: "Nothing to update" });
    }
    const set = coloane.map((col) => `${col} = ?`).join(", ");
    await pool.query(
        `UPDATE personal_projects.projects SET ${set} WHERE id = ? AND user_id = ?`,
        [...coloane.map((col) => data[col]), project.id, DEMO_USER_ID]
    );
    res.json(await getProject(project.id, DEMO_USER_ID));
});

router.delete("/:id", async (req, res) => {
    const project = await loadProject(req, res);
    if (!project) return;
    await pool.query("DELETE FROM personal_projects.projects WHERE id = ? AND user_id = ?", [
        project.id,
        DEMO_USER_ID,
    ]);
    res.status(204).end();
});
export default router;