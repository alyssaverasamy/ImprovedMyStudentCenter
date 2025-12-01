//
//  ScheduleView.swift
//  ImprovedMyStudentCenter Watchkit App Watch App
//
//  Created by Christian on 2025-10-22.
//

import SwiftUI

struct ScheduleView: View {
    @State private var schedule: [ScheduleItem] = []
    @State private var errorMessage: String?

    // Fixed weekday order
    let orderedDays: [String] = [
        "monday", "tuesday", "wednesday",
        "thursday", "friday",
    ]

    var body: some View {
        VStack {
            if let error = errorMessage {
                Text("❌ Error: \(error)")
                    .foregroundColor(.red)
                    .multilineTextAlignment(.center)

            } else if schedule.isEmpty {
                ProgressView("Loading Schedule...")

            } else {
                List {
                    ForEach(orderedDays, id: \.self) { day in
                        let itemsForDay = schedule.filter { $0.day.lowercased() == day }

                        Section(header: Text(day.capitalized).font(.headline)
                          .foregroundColor(.black)
                          .padding(6)
                          .frame(maxWidth: .infinity, alignment: .leading)
                          .background(Color.white)
                          .cornerRadius(10)
                          .padding(.vertical, 4)) {
                            if itemsForDay.isEmpty {
                                Text("No classes scheduled")
                                    .foregroundColor(.gray)
                            } else {
                              ForEach(itemsForDay.sorted(by: { $0.startTime < $1.startTime })) { item in
                                VStack(alignment: .leading, spacing: 6) {

                                    Text(item.courseName)
                                        .font(.headline)
                                        .foregroundColor(.white)

                                    Text("Time: \(formatTime(item.startTime)) - \(formatTime(item.endTime))")
                                        .font(.caption)
                                        .foregroundColor(.white.opacity(0.9))

                                    Text("Section: \(item.sectionID)")
                                        .font(.caption2)
                                        .foregroundColor(.white.opacity(0.8))
                                }
                                .padding()
                                .frame(maxWidth: .infinity, alignment: .leading)
                                .background(
                                    RoundedRectangle(cornerRadius: 14)
                                        .fill(Color(red: 0/255, green: 63/255, blue: 115/255)) // Your dashboard blue
                                )
                                .padding(.vertical, 4)

                              }

                            }
                        }
                    }
                }
            }
        }
        .onAppear {
            fetchSchedule(for: "123456789")
        }
        .navigationTitle("My Schedule")
    }

    func fetchSchedule(for studentID: String) {
        guard let url = URL(string: "http://localhost:5050/student/\(studentID)/schedule") else {
            errorMessage = "Invalid URL"
            return
        }

        URLSession.shared.dataTask(with: url) { data, response, error in
            if let error = error {
                DispatchQueue.main.async {
                    self.errorMessage = "Network error: \(error.localizedDescription)"
                }
                return
            }

            guard let data = data else {
                DispatchQueue.main.async {
                    self.errorMessage = "No data received"
                }
                return
            }

            do {
                let decoded = try JSONDecoder().decode(ScheduleResponse.self, from: data)
                DispatchQueue.main.async {
                    self.schedule = decoded.schedule.schedule
                }
            } catch {
                DispatchQueue.main.async {
                    self.errorMessage = "Decoding error: \(error.localizedDescription)"
                }
            }
        }
        .resume()
    }

    func formatTime(_ timeString: String) -> String {
        let formatter = DateFormatter()
        formatter.dateFormat = "HH:mm:ss"

        guard let date = formatter.date(from: timeString) else {
            return timeString
        }

        formatter.dateFormat = "h:mm a"
        return formatter.string(from: date)
    }
}
