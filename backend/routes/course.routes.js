import express from "express";

import {
    getOpenClasses,
    getClassTimes,
    checkSingleSectionConflict
} from '../controllers/course.controllers.js';

const router = express.Router();

router.get('/open', getOpenClasses);
router.get('/times', getClassTimes);
router.get('/conflict', checkSingleSectionConflict);

export { router as courseRouter };