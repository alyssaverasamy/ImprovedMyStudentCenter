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

export const getBreadthElectives = async (req, res) => {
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
}

export const checkSingleSectionConflict = async (req, res) => {
    const section1_id = req.query.section1_id;
    const class1_id = req.query.class1_id;

    const section2_id = req.query.section2_id;
    const class2_id = req.query.class2_id;

    let times1 = await getClassTimesData(section1_id, class1_id);
    let times2 = await getClassTimesData(section2_id, class2_id);

    if (times1.data) {
        if (times2.data) {
            let data = {
                conflict: false,
                section1: {section_id: section1_id, class_id: class1_id, times: times1.data},
                section2: {section_id: section2_id, class_id: class2_id, times: times2.data}
            }
            for (let day1 of times1.data) {
                for (let day2 of times2.data) {
                    if (day1.day == day2.day) {
                        if (day1.end_time > day2.start_time && day2.end_time > day1.start_time) {
                            data.conflict = true;
                            console.log("time conflict found: ", data);
                            return res.status(200).json({
                                message: "Found",
                                data
                            })
                        }
                    }
                }
            }
            
            console.log("no time conflict: ", data);
            return res.status(200).json({
                message: "Found",
                data: {conflict: false, sections: [section1, section2]}
            })

        }
        else {
            console.log("error: ", times2.error);
            return res.status(400).json({
                message: "Bad request"
            })

        }

    } else {
        console.log("error: ", times1.error);
        return res.status(400).json({
            message: "Bad request"
        })
    }
}