//
//  Models.swift
//  ImprovedMyStudentCenter Watchkit App Watch App
//
//  Created by Christian on 2025-10-18.
//

import Foundation

struct CartItem: Identifiable, Decodable {
    var id: String { "\(classID)_\(sectionID)" }

    let student_id: Int
    let sectionID: String
    let classID: String
    let sectionInfo: SectionInfo

    enum CodingKeys: String, CodingKey {
        case student_id
        case sectionID = "section_id"
        case classID = "class_id"
        case sectionInfo = "section"
    }

    struct SectionInfo: Decodable {
        let classInfo: ClassInfo

        enum CodingKeys: String, CodingKey {
            case classInfo = "class"
        }

        struct ClassInfo: Decodable {
            let course: Course

            struct Course: Decodable {
                let id: String
                let name: String
            }
        }
    }
}


struct CartResponse: Decodable {
    let message: String
    let data: [CartItem]
}


struct LoginResponse: Codable {
    let success: Bool
    let message: String
}

struct ScheduleResponse: Codable {
    let message: String
    let schedule: InnerSchedule
}

struct InnerSchedule: Codable {
    let schedule: [ScheduleItem]
}

struct ScheduleItem: Identifiable, Codable {
    var id: String { "\(classID)_\(day)_\(startTime)" }

    let day: String
    let startTime: String
    let endTime: String
    let sectionID: String
    let classID: String
    let courseID: String
    let courseName: String

    enum CodingKeys: String, CodingKey {
        case day
        case startTime = "start_time"
        case endTime = "end_time"
        case sectionID = "section_id"
        case classID = "class_id"
        case courseID = "course_id"
        case courseName = "course_name"
    }
}











