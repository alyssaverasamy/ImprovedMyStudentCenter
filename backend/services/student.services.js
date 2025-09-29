import { supabase } from '../supabase/client.js';

export const getClassHistoryRows = async (student_id) => {
    let { data, error } = await supabase
        .from("class_history")
        .select(`
            *,
            student (
                first_name,
                last_name
            ),
            class (
                course:course_id (
                    id,
                    name,
                    credit_hours,
                    weekly_hours
                ),
                term:term (
                    id,
                    start_date,
                    end_date
                )
            )
        `)
        .eq("student_id", parseInt(student_id, 10));
        //console.log("Fetched Class History Data:", JSON.stringify(data, null, 2));
    return { data, error };
};

export const getStudentEnrollmentRows = async (student_id) => {
    let { data, error } = await supabase
        .from("student_enrollment")
        .select(`
            section (
                id,
                class (
                    id, 
                    course (id, name)
                )
            )
        `)
        .eq("student_id", parseInt(student_id, 10));
    return { data, error };
}



export const getStudentProgramRow = async (student_id) => {
    let { data, error } = await supabase
        .from("student")
        .select(`
            program_id
          `)
        .eq("id", parseInt(student_id, 10)) // ensures integer for the id
        .single();
    return { data, error };
}

export const addRowToClassHistory = async (student_id, class_id, grade, status) => {
    let { data, error } = await supabase
        .from("class_history")
        .insert(
            {
                student_id: student_id,
                class_id: class_id,
                grade: grade,
                status: status
            }
        )
        .select();
    return { data, error };
}

export const addRowToStudentEnrollment = async (student_id, class_id, section_id) => {
    let { data, error } = await supabase
        .from("student_enrollment")
        .insert(
            {
                student_id: student_id,
                class_id: class_id,
                section_id: section_id
            }
        )
        .select();
    return { data, error };
}

export const loginData = async (student_id, password) => {
    let { data, error } = await supabase
        .from("student")
        .select("id, password")
        .eq("id", student_id)
        .eq("password", password)
        .single();
    return { data, error };
}


export const getEnrollmentCartRows = async (student_id) => {
    let { data, error } = await supabase
        .from("enrollment_cart")
        .select(`
            *,
            section (class(course (id, name)))
        `)
        .eq("student_id", parseInt(student_id, 10));
    return { data, error };
}

export const addRowToCart = async (student_id, section_id, class_id) => {
    let { data, error } = await supabase
        .from("enrollment_cart")
        .insert(
            {
                student_id: student_id,
                section_id: section_id,
                class_id: class_id
            }
        )
        .select();
    return { data, error };
}

export const deleteRowFromCart = async (student_id, section_id, class_id) => {
    let { data, error } = await supabase
        .from("enrollment_cart")
        .delete()
        .match({student_id: student_id, section_id: section_id, class_id: class_id})
        .select();
    return { data, error };
}

export const updateClassHistoryRow = async (student_id, class_id, grade, class_status) => {
    let { data, error } = await supabase
        .from("class_history")
        .update({grade: grade, status: class_status})
        .match({student_id: student_id, class_id: class_id})
        .select();
    return { data, error };
}

export const deleteRowFromClassHistory = async (student_id, class_id) => {
    let { data, error } = await supabase
        .from("class_history")
        .delete()
        .match({student_id: student_id, class_id: class_id})
        .select();
    return { data, error };
}



export const getPrerequisites = async(course_id) => {
    let { data, error } = await supabase
    .from("prerequisites")
    .select(`prerequisite_id`)
    .eq("course_id", course_id);
    return { data, error };
}

export const getPrerequisiteCompletionData = async(student_id, course_id) => {
    let class_history = await getClassHistoryRows(student_id);
    let prerequisites = await getPrerequisites(course_id);

    const incomplete = [];
    const complete = [];
    
    for (let prerequisite of prerequisites.data) {
        console.log(prerequisite);
        if (class_history.data.some(e => e.class.course.id == prerequisite.prerequisite_id)) {
            complete.push(prerequisite);
        } else {
            incomplete.push(prerequisite);
        }
    }
    return { complete, incomplete };
}



export const getScheduleData = async(student_id) => {
    let sections = await getStudentEnrollmentRows(student_id);
    const schedule = [];
    console.log(sections.data);
    for (let section of sections.data) {
        let times = await getClassTimesData(section.section.id, section.section.class.id);
        for (let time of times.data) {
            schedule.push({
                day: time.day,
                start_time: time.start_time,
                end_time: time.end_time,
                section_id: section.section.id,
                class_id: section.section.class.id,
                course_id: section.section.class.course.id,
                course_name: section.section.class.course.name

            })
        }
    }
    console.log("schedule: ", schedule);
    return { schedule };
}

export const enrollStudentData = async(student_id, section_id, class_id) => {
    const histResponse = await addRowToClassHistory(student_id, class_id, null, "in progress");
    const enrollResponse = await addRowToStudentEnrollment(student_id, class_id, section_id);
    const deleteResponse = await deleteRowFromCart(student_id, section_id, class_id);

    if (histResponse.error || enrollResponse.error || deleteResponse.error) {
        return false;
    } else {
        return true;
    }
    

}

// these were moved to course services but left here to prevent possible errors before defense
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

export const getCreditTypeData = async (course_id) => {
    let { data, error } = await supabase
    .from("program_requirement")
    .select(`credit_type`)
    .eq("course_id", course_id);

    return { data, error };
}