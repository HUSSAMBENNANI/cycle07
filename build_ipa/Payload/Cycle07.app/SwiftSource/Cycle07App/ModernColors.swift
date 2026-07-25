import SwiftUI

public struct ModernColors {
    public static let primary = Color(hex: "6D35D5")
    public static let primaryDeep = Color(hex: "42108B")
    public static let primarySoft = Color(hex: "EDE3FF")
    public static let pink = Color(hex: "FF2B9A")
    public static let cyan = Color(hex: "08B7E8")
    public static let orange = Color(hex: "FFA043")
    public static let background = Color(hex: "F7F5FB")
    public static let surface = Color(hex: "FFFFFF")
    public static let surfaceMuted = Color(hex: "F0ECF7")
    public static let textPrimary = Color(hex: "20182B")
    public static let textSecondary = Color(hex: "766C82")
    public static let success = Color(hex: "19A873")
    public static let error = Color(hex: "E54B65")
    public static let divider = Color(hex: "E9E3F1")
}

extension Color {
    init(hex: String) {
        let hex = hex.trimmingCharacters(in: CharacterSet.alphanumerics.inverted)
        var int: UInt64 = 0
        Scanner(string: hex).scanHexInt64(&int)
        let a, r, g, b: UInt64
        switch hex.count {
        case 3:
            (a, r, g, b) = (255, (int >> 8 * 17), (int >> 4 & 0xF) * 17, (int & 0xF) * 17)
        case 6:
            (a, r, g, b) = (255, int >> 16, int >> 8 & 0xFF, int & 0xFF)
        case 8:
            (a, r, g, b) = (int >> 24, int >> 16 & 0xFF, int >> 8 & 0xFF, int & 0xFF)
        default:
            (a, r, g, b) = (1, 1, 1, 0)
        }
        self.init(
            .sRGB,
            red: Double(r) / 255,
            green: Double(g) / 255,
            blue: Double(b) / 255,
            opacity: Double(a) / 255
        )
    }
}
