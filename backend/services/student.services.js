import { supabase } from '../supabase/client.js';

export const getClassHistoryData = async (student_id) => {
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

export const getCurrentEnrollmentsData = async (student_id) => {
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



export const getMeetingTimesData = async (class_id, section_id) => {

    let { data , error } = await supabase
      .from('meeting_times')
      .select('*') // Replace '*' with specific columns you need
      .eq('section_id', section_id)
      .eq('class_id', class_id);

      return { data, error };

}

export const getStudentProgramData = async (student_id) => {
    let { data, error } = await supabase
        .from("student")
        .select(`
            program_id
          `)
        .eq("id", parseInt(student_id, 10)) // ensures integer for the id
        .single();
    return { data, error };
}

export const addClassToHistoryData = async (student_id, class_id, grade, status) => {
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

export const addStudentEnrollmentData = async (student_id, class_id, section_id) => {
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

export const getPrerequisites = async(course_id) => {
    let { data, error } = await supabase
    .from("prerequisites")
    .select(`prerequisite_id`)
    .eq("course_id", course_id);
    return { data, error };
}

export const getPrerequisiteCompletionData = async(student_id, course_id) => {
    let class_history = await getClassHistoryData(student_id);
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

export const getClassTimesData = async(section_id, class_id) => {
    let { data, error } = await supabase
    .from("class_times")
    .select(`day, start_time, end_time`)
    .match({section_id: section_id, class_id: class_id});

    return { data, error };
}

export const getScheduleData = async (student_id) => {
    try {
      let sections = await getCurrentEnrollmentsData(student_id);
  
      // Validate sections response
      if (!sections || !sections.data || !Array.isArray(sections.data)) {
        console.error('Invalid sections data:', sections);
        return { schedule: [] }; // Return empty schedule if data is invalid
      }
  
      const schedule = [];
      console.log('Sections data:', sections.data);
  
      for (let section of sections.data) {
        let times = await getClassTimesData(section.section.id, section.section.class.id);
  
        if (!times || !times.data || !Array.isArray(times.data)) {
          console.error('Invalid times data:', times);
          continue; // Skip invalid times
        }
  
        for (let time of times.data) {
          schedule.push({
            day: time.day,
            start_time: time.start_time,
            end_time: time.end_time,
            section_id: section.section.id,
            class_id: section.section.class.id,
            course_id: section.section.class.course.id,
            course_name: section.section.class.course.name,
          });
        }
      }
  
      console.log('Schedule:', schedule);
      return { schedule };
    } catch (error) {
      console.error('Error in getScheduleData:', error);
      return { schedule: [] }; // Return empty schedule on error
    }
  };
  

// export const getConflictData = async(student_id, section_id, class_id) => {
//     let { data, error } =
// }

