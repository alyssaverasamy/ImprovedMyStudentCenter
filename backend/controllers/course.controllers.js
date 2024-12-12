import {
    getClassTimesData,
    getOpenClassesData
} from '../services/course.services.js';

export const getClassTimes = async(req, res) => {
    const section_id = req.query.section_id;
    const class_id = req.query.class_id;
    const { data, error } = await getClassTimesData(section_id, class_id);
    
    if (data) {
        console.log("class times: ", data);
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

export const getOpenClasses = async (req, res) => {
    const { data, error } = await getOpenClassesData();

    if (data) {
        console.log("open classes: ", data);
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