//
//  SupabaseClient.swift
//  ImprovedMyStudentCenter Watchkit App Watch App
//
//  Created by Christian on 2025-10-22.
//

import Foundation

class SupabaseClient {
    static let shared = SupabaseClient()
    private init() {}

    // 🔧 Change this to your local IP if simulator can’t reach localhost:
    // Example: "http://192.168.0.105:5050"
    private let baseURL = "http://localhost:5050"

    // This key isn’t needed by your Node backend but we’ll keep it for future Supabase calls
    private let supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZqYWZxcGdjdmF1b3BnZmJudG9zIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1ODE1Mjk3NiwiZXhwIjoyMDczNzI4OTc2fQ.DsIi-OsydeOmhDdMQ--ugBJ3vmmpU2T0I3FfbAhsm8M"

    // MARK: - LOGIN
    func login(studentID: String, password: String) async throws -> LoginResponse? {
        guard let url = URL(string: "\(baseURL)/student/login") else {
            throw URLError(.badURL)
        }

        var request = URLRequest(url: url)
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")

        let body = [
            "student_id": studentID,
            "password": password
        ]

        request.httpBody = try JSONEncoder().encode(body)

        print("🟢 Attempting login at: \(url.absoluteString)")
        print("🧾 Body: \(body)")

        let (data, response) = try await URLSession.shared.data(for: request)

        if let httpResponse = response as? HTTPURLResponse {
            print("📡 Login response status code: \(httpResponse.statusCode)")
        }

        if let responseBody = String(data: data, encoding: .utf8) {
            print("📨 Raw login response body: \(responseBody)")
        }

        guard let httpResponse = response as? HTTPURLResponse,
              httpResponse.statusCode == 200 else {
            print("❌ Login failed or invalid response code")
            return nil
        }

        // Decode your backend’s actual response shape
        do {
            let result = try JSONDecoder().decode(LoginResponse.self, from: data)
            print("✅ Decoded login response: \(result)")
            return result
        } catch {
            print("⚠️ Failed to decode login response: \(error)")
            return nil
        }
    }

  func fetchSchedule(studentID: String, completion: @escaping (Result<[ScheduleItem], Error>) -> Void) {
      print("🕓 Fetching schedule for student \(studentID)")

      guard let url = URL(string: "\(baseURL)/student/\(studentID)/schedule") else {
          return completion(.failure(URLError(.badURL)))
      }

      var request = URLRequest(url: url)
      request.httpMethod = "GET"
      request.setValue("Bearer \(supabaseKey)", forHTTPHeaderField: "Authorization")
      request.setValue("application/json", forHTTPHeaderField: "Content-Type")

      URLSession.shared.dataTask(with: request) { data, response, error in
          if let error = error {
              return completion(.failure(error))
          }

          guard let data = data else {
              return completion(.failure(URLError(.badServerResponse)))
          }

          do {
              // Decode nested structure
              let decoded = try JSONDecoder().decode(ScheduleResponse.self, from: data)
              let schedule = decoded.schedule.schedule
              print("✅ Schedule fetched successfully (\(schedule.count) items)")
              completion(.success(schedule))
          } catch {
              print("⚠️ Schedule decode error: \(error)")
              if let responseBody = String(data: data, encoding: .utf8) {
                  print("🧾 Raw response: \(responseBody)")
              }
              completion(.failure(error))
          }
      }.resume()
  }


  func fetchCartItems(studentID: String, completion: @escaping (Result<[CartItem], Error>) -> Void) {
      print("🕓 Fetching cart for student \(studentID)")

      guard let url = URL(string: "\(baseURL)/student/\(studentID)/cart") else {
          return completion(.failure(URLError(.badURL)))
      }

      var request = URLRequest(url: url)
      request.httpMethod = "GET"
      request.setValue("application/json", forHTTPHeaderField: "Content-Type")

      URLSession.shared.dataTask(with: request) { data, response, error in
          if let error = error {
              print("❌ Cart request failed: \(error)")
              return completion(.failure(error))
          }

          guard let data = data else {
              print("❌ No data returned from cart request")
              return completion(.failure(URLError(.badServerResponse)))
          }

          do {
              // Raw response logging
              if let raw = String(data: data, encoding: .utf8) {
                  print("📨 Raw cart response: \(raw)")
              }

              // Decode expected shape: { data: [CartItem] }
              let decoded = try JSONDecoder().decode(CartResponse.self, from: data)
              let cartItems = decoded.data
              print("✅ Cart fetched successfully (\(cartItems.count) items)")
              completion(.success(cartItems))
          } catch {
              print("⚠️ Cart decode error: \(error)")
              completion(.failure(error))
          }
      }.resume()
  }
  
  func checkoutCart(studentID: String, totalCredits: Double, classCount: Int, completion: @escaping (Result<[String: Any], Error>) -> Void) {
      guard let url = URL(string: "\(baseURL)/student/\(studentID)/checkout") else {
          return completion(.failure(URLError(.badURL)))
      }

      var request = URLRequest(url: url)
      request.httpMethod = "POST"
      request.setValue("application/json", forHTTPHeaderField: "Content-Type")

      let payload: [String: Any] = [
          "student_id": studentID,
          "totalCredits": totalCredits,
          "classCount": classCount
      ]

      do {
          request.httpBody = try JSONSerialization.data(withJSONObject: payload)
      } catch {
          return completion(.failure(error))
      }

      print("📤 Sending checkout request for \(classCount) classes...")

      URLSession.shared.dataTask(with: request) { data, response, error in
          if let error = error {
              print("❌ Checkout request failed:", error)
              return completion(.failure(error))
          }

          guard let data = data else {
              return completion(.failure(URLError(.badServerResponse)))
          }

          do {
              if let json = try JSONSerialization.jsonObject(with: data) as? [String: Any] {
                  print("✅ Checkout successful:", json)
                  completion(.success(json))
              } else {
                  print("⚠️ Unexpected checkout response format.")
                  completion(.failure(NSError(domain: "", code: -1, userInfo: nil)))
              }
          } catch {
              print("❌ Checkout decode error:", error)
              completion(.failure(error))
          }
      }.resume()
  }


}

