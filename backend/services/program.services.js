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

export const getProgramRequirementList = async (program_id) => {
  let { data, error } = await supabase
  .from("program_requirement")
  .select(`course_id, requirement_type`)
  .eq("program_id", program_id);
  return data;
}




  