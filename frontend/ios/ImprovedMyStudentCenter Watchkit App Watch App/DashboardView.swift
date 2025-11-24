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

    var body: some View {
        ScrollView {
            VStack(spacing: 12) {
                Text("MyStudentCenter")
                    .font(.headline)

                if isLoading {
                    ProgressView()
                } else if let cartCount = cartCount {
                    Text("🛒 Items in Cart: \(cartCount)")
                        .font(.subheadline)
                }

                Divider()

                // Navigation buttons
                NavigationLink("📅 View Schedule", destination: ScheduleView())
                NavigationLink("🛒 View Cart", destination: CartView())
                NavigationLink("🔔 Test Notification", destination: NotificationTestView())


                Divider()

                // Optional logout button
                Button("Log Out", role: .destructive) {
                    studentID = ""
                }
                .padding(.top)
            }
            .padding()
        }
        .onAppear {
            loadCartCount()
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
}

