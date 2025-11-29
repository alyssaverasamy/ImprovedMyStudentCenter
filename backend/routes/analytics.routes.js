import express from "express";
import {
    calculatePredictedGrade,
    calculateDropImpact,
    calculateComprehensiveDropAnalysisAPI,
    calculateMinimumEffortScenariosAPI,
    calculateAdvancedGradeAPI,
    calculateAdvancedDropAnalysisAPI
} from "../controllers/analytics.controllers.js";

const router = express.Router();

// Grade calculation endpoint
router.post('/:id/calculate-grade', calculatePredictedGrade);

// Drop analysis endpoints
router.post('/:id/calculate-drop-impact', calculateDropImpact);
router.post('/:id/calculate-comprehensive-drop-analysis', calculateComprehensiveDropAnalysisAPI);

// Grade targets endpoint
router.post('/:id/calculate-minimum-effort-scenarios', calculateMinimumEffortScenariosAPI);

// Advanced analytics endpoints
router.post('/:id/advanced-grade-calculation', calculateAdvancedGradeAPI);
router.post('/:id/advanced-drop-analysis', calculateAdvancedDropAnalysisAPI);

export { router as analyticsRouter };