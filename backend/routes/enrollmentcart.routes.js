import express from "express";
import { addSectionToCart, getEnrollmentCart } from "../controllers/enrollmentcart.controllers.js";

const router = express.Router(); 

router.get('/all', getEnrollmentCart);
router.post('/add', addSectionToCart);

export { router as enrollmentCartRouter };