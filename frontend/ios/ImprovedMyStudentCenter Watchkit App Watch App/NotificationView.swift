//
//  NotificationView.swift
//  ImprovedMyStudentCenter Watchkit App Watch App
//
//  Created by Christian on 2025-10-20.
//

import SwiftUI

struct NotificationView: View {
    let title: String
    let message: String

    var body: some View {
        VStack(spacing: 6) {
            Text(title.isEmpty ? "MyStudentCenter" : title)
                .font(.headline)
            Text(message)
                .font(.caption)
                .multilineTextAlignment(.center)
        }
        .padding()
    }
}

