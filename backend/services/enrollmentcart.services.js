import { supabase } from '../supabase/client.js';

export const getEnrollmentCartData = async (student_id) => {
    let { data, error } = await supabase
        .from("enrollment_cart")
        .select(`
            *
        `)
        .eq("student_id", parseInt(student_id, 10));
    return { data, error };
}

export const addSectionToCartData = async (student_id, section_id, class_id) => {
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