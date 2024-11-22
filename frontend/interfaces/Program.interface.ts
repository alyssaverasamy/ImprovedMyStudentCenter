export interface Program {
    id: string;
    name: string;
    program_type: ProgramType;
}

export interface ProgramType {
    designation: string;
    length_years: number;
}
