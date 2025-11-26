//
//  DashboardView.swift
//  ImprovedMyStudentCenter Watchkit App Watch App
//
//  Created by Christian on 2025-10-18.
//
import SwiftUI

struct DashboardView: View {
    @AppStorage("studentID") var studentID: String = ""
    @State private var cartCount: Int?
    @State private var isLoading = true
    @State private var schedule: [ScheduleItem] = []
    @State private var nextClass: ScheduleItem?

    var body: some View {
        ScrollView {
            VStack(spacing: 12) {
                Text("MyStudentCenter")
                    .font(.headline)

                if isLoading {
                    ProgressView()
                } else {
                    if let cartCount = cartCount {
                        Text("🛒 Items in Cart: \(cartCount)")
                            .font(.subheadline)
                    }

                  if let next = nextClass {
                      VStack(spacing: 4) {
                          Image(systemName: "calendar.circle.fill")
                              .font(.title2)
                              .foregroundColor(.white)

                          Text(next.courseName)
                              .font(.system(size: 14, weight: .semibold))
                              .lineLimit(1)
                              .minimumScaleFactor(0.8)
                              .foregroundColor(.white)
                              .multilineTextAlignment(.center)

                          Text("Time: \(formatTime(next.startTime)), \(next.day.capitalized)")
                              .font(.footnote)
                              .foregroundColor(.white)
                              .lineLimit(1)
                              .minimumScaleFactor(0.8)
                              .layoutPriority(1)
                      }
                      .padding()
                      .background(
                          RoundedRectangle(cornerRadius: 12)
                              .fill(Color.gray.opacity(0.3))
                      )
                  }
                  else {
                      Text("No more classes for today")
                          .font(.footnote)
                          .foregroundColor(.gray)
                  }
                }

                Divider()

                NavigationLink("📅 View Schedule", destination: ScheduleView())
                NavigationLink("🛒 View Cart", destination: CartView())
              NavigationLink("🔔 Preview Notification", destination: DebugNotificationView())
                NavigationLink("🔔 Test Notification", destination: NotificationTestView())

                Divider()

                Button("Log Out", role: .destructive) {
                    studentID = ""
                }
                .padding(.top)
            }
            .padding()
        }
        .onAppear {
            loadCartCount()
            loadSchedule()
        }
    }

    private func loadCartCount() {
        isLoading = true
        SupabaseClient.shared.fetchCartItems(studentID: studentID) { result in
            DispatchQueue.main.async {
                switch result {
                case .success(let items):
                    self.cartCount = items.count
                case .failure(let error):
                    print("❌ Error loading cart count:", error)
                    self.cartCount = nil
                }
                isLoading = false
            }
        }
    }

  private func loadSchedule() {
      SupabaseClient.shared.fetchSchedule(studentID: studentID) { result in
          DispatchQueue.main.async {
              switch result {
              case .success(let scheduleItems):
                  self.schedule = scheduleItems
                  self.nextClass = findNextUpcomingClass(from: scheduleItems)

                  if let upcoming = self.nextClass {
                      print("✅ Next Class Debug:", upcoming)
                  }

              case .failure(let error):
                  print("❌ Error loading schedule:", error)
              }
          }
      }
  }


  private func findNextUpcomingClass(from items: [ScheduleItem]) -> ScheduleItem? {
      let calendar = Calendar.current
      let now = Date()

      let weekdayIndexMap: [String: Int] = [
          "sunday": 1, "monday": 2, "tuesday": 3,
          "wednesday": 4, "thursday": 5, "friday": 6, "saturday": 7
      ]

      let formatter = DateFormatter()
      formatter.dateFormat = "HH:mm:ss"

      let todayIndex = calendar.component(.weekday, from: now)

      let upcomingToday = items.compactMap { item -> (ScheduleItem, Date)? in
          guard let dayIndex = weekdayIndexMap[item.day.lowercased()],
                dayIndex == todayIndex,
                let timeDate = formatter.date(from: item.startTime) else {
              return nil
          }

          let todayDate = calendar.startOfDay(for: now)

          if let classDate = calendar.date(bySettingHour: calendar.component(.hour, from: timeDate),
                                           minute: calendar.component(.minute, from: timeDate),
                                           second: calendar.component(.second, from: timeDate),
                                           of: todayDate),
             classDate > now {
              return (item, classDate)
          }

          return nil
      }

      return upcomingToday.sorted(by: { $0.1 < $1.1 }).first?.0
  }



    private func dayStringToIndex(_ day: String) -> Int {
        switch day.lowercased() {
        case "sunday": return 0
        case "monday": return 1
        case "tuesday": return 2
        case "wednesday": return 3
        case "thursday": return 4
        case "friday": return 5
        case "saturday": return 6
        default: return 7
        }
    }

    private func formatTime(_ timeString: String) -> String {
        let formatter = DateFormatter()
        formatter.dateFormat = "HH:mm:ss"
        guard let date = formatter.date(from: timeString) else { return timeString }

        formatter.dateFormat = "h:mm a"
        return formatter.string(from: date)
    }
}

