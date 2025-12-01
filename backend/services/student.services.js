import { supabase } from '../supabase/client.js';
import { getCoursesByRequirementData, getCurrentSectionsOfClass, incrementNumEnrolledStudentsRow } from './course.services.js';
import { getAllClassBlockCourses, getClassBlockCoursesFromRequirement, getProgramPlanData, getProgramRequirementsData } from './program.services.js';

// authentication
export const loginData = async (student_id, password) => {
    let { data, error } = await supabase
        .from("student")
        .select("id, password, first_name")
        .eq("id", student_id)
        .eq("password", password)
        .single();
    return { data, error };
}

// class history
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

// current enrollments
export const getStudentEnrollmentRows = async (student_id) => {
    let { data, error } = await supabase
        .from("student_enrollment")
        .select(`
            section (
                id,
                class (
                    id, 
                    course (id, name),
                    term (*)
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
        .eq("id", parseInt(student_id, 10))
        .single();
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

export const deleteRowFromStudentEnrollment = async (student_id, class_id, section_id) => {
    let { data, error } = await supabase
    .from("student_enrollment")
    .delete()
    .match({student_id: student_id, class_id: class_id, section_id: section_id})
    .select();

    return { data, error };
}

// main function for enrollment
export const enrollStudentData = async(student_id, section_id, class_id) => {
    const histResponse = await addRowToClassHistory(student_id, class_id, null, "in progress");
    const enrollResponse = await addRowToStudentEnrollment(student_id, class_id, section_id);
    const deleteResponse = await deleteRowFromCart(student_id, section_id, class_id);
    const incrementResponse = await incrementNumEnrolledStudentsRow(section_id, class_id, 1);

    if (histResponse.error || enrollResponse.error || deleteResponse.error || incrementResponse.error) {
        console.log("hist: ", histResponse.error);
        console.log("enroll: ", enrollResponse.error);
        console.log("delete: ", deleteResponse.error);
        console.log("increment: ", incrementResponse.error);
        return false;
    } else {
        return true;
    }

}

// main function for dropping class
export const deleteStudentEnrollmentData = async (student_id, section_id, class_id) => {
    const enrollResponse = await deleteRowFromStudentEnrollment(student_id, class_id, section_id);
    const histResponse = await deleteRowFromClassHistory(student_id, class_id);
    const incrementResponse = await incrementNumEnrolledStudentsRow(section_id, class_id, -1);

    if (enrollResponse.error || histResponse.error || incrementResponse.error) {
        console.log("hist: ", histResponse.error);
        console.log("enroll: ", enrollResponse.error);
        console.log("increment: ", incrementResponse.error);
        return false;
    } else {
        return true;
    }

}


// enrollment cart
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

// prerequisites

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

// schedule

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

// class block
export const getCurrentClassBlockData = async (student_id) => {

    let enrollment = await getStudentEnrollmentRows(student_id);
    let program = await getStudentProgramRow(student_id);
    let current_block = [];
    let data, error = null;

    let class_block = await getAllClassBlockCourses(program.data.program_id);

    if (enrollment.data) {
        if (program.data) {
            if (class_block.data) {
                for (let course of class_block.data) {
                    for (let enrolled of enrollment.data) {
                        if (enrolled.section.class.course.id == course.course_id) {
                            current_block.push({ course_id: course.course_id, class_id: enrolled.section.class.id, requirement_type: course.requirement_type, section_id: enrolled.section.id, course_name: enrolled.section.class.course.name });
                        }
                    }
                }

                if (current_block.length > 0) {
                    let block_id = current_block[0].section_id;
                    let block_type = current_block[0].requirement_type;

                    for (let section of current_block) {
                        if (block_id != section.section_id || block_type != section.requirement_type) {

                            return { data, error };
                        }
                    }

                    let full_block = [];

                    for (let course of class_block.data) {
                        if (course.requirement_type == block_type) {
                            full_block.push({ course_id: course.course_id, requirement_type: course.requirement_type });
                        }
                    }
                    if (full_block.length == current_block.length) {
                        data = { requirement_type: block_type, section_id: block_id, classes: current_block };
                    }
                }
            } else {
                error = class_block.error;
            }
        } else {
            error = program.error;
        }
    } else {
        error = enrollment.error;
    }
    return { data, error };
}

export const getAvailableClassBlockData = async (student_id) => {
    const current_block = await getCurrentClassBlockData(student_id);
    const class_blocks = await getAllClassBlockData(student_id);

    let data = null;
    let error = null;
    let available = true;

    if (current_block.data) {
        if (class_blocks.data) {

            data = [];

            for (let block of class_blocks.data) {
                if (block.block_id != current_block.data.section_id) {
                    available = true;

                    for (let section of block.sections) {
                        if (section.enrollment_status != "open") {
                            available = false;
                        }
                    }

                    if (available) {
                        data.push(block);
                    }

                }
            }

        } else {
            error = class_blocks.error;
        }
    } else {
        error = current_block.error;
    }

    return { data, error };

}

export const getAllClassBlockData = async (student_id) => {

    const program = await getStudentProgramRow(student_id);
    const current_block = await getCurrentClassBlockData(student_id);
    let data = null;
    let error = null;
    let sections = null;
    let found = false;

    if (program.data) {
        if (current_block.data) {

            data = [];

            for (let course of current_block.data.classes) {
                sections = await getCurrentSectionsOfClass(course.class_id);

                if (sections.data) {
                    
                    for (let section of sections.data) {
                        found = false;
                        for (let block of data) {
                            if (block.block_id == section.id) {
                                block.sections.push(section);
                                found = true;
                            }
                        }

                        if (!found) {
                            data.push({ block_id: section.id, sections: [section]})
                        }

                    }

                } else {
                    return { data: null, error: sections.error };
                }
            }


        } else {
            error = current_block.error;
        }

    } else {
        error = program.error;
    }

    console.log(data);

    return { data, error };
}


export const updateClassBlockData = async (student_id, new_block_id) => {

    const current_block = await getCurrentClassBlockData(student_id);
    let enrollResponse, deleteResponse, cartResponse, cartDeleteResponse = null;
    let classes_swapped = [];


    if (current_block.data) {
        for (let section of current_block.data.classes) {
            deleteResponse = await deleteRowFromStudentEnrollment(student_id, section.class_id, section.section_id);

            if (deleteResponse.data) {
                cartResponse = await getEnrollmentCartRows(student_id);
                if (cartResponse.data) {
                    for (let cartItem of cartResponse.data) {
                        if (cartItem.section_id == section.section_id && cartItem.class_id == section.class_id) {
                            cartDeleteResponse == await deleteRowFromCart(student_id, section.section_id, section.class_id);
                        }
                    }
                }
                enrollResponse = await addRowToStudentEnrollment(student_id, section.class_id, new_block_id);

                if (!enrollResponse.data) {
                    for (let dropped of classes_swapped) {
                        enrollResponse = await addRowToStudentEnrollment(student_id, dropped.class_id, dropped.section_id);
                    }
                    return false;
                } else {
                    classes_swapped.push({section_id: new_block_id, class_id: section.class_id});
                }
            } else {
                return false;
            }
        }
    } else {
        return false;
    }
    return true;

}

// program plan

export const getProgramCompletionData = async(student_id) => {
    let program_id = await getStudentProgramRow(student_id);

    let data = null;
    let error = null;

    if (program_id.data) {
        let program_plan = await getProgramPlanData(program_id.data.program_id);
        
        if (program_plan.data) {

            let class_history = await getClassHistoryRows(student_id);

            if (class_history.data) {

                 let completed = [];

                    for (let course of class_history.data) {
                        if (course.status == "completed" || course.status == "in progress") {
                            completed.push({
                                status: course.status,
                                course_id: course.class.course.id,
                                course_name: course.class.course.name
                            });
                        }
                    }
                    console.log("completed: ", completed);

                    let requirements = [];
                    let breadth_requirements = [];

                    for (let requirement of program_plan.data) {
                        
                        let eligible_courses = await getCoursesByRequirementData(program_id.data.program_id, requirement.requirement_type);
                        let num_taken = 0;

                        if (eligible_courses.data) {
                            let courses = [];
                            for (let course of eligible_courses.data) {
                                let taken = false;
                                for (let completed_course of completed) {
                                    if (completed_course.course_id == course.course.id && !taken) {
                                        courses.push(completed_course);
                                        taken = true;
                                        if (completed_course.status == "completed") {
                                            num_taken++;
                                        }
                                    }
                                }
                                if(!taken) {
                                    courses.push({status: "incomplete", course_id: course.course.id, course_name: course.course.name});
                                }

                            }

                            if (requirement.requirement_type == "General Breadth Elective") {
                                breadth_requirements.push({
                                desc: requirement.desc,
                                requirement_type: requirement.requirement_type,
                                num_required: requirement.num_required,
                                num_taken: num_taken,
                                eligible_courses: courses
                                });
                            } else {
                                requirements.push({
                                semester_code: requirement.semester_code,
                                desc: requirement.desc,
                                requirement_type: requirement.requirement_type,
                                num_required: requirement.num_required,
                                num_taken: num_taken,
                                eligible_courses: courses
                                });
                        }

                    }

                }
                if (breadth_requirements.length > 0) {
                    let breadth_required = 0;
                    let breadth_taken = 0;
                    for (let requirement of breadth_requirements) {
                        breadth_required += requirement.num_required;
                        breadth_taken += requirement.num_taken;
                    }
                    requirements.push({
                        semester_code: "500",
                        desc: breadth_requirements[0].desc,
                        requirement_type: breadth_requirements[0].requirement_type,
                        num_required: breadth_required,
                        num_taken: breadth_taken,
                        eligible_courses: breadth_requirements[0].eligible_courses
                    })
                }
                    
                data = requirements;

            } else {
                error = class_history.error;
            }

        } else {
            error = program_plan.error;
        }

    } else {
        error = program_id.error;
    }

    return { data, error };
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