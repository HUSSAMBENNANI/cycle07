import Foundation

public struct Conversation: Codable, Identifiable {
    public let id: String
    public let name: String?
    public let phoneNumber: String
    public let profilePicture: String?
    public let lastMessage: String?
    public let lastMessageAt: String?
    public var unreadCount: Int
    public var labelId: String?
    public var labelName: String?
    public var labelColor: String?
    public var labeledAt: String?
    public var isArchived: Bool
    public var aiDisabled: Bool

    enum CodingKeys: String, CodingKey {
        case id
        case name
        case phoneNumber = "phone_number"
        case profilePicture = "profile_picture"
        case lastMessage = "last_message"
        case lastMessageAt = "last_message_at"
        case unreadCount = "unread_count"
        case labelId = "label_id"
        case labelName = "label_name"
        case labelColor = "label_color"
        case labeledAt = "labeled_at"
        case isArchived = "is_archived"
        case aiDisabled = "ai_disabled"
    }
}

public struct Message: Codable, Identifiable {
    public let id: String
    public let conversationId: String?
    public let direction: String
    public let content: String?
    public let mediaType: String?
    public let mediaUrl: String?
    public let fileName: String?
    public var status: String?
    public let createdAt: String?
    public let waMessageId: String?
    public let aiProvider: String?

    enum CodingKeys: String, CodingKey {
        case id
        case conversationId = "conversation_id"
        case direction
        case content
        case mediaType = "media_type"
        case mediaUrl = "media_url"
        case fileName = "file_name"
        case status
        case createdAt = "created_at"
        case waMessageId = "wa_message_id"
        case aiProvider = "ai_provider"
    }
}

public struct Label: Codable, Identifiable {
    public let id: String
    public let name: String
    public let color: String?
    public let aiEnabled: Bool

    enum CodingKeys: String, CodingKey {
        case id
        case name
        case color
        case aiEnabled = "ai_enabled"
    }
}

public struct Payment: Codable, Identifiable {
    public var id: String { imagePath ?? UUID().uuidString }
    public let conversationId: String?
    public let phoneNumber: String?
    public let imagePath: String?
    public let createdAt: String?
    public let paymentType: String?

    enum CodingKeys: String, CodingKey {
        case conversationId = "conversation_id"
        case phoneNumber = "phone_number"
        case imagePath = "image_path"
        case createdAt = "created_at"
        case paymentType = "payment_type"
    }
}

public struct MiniBotMessage: Codable, Identifiable {
    public var id: String { "\(ts ?? 0)_\(content ?? "")" }
    public let dir: String?
    public let content: String?
    public let ts: Int64?
    public let type: String?
    public let mediaUrl: String?

    enum CodingKeys: String, CodingKey {
        case dir
        case content
        case ts
        case type
        case mediaUrl = "media_url"
    }
}

public struct MiniBotResponse: Codable {
    public let ok: Bool
    public let messages: [MiniBotMessage]
}

public struct WsEvent: Codable {
    public let type: String?
    public let data: WsData?
}

public struct WsData: Codable {
    public let message: Message?
    public let conversation: Conversation?
    public let conversationId: String?
    public let unreadCount: Int?
    public let status: String?
    public let waMessageId: String?

    enum CodingKeys: String, CodingKey {
        case message
        case conversation
        case conversationId = "conversation_id"
        case unreadCount = "unread_count"
        case status
        case waMessageId = "wa_message_id"
    }
}
