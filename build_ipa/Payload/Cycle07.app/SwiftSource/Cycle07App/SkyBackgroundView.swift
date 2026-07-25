import SwiftUI

public struct SkyBackgroundView: View {
    @State private var cloudOffset1: CGFloat = -150
    @State private var cloudOffset2: CGFloat = 350
    @State private var birdOffset: CGFloat = 400
    
    public init() {}

    public var body: some View {
        ZStack {
            LinearGradient(
                gradient: Gradient(colors: [
                    ModernColors.primaryDeep,
                    ModernColors.primary,
                    Color(hex: "8D3ED0"),
                    ModernColors.pink
                ]),
                startPoint: .topLeading,
                endPoint: .bottomTrailing
            )
            .ignoresSafeArea()
            
            // Soft Cloud 1
            CloudShape()
                .fill(Color.white.opacity(0.9))
                .frame(width: 120, height: 36)
                .offset(x: cloudOffset1, y: -40)
                .onAppear {
                    withAnimation(Animation.linear(duration: 18).repeatForever(autoreverses: false)) {
                        cloudOffset1 = 350
                    }
                }
            
            // Soft Cloud 2
            CloudShape()
                .fill(Color.white.opacity(0.65))
                .frame(width: 90, height: 28)
                .offset(x: cloudOffset2, y: 30)
                .onAppear {
                    withAnimation(Animation.linear(duration: 28).repeatForever(autoreverses: false)) {
                        cloudOffset2 = -150
                    }
                }
        }
    }
}

struct CloudShape: Shape {
    func path(in rect: CGRect) -> Path {
        var path = Path()
        let radius = rect.height / 2
        path.addRoundedRect(in: rect, cornerSize: CGSize(width: radius, height: radius))
        path.addEllipse(in: CGRect(x: rect.minX + 15, y: rect.minY - 10, width: 30, height: 30))
        path.addEllipse(in: CGRect(x: rect.minX + 35, y: rect.minY - 16, width: 38, height: 38))
        return path
    }
}

public struct BrandMarkView: View {
    public var compact: Bool = false
    
    public init(compact: Bool = false) {
        self.compact = compact
    }

    public var body: some View {
        Text("B")
            .font(.system(size: compact ? 22 : 38, weight: .black, design: .rounded))
            .foregroundColor(ModernColors.primary)
            .frame(width: compact ? 42 : 70, height: compact ? 42 : 70)
            .background(Color.white)
            .cornerRadius(compact ? 12 : 22)
            .shadow(color: Color.black.opacity(0.15), radius: compact ? 3 : 8, x: 0, y: 4)
    }
}
