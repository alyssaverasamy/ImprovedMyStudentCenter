//
//  LoginView.swift
//  ImprovedMyStudentCenter Watchkit App Watch App
//
//  Created by Christian on 2025-10-22.
//

import SwiftUI

struct LoginView: View {
    @State private var studentID: String = ""
    @State private var password: String = ""
    @State private var loginError: String?
    @State private var loginInProgress = false
    @State private var isLoggedIn = false

    @AppStorage("studentID") private var savedStudentID: String = ""

    private let studentIDHard = "123456789"
    private let passwordHard = "admin"

    var body: some View {
        ScrollView {
            VStack(spacing: 18) {
              
                SectionHeader(title: "Welcome to MyStudentCenter Apple Watch Edition")

                SectionHeader(title: "Enter Student ID")

                RoundedBox {
                    StudentIDPad(studentID: $studentID)
                }

                SectionHeader(title: "Enter Password")

                RoundedBox {
                    PasswordPad(password: $password)
                }


                if let error = loginError {
                    Text(error)
                        .foregroundColor(.red)
                        .font(.caption)
                        .multilineTextAlignment(.center)
                }

                Button(action: {
                    Task { await handleLogin() }
                }) {
                    if loginInProgress {
                        ProgressView()
                    } else {
                        Text("Continue")
                            .font(.body)
                            .foregroundColor(.black)
                            .frame(maxWidth: .infinity, minHeight: 34)
                            .background(Color.white)
                            .cornerRadius(12)
                    }
                }
                .padding(.top, 6)
              NavigationLink(
                  destination: DashboardView(studentID: savedStudentID)
                      .navigationBarBackButtonHidden(true),
                  isActive: $isLoggedIn
              ) { EmptyView() }
              .hidden()
            }
            .padding()
        }
    }

    func handleLogin() async {
        loginError = nil
        loginInProgress = true

        guard studentID == studentIDHard else {
            loginError = "Invalid Student ID."
            loginInProgress = false
            return
        }

        guard password == passwordHard else {
            loginError = "Invalid Password."
            loginInProgress = false
            return
        }

        do {
            if let _ = try await SupabaseClient.shared.login(studentID: studentID, password: password) {
                savedStudentID = studentID
                isLoggedIn = true
            } else {
                loginError = "Login failed."
            }
        } catch {
            loginError = "Login error: \(error.localizedDescription)"
        }

        loginInProgress = false
    }
}

struct SectionHeader: View {
    let title: String

    var body: some View {
        Text(title)
            .font(.headline)
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding(10)
            .foregroundColor(.white)
            .background(Color(red: 0/255, green: 63/255, blue: 115/255)) // deep navy
            .cornerRadius(12)
    }
}

struct RoundedBox<Content: View>: View {
    let content: Content

    init(@ViewBuilder content: () -> Content) {
        self.content = content()
    }

    var body: some View {
        VStack {
            content
        }
        .padding(12)
        .background(Color(red: 0/255, green: 63/255, blue: 115/255).opacity(0.9))
        .cornerRadius(16)
    }
}

struct StudentIDPad: View {
    @Binding var studentID: String

    let rows = [
        ["1","2","3"],
        ["4","5","6"],
        ["7","8","9"],
        ["←","0","OK"]
    ]

    let buttonSize: CGFloat = 36

    var body: some View {
        VStack(spacing: 10) {
            Text(studentID)
                .font(.title3)
                .foregroundColor(.white)

            ForEach(rows, id: \.self) { row in
                HStack(spacing: 10) {
                    ForEach(row, id: \.self) { label in
                        Button {
                            press(label)
                        } label: {
                            Text(label)
                                .font(.headline)
                                .foregroundColor(.black)
                                .frame(width: buttonSize, height: buttonSize)
                                .background(Color.white)
                                .cornerRadius(buttonSize / 2)
                        }
                    }
                }
            }
        }
    }

    func press(_ label: String) {
        switch label {
        case "←": if !studentID.isEmpty { studentID.removeLast() }
        case "OK": break
        default: studentID.append(label)
        }
    }
}



struct PasswordPad: View {
    @Binding var password: String

    let chars = ["a","d","m","i","n"]
    let buttonSize: CGFloat = 36

    var body: some View {
        VStack(spacing: 10) {

            Text(String(repeating: "•", count: password.count))
                .font(.title3)
                .foregroundColor(.white)

            HStack(spacing: 10) {
                ForEach(chars, id: \.self) { char in
                    Button {
                        password.append(char)
                    } label: {
                        Text(char)
                            .font(.headline)
                            .foregroundColor(.black)
                            .frame(width: buttonSize, height: buttonSize)
                            .background(Color.white)
                            .cornerRadius(buttonSize / 2)
                    }
                }
            }

            Button("Clear") {
                password = ""
            }
            .foregroundColor(.white)
            .font(.caption)
            .padding(.top, 6)
        }
    }
}











