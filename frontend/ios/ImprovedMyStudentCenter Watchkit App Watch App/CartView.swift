//
//  CartView.swift
//  ImprovedMyStudentCenter Watchkit App Watch App
//
//  Created by Christian on 2025-10-18.
//

import SwiftUI

struct CartView: View {
    @State private var cartItems: [CartItem] = []
    @State private var isLoading = true
    @State private var errorMessage: String?
    @State private var showConfirmation = false

    @AppStorage("studentID") var studentID: String = ""

    var totalCredits: Double {
        Double(cartItems.count) * 3.0
    }

    var body: some View {
        VStack {
            if isLoading {
                ProgressView("Loading Cart…")
            } else if let error = errorMessage {
                Text("❌ \(error)").foregroundColor(.red)
            } else {
                if cartItems.isEmpty {
                    Text("Your cart is empty.")
                } else {
                    List {
                        ForEach(cartItems) { item in
                            HStack {
                                VStack(alignment: .leading, spacing: 4) {

                                    Text(item.sectionInfo.classInfo.course.name)
                                        .font(.headline)

                                    Text("Course ID: \(item.sectionInfo.classInfo.course.id)")
                                        .font(.caption)

                                    Text("Class ID: \(item.classID)")
                                        .font(.caption2)
                                }

                                Spacer()

                                // 🗑 Delete button
                                Button {
                                    deleteCartItem(item)
                                } label: {
                                    Image(systemName: "trash")
                                        .foregroundColor(.red)
                                }
                            }
                        }
                    }
                }

                Button("Checkout") {
                    checkoutCart()
                }
                .disabled(cartItems.isEmpty)
                .buttonStyle(.borderedProminent)
                .padding(.top, 8)
            }
        }
        .onAppear {
            loadCart()
        }
        .navigationTitle("My Cart")
        .alert(isPresented: $showConfirmation) {
            Alert(
                title: Text("Checkout Successful"),
                message: Text("You have been enrolled in \(cartItems.count) classes."),
                dismissButton: .default(Text("OK"))
            )
        }
    }

    // -------------------------------------------------------------
    // Load Cart
    // -------------------------------------------------------------
    private func loadCart() {
        guard !studentID.isEmpty else {
            errorMessage = "Missing student ID"
            isLoading = false
            return
        }

        SupabaseClient.shared.fetchCartItems(studentID: studentID) { result in
            DispatchQueue.main.async {
                isLoading = false
                switch result {
                case .success(let items):
                    self.cartItems = items
                case .failure(let error):
                    self.errorMessage = "Failed to load cart."
                    print("❌ Cart fetch error:", error)
                }
            }
        }
    }

    // -------------------------------------------------------------
    // Delete Single Cart Item
    // -------------------------------------------------------------
    private func deleteCartItem(_ item: CartItem) {
        guard let url = URL(string:
            "http://localhost:5050/student/\(studentID)/cart?section_id=\(item.sectionID)&class_id=\(item.classID)"
        ) else { return }

        var request = URLRequest(url: url)
        request.httpMethod = "DELETE"

        URLSession.shared.dataTask(with: request) { _, _, error in
            DispatchQueue.main.async {
                if let error = error {
                    print("❌ Delete failed:", error)
                    return
                }

                // Remove from local array
                self.cartItems.removeAll { $0.id == item.id }
            }
        }.resume()
    }

    // -------------------------------------------------------------
    // Checkout → Enroll All Items
    // -------------------------------------------------------------
    private func checkoutCart() {
        guard !studentID.isEmpty else {
            errorMessage = "Missing student ID"
            return
        }

        let items = cartItems

        // enroll sequentially
        Task {
            for item in items {
                await enroll(item: item)
            }

            DispatchQueue.main.async {
                self.showConfirmation = true
                self.cartItems = []
            }
        }
    }

    private func enroll(item: CartItem) async {
        guard let url = URL(string: "http://localhost:5050/student/\(studentID)/enrollment") else { return }

        var request = URLRequest(url: url)
        request.httpMethod = "POST"

        let body: [String: Any] = [
            "section_id": item.sectionID,
            "class_id": item.classID
        ]

        request.httpBody = try? JSONSerialization.data(withJSONObject: body)
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")

        do {
            let (_, _) = try await URLSession.shared.data(for: request)
            print("✅ Enrolled:", item.classID)
        } catch {
            print("❌ Enrollment failed:", error)
        }
    }
}
