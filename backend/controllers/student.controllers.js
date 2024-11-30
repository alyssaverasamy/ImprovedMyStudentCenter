import {
    addClassToHistoryData,
    addStudentEnrollmentData,
    getClassHistoryData,
    getCurrentEnrollmentsData,
    getStudentProgramData,
    getEnrollmentCartData,
    addSectionToCartData,
    loginData
} from '../services/student.services.js';

export const getClassHistory = async (req, res) => {
    const student_id = req.params.id;

    const { data, error } = await getClassHistoryData(student_id);

    if (data) {
        console.log("class history: ", data);
        return res.status(200).json({
            message: "Found",
            data,
        })
    }
    else {
        console.log("error: ", error);
        return res.status(400).json({
            message: "Bad request"
        })
    }
};

export const getCurrentEnrollments = async (req, res) => {
    const student_id = req.params.id;

    const { data, error } = await getCurrentEnrollmentsData(student_id);
    
    if (data) {
        console.log("enrollments: ", data);
        return res.status(200).json({
            message: "Found",
            data,
        })
    }
    else {
        console.log("error: ", error);
        return res.status(400).json({
            message: "Bad request"
        })
    }
};



export const getStudentProgram = async (req, res) => {
    const student_id = req.params.id;
    const { data, error } = await getStudentProgramData(student_id);

    if (data) {
        console.log("program: ", data);
        return res.status(200).json({
            message: "Found",
            data,
        })
    }
    else {
        console.log("error: ", error);
        return res.status(400).json({
            message: "Bad request"
        })
    }
};

export const addClassToHistory = async (req, res) => {
    const student_id = req.params.id;
    const { class_id, grade, status } = req.body;

    const { data, error } = await addClassToHistoryData(student_id, class_id, grade, status);

    if (data) {
        console.log("class history: ", data);
        return res.status(200).json({
            message: "Found",
            data,
        })
    }
    else {
        console.log("error: ", error);
        return res.status(400).json({
            message: "Bad request"
        })
    }
};

export const addStudentEnrollment = async (req, res) => {
    const student_id = req.params.id;
    const { class_id, section_id } = req.body;

    const { data, error } = await addStudentEnrollmentData(student_id, class_id, section_id);

    if (data) {
        console.log("enrollment: ", data);
        return res.status(200).json({
            message: "Found",
            data,
        })
    }
    else {
        console.log("error: ", error);
        return res.status(400).json({
            message: "Bad request"
        })
    }
};

export const login = async (req, res) => {
    const { student_id, password } = req.body;

    const { data, error } = await loginData(student_id, password);

    if (data) {
        console.log("student successfully logged in");
        return res.status(200).json({
            success: true,
            message: "student successfully logged in"
        })
    }
    else {
        console.log("error: ", error);
        return res.status(400).json({
            success: false,
            message: "Bad request"
        })

    }
};

export const getEnrollmentCart = async (req, res) => {
    const student_id = req.params.id

    const { data, error } = await getEnrollmentCartData(student_id);
    if (data) {
        console.log("cart: ", data);
        return res.status(200).json({
            message: "Found",
            data,
        })
    }
    else {
        console.log("error: ", error);
        return res.status(400).json({
            message: "Bad request"
        })
    }
};

export const addSectionToCart = async (req, res) => {
    const student_id = req.params.id;
    const { section_id, class_id } = req.body;

    const { data, error } = await addSectionToCartData(student_id, section_id, class_id);

    if (data) {
        console.log("cart: ", data);
        return res.status(200).json({
            message: "Found",
            data,
        })
    }
    else {
        console.log("error: ", error);
        return res.status(400).json({
            message: "Bad request"
        })
    }
};