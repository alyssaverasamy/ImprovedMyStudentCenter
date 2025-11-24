import { supabase } from '../supabase/client.js';

export const getProgramRequirementsData = async (program_id) => {
    let { data, error } = await supabase
        .from("program_requirement")
        .select(`
          course (
          id,
          name
          ),
          requirement_type
  
        `)
        .eq("program_id", program_id) // ensures integer for the id
        .order('requirement_type');
    
        return { data, error };
};

export const getAllClassBlockCourses = async (program_id) => {
  let { data, error } = await supabase
  .from("program_requirement")
  .select(`
    course_id,
    requirement_type
    `)
    .eq("program_id", program_id)
    .eq("class_block", true);

    return { data, error };
}


export const getClassBlockCoursesFromRequirement = async (program_id, requirement_type) => {
  let { data, error } = await supabase
  .from("program_requirement")
  .select(`
    course_id,
    requirement_type
    `)
  .eq("program_id", program_id)
  .eq("requirement_type", requirement_type)
  .eq("class_block", true);

  return { data, error };
}


export const getProgramPlanData = async (program_id) => {
  let { data, error } = await supabase
  .from("program_plan")
  .select(`*`)
  .eq("program_id", program_id);

  return { data, error };
}