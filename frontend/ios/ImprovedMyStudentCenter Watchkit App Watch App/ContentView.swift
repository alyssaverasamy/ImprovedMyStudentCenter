//
//  ContentView.swift
//  ImprovedMyStudentCenter Watchkit App Watch App
//
//  Created by Christian on 2025-09-26.
//

import SwiftUI

struct ContentView: View {
    @AppStorage("studentID") var studentID: String = ""

    var body: some View {
        NavigationStack {
            if studentID.isEmpty {
                LoginView()
            } else {
                DashboardView()
            }
        }
    }
}


