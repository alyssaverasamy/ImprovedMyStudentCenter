//
//  LoginView.swift
//  ImprovedMyStudentCenter Watchkit App Watch App
//
//  Created by Christian on 2025-10-22.
//

import SwiftUI

struct LoginView: View {
    @State private var loginError: String?
    @State private var isLoggedIn = false
    @State private var loginInProgress = false
    @AppStorage("studentID") var studentID: String = ""


    // Hardcoded credentials
    private let studentIDHard = "123456789"
    private let password = "admin"

    var body: some View {
        VStack(spacing: 10) {
            if isLoggedIn {
                NavigationLink(destination: DashboardView(studentID: studentID), isActive: $isLoggedIn) {
                    EmptyView()
                }
            }

            Text("Logging in as \(studentID)")
                .font(.footnote)
                .multilineTextAlignment(.center)

            if let error = loginError {
                Text(error)
                    .foregroundColor(.red)
                    .font(.caption)
                    .multilineTextAlignment(.center)
            }

            Button(action: {
                Task {
                    await handleLogin()
                }
            }) {
                if loginInProgress {
                    ProgressView()
                } else {
                    Text("Continue")
                }
            }
        }
        .padding()
    }

    func handleLogin() async {
        loginError = nil
        loginInProgress = true

        do {
          print("Calling SupabaseClient login...")
          if let response = try await SupabaseClient.shared.login(studentID: studentIDHard, password: password) {
              print("Login success")
              self.studentID = studentIDHard
              isLoggedIn = true
          } else {
              print("Login returned nil")
              loginError = "Invalid credentials."
          }

        } catch {
            loginError = "Login failed: \(error.localizedDescription)"
        }

        loginInProgress = false
    }
}





