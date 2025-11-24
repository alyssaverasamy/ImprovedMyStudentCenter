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
                            VStack(alignment: .leading, spacing: 4) {
                                Text(item.classInfo.course.name)
                                    .font(.headline)
                                Text("Term: \(item.term.desc)")
                                    .font(.caption)
                            }
                        }
                    }
                }

                // ✅ Always visible, only disabled if cart is empty
                Button("Checkout") {
                    handleCheckout()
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

    private func handleCheckout() {
        guard !studentID.isEmpty else {
            errorMessage = "Missing student ID"
            return
        }

        SupabaseClient.shared.checkoutCart(
            studentID: studentID,
            totalCredits: totalCredits,
            classCount: cartItems.count
        ) { result in
            DispatchQueue.main.async {
                switch result {
                case .success(let response):
                    print("✅ Checkout response:", response)
                    self.showConfirmation = true
                    self.cartItems = []
                    self.errorMessage = nil
                case .failure(let error):
                    print("❌ Checkout failed:", error)
                    self.errorMessage = "Checkout failed. Try again."
                }
            }
        }
    }
}


