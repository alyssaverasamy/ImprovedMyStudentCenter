//
//  ContentView.swift
//  ImprovedMyStudentCenterWatch Watch App
//
//  Created by Christian on 2024-11-22.
//

import SwiftUI

struct ContentView: View {
    let viewModel = ViewModel()
    var body: some View {
        VStack {
            Image(systemName: "globe")
                .imageScale(.large)
                .foregroundStyle(.tint)
            Text("Hello, world!")
             Button("SEND", action: {viewModel.sendMessage()})
        }
        .padding()
    }
}

#Preview {
    ContentView()
}
