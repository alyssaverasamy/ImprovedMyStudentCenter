import express from "express";

import {
    getOpenClasses,
    getClassTimes,
    checkSingleSectionConflict,
    getBreadthElectives
} from '../controllers/course.controllers.js';

const router = express.Router();

router.get('/open', getOpenClasses);
router.get('/times', getClassTimes);
router.get('/conflict', checkSingleSectionConflict);
router.get('/breadth', getBreadthElectives);

export { router as courseRouter };