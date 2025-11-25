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
        VStack(spacing: 12) {
            ZStack {
                Circle()
                    .fill(Color.orange.opacity(0.2))
                    .frame(width: 50, height: 50)

                Image(systemName: "bell.fill")
                    .foregroundColor(.orange)
                    .font(.system(size: 24, weight: .bold))
            }

            Text(title.isEmpty ? "MyStudentCenter" : title)
                .font(.system(.title3, design: .rounded).bold())
                .foregroundColor(.white)
                .multilineTextAlignment(.center)

            Text(message)
                .font(.system(.footnote, design: .rounded))
                .foregroundColor(.gray)
                .multilineTextAlignment(.center)
                .lineLimit(nil) // 👈 ensure it wraps
                .fixedSize(horizontal: false, vertical: true) // 👈 allow vertical growth
        }
        .padding()
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(Color(red: 0.15, green: 0.15, blue: 0.15))
    }
}




