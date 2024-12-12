import express from "express";

import {
    getOpenClasses,
    getClassTimes
} from '../controllers/course.controllers.js';

const router = express.Router();

router.get('/open', getOpenClasses);
router.get('/times', getClassTimes);

export { router as courseRouter };