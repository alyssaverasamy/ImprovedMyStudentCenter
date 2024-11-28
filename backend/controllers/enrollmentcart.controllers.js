import { getEnrollmentCartData, addSectionToCartData } from "../services/enrollmentcart.services.js";

export const getEnrollmentCart = async (req, res) => {
    const student_id = req.body.student_id;

    const enrollment_cart = await getEnrollmentCartData(student_id);
    if (enrollment_cart) {
        console.log("enrollment cart:", enrollment_cart)
        return res.status(200).json({
            message: "Found",
            enrollment_cart,
        })
    }
    else {
        return res.status(400).json({
            message: "Bad request"
        })
    }
};

export const addSectionToCart = async (req, res) => {
    const { student_id, section_id, class_id } = req.body;

    const enrollment_cart = await addSectionToCartData(student_id, section_id, class_id);
    if (enrollment_cart) {
        console.log("enrollment cart:", enrollment_cart)
        return res.status(200).json({
            message: "Found",
            enrollment_cart,
        })
    }
    else {
        return res.status(400).json({
            message: "Bad request"
        })
    }
};