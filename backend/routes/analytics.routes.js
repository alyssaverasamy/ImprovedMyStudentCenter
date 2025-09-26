import express from "express";
import {
    calculatePredictedGrade,
    calculateDropImpact,
    calculateComprehensiveDropAnalysisAPI,
    calculateMinimumEffortScenariosAPI
} from "../controllers/analytics.controllers.js";

const router = express.Router();

// Grade calculation endpoint
router.post('/:id/calculate-grade', calculatePredictedGrade);

// Drop analysis endpoints
router.post('/:id/calculate-drop-impact', calculateDropImpact);
router.post('/:id/calculate-comprehensive-drop-analysis', calculateComprehensiveDropAnalysisAPI);

// Grade targets endpoint
router.post('/:id/calculate-minimum-effort-scenarios', calculateMinimumEffortScenariosAPI);

export { router as analyticsRouter };