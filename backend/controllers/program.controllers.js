import { getProgramPlanData, getProgramRequirementsData } from '../services/program.services.js';

export const getProgramRequirements = async (req, res) => {
    const program_id = req.params.id;

    const { data, error } = await getProgramRequirementsData(program_id);

    if (data) {
        console.log("requirements: ", data);
        return res.status(200).json({
            message: "Found",
            data: data || [], // Ensures we always get array returned
        })
    }
    else {
        console.log("error: ", error);
        return res.status(400).json({
            message: "Bad request"
        })
    }
};


export const getProgramPlan = async (req, res) => {
    const program_id = req.params.id;

    const { data, error } = await getProgramPlanData(program_id);

    if (data) {
        console.log("requirements: ", data);
        return res.status(200).json({
            message: "Found",
            data: data || [],
        })
    }
    else {
        console.log("error: ", error);
        return res.status(400).json({
            message: "Bad request"
        })
    }
}





