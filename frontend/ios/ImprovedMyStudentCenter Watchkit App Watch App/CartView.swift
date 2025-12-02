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
    @State private var enrolledCount: Int = 0


    @AppStorage("studentID") var studentID: String = ""

    var body: some View {
        ScrollView {
            VStack(spacing: 12) {

  
                Text("My Cart")
                    .font(.headline)
                    .foregroundColor(.white)
                    .padding(.vertical, 6)
                    .frame(maxWidth: .infinity)
                    .background(
                        RoundedRectangle(cornerRadius: 12)
                            .fill(Color(red: 0/255, green: 63/255, blue: 115/255))
                    )
                    .padding(.horizontal)


                if isLoading {
                    ProgressView("Loading Cart…")

                } else if let error = errorMessage {
                    Text("❌ \(error)")
                        .foregroundColor(.red)

                } else if cartItems.isEmpty {
                    Text("Your cart is empty.")
                        .foregroundColor(.gray)

                } else {

                    LazyVStack(spacing: 10) {
                        ForEach(cartItems) { item in
                            CartItemCard(item: item) {
                                deleteCartItem(item)
                            }
                            .padding(.horizontal)
                        }
                    }
                }


                Button {
                    checkoutCart()
                } label: {
                    Text("Checkout")
                        .font(.headline)
                        .frame(maxWidth: .infinity)
                        .padding()
                        .background(Color.white)
                        .cornerRadius(12)
                        .foregroundColor(.black)
                }
                .padding(.horizontal)
                .padding(.top, 6)
                .disabled(cartItems.isEmpty)
                .opacity(cartItems.isEmpty ? 0.4 : 1.0)

            }
            .padding(.bottom, 12)
        }
        .onAppear { loadCart() }
        .alert(isPresented: $showConfirmation) {
            Alert(
                title: Text("Checkout Successful"),
                message: Text("You have been enrolled in \(enrolledCount) classes."),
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

    private func deleteCartItem(_ item: CartItem) {
        guard let url = URL(string:
            "http://localhost:5050/student/\(studentID)/cart?section_id=\(item.sectionID)&class_id=\(item.classID)"
        ) else { return }

        var request = URLRequest(url: url)
        request.httpMethod = "DELETE"

        URLSession.shared.dataTask(with: request) { _, _, error in
            DispatchQueue.main.async {
                if error != nil {
                    print("❌ Delete failed:", error ?? "")
                    return
                }
                self.cartItems.removeAll { $0.id == item.id }
            }
        }.resume()
    }

  private func checkoutCart() {
      Task {
          let count = cartItems.count   // save BEFORE removing
          
          for item in cartItems {
              await enroll(item: item)
          }

          DispatchQueue.main.async {
              enrolledCount = count      // store the value for the alert
              showConfirmation = true
              cartItems.removeAll()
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
            let _ = try await URLSession.shared.data(for: request)
        } catch {
            print("❌ Enrollment failed:", error)
        }
    }
}

struct CartItemCard: View {
    let item: CartItem
    let onDelete: () -> Void

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
          
          Text(item.sectionInfo.classInfo.course.name)
              .font(.headline)
              .foregroundColor(.white)
              .fixedSize(horizontal: false, vertical: true)


          
          HStack(alignment: .top) {
            Text("Course ID: \(item.sectionInfo.classInfo.course.id)")
                .foregroundColor(.white.opacity(0.9))
                .font(.caption)

              //Spacer()

              Button(action: onDelete) {
                  Image(systemName: "trash")
                      .foregroundColor(.white)
                      .font(.system(size: 12))
              }
          }


            Text("Class ID: \(item.classID)")
                .foregroundColor(.white.opacity(0.8))
                .font(.caption2)
        }
        .padding()
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(
            RoundedRectangle(cornerRadius: 14)
                .fill(Color(red: 0/255, green: 63/255, blue: 115/255))
        )
        .padding(.vertical, 4)
    }
}





