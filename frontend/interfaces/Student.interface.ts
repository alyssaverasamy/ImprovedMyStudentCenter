export interface Student {
    student_id: number;
    first_name: string;
    last_name: string;
    personal_data: PersonalData;
}

export interface PersonalData {
    birth_date: string;
    gender: string;
    email: string;
}
