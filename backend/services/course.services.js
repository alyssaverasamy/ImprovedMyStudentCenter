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