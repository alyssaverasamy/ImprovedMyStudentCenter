import { ClassTimes } from "./StudentEnrollment.interface"

export interface ClassBlock {
    block_id: string,
    sections: Section[],

}

export interface Section {
    section_id: string,
    class_id: string,
    num_enrolled_students: number,
    capacity: number,
    type: string,
    enrollment_status: string,
    times: ClassTimes[],
    class: {
        id: string,
        term: string,
        course: {
            id: string,
            name: string
        }
    }

}