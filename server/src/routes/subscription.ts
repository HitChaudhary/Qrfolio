import { Router } from "express";
import { getMySubscription } from "../controllers/subscription";
import { requireAuth } from "../middleware/auth";
import { requireDb, requireJwtConfig } from "../middleware/guards";
import { asyncHandler } from "../utils/asyncHandler";

const router = Router();

// Customer read-only subscription access (never exposes write endpoints)
router.use(requireDb, requireJwtConfig, requireAuth);
router.get("/me", asyncHandler(getMySubscription));

export default router;
