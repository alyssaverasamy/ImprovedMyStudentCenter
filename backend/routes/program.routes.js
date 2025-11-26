import express from "express";
import { getProgramPlan, getProgramRequirements } from "../controllers/program.controllers.js";

const router = express.Router(); 

router.get('/:id/requirements', getProgramRequirements);
router.get('/:id/plan', getProgramPlan);

export { router as programRouter };