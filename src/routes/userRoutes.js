import express from "express";
import { AppDataSource } from "../data-source.js";

const router = express.Router();

router.post("/", async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res
      .status(400)
      .json({ error: "name, email and password are required" });
  }

  try {
    const userRepo = AppDataSource.getRepository("User");
    const user = userRepo.create({ name, email, password });
    const saved = await userRepo.save(user);

    return res.status(201).json({
      id: saved.id,
      name: saved.name,
      email: saved.email,
      createdAt: saved.createdAt,
    });
  } catch (err) {
    const code = err.code || (err.driverError && err.driverError.code);
    if (code === "23505") {
      return res.status(409).json({ error: "Email already registered" });
    }
    return res.status(500).json({ error: err.message });
  }
});

export default router;