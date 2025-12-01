import { supabase } from '../supabase/client.js';

export const getClassTimesData = async(section_id, class_id) => {
    let { data, error } = await supabase
    .from("class_times")
    .select(`day, start_time, end_time`)
    .match({section_id: section_id, class_id: class_id});

    return { data, error };
}

export const getOpenClassesData = async () => {
    let { data, error } = await supabase
    .from("section")
    .select(`
        *,
        class (
            *,
            course (*)
        )
    `)
    .eq("enrollment_status", "open");
    
    return { data, error };
}


export const getCurrentSectionsOfClass = async (class_id) => {
    let { data, error } = await supabase
    .from("section")
    .select(`
        *,
        class (
            *,
            course (*)
        )
    `)
    .eq("class_id", class_id);

    return { data, error };
}

export const getNumEnrolledStudents = async (section_id, class_id) => {
    let { data, error } = await supabase
    .from("section")
    .select("num_enrolled_students")
    .match({id: section_id, class_id: class_id})
    .single();

    return { data, error };
}

export const incrementNumEnrolledStudentsRow = async (section_id, class_id, increment) => {
    let current = await getNumEnrolledStudents(section_id, class_id);

    let { data, error } = await supabase
    .from("section")
    .update({num_enrolled_students: current.data.num_enrolled_students+increment})
    .match({id: section_id, class_id: class_id});

    return { data, error };
}

export const getCoursesByRequirementData = async (program_id, requirement_type) => {
    let { data, error } = await supabase
    .from("program_requirement")
    .select("course(*)")
    .in('program_id', [program_id, 'BRDTH'])
    .eq("requirement_type", requirement_type)

    return { data, error };
}

export const getBreadthElectivesData = async () => {
    let { data, error } = await supabase
    .from("course_programs")
    .select(`*`)
    .eq("program_id", 'BRDTH')

    return { data, error };
}