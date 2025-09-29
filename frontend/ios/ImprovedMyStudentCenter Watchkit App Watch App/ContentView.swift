//
//  ContentView.swift
//  ImprovedMyStudentCenter Watchkit App Watch App
//
//  Created by Christian on 2025-09-26.
//

import SwiftUI

struct ContentView: View {
    var body: some View {
        VStack {
            Text("⌚ MyStudentCenter Watch App")
                .padding()

            Button("Enroll in classes in cart") {
                WatchSessionManager.shared.sendMessageToPhone([
                    "text": "Hello from Watch!"
                ])
            }
        }
    }
}


#Preview {
    ContentView()
}
