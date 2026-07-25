import Foundation
import Combine

public class APIService: ObservableObject {
    @Published public var isConnected: Bool = false
    public var baseUrl: String
    private var webSocketTask: URLSessionWebSocketTask?
    
    public init(baseUrl: String) {
        self.baseUrl = baseUrl.trimmingCharacters(in: CharacterSet(charactersIn: "/"))
    }
    
    private func url(_ path: String) -> URL? {
        return URL(string: "\(baseUrl)\(path)")
    }
    
    public func login(username: String, password: String) async throws -> Bool {
        guard let requestUrl = url("/login") else { return false }
        var request = URLRequest(url: requestUrl)
        request.httpMethod = "POST"
        let bodyString = "username=\(username.addingPercentEncoding(withAllowedCharacters: .urlQueryAllowed) ?? "")&password=\(password.addingPercentEncoding(withAllowedCharacters: .urlQueryAllowed) ?? "")"
        request.httpBody = bodyString.data(using: .utf8)
        request.setValue("application/x-www-form-urlencoded", forHTTPHeaderField: "Content-Type")
        
        let (_, response) = try await URLSession.shared.data(for: request)
        if let httpResponse = response as? HTTPURLResponse {
            return httpResponse.statusCode == 200 || httpResponse.statusCode == 303
        }
        return true
    }
    
    public func getConversations() async throws -> [Conversation] {
        guard let requestUrl = url("/api/conversations") else { return [] }
        let (data, _) = try await URLSession.shared.data(from: requestUrl)
        let decoder = JSONDecoder()
        return try decoder.decode([Conversation].self, from: data)
    }
    
    public func getMessages(conversationId: String) async throws -> [Message] {
        guard let requestUrl = url("/api/conversations/\(conversationId)/messages") else { return [] }
        let (data, _) = try await URLSession.shared.data(from: requestUrl)
        let decoder = JSONDecoder()
        return try decoder.decode([Message].self, from: data)
    }
    
    public func sendMessage(to: String, content: String) async throws -> Bool {
        guard let requestUrl = url("/api/messages/send") else { return false }
        var request = URLRequest(url: requestUrl)
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        let payload = ["to": to, "content": content]
        request.httpBody = try JSONSerialization.data(withJSONObject: payload)
        
        let (_, response) = try await URLSession.shared.data(for: request)
        if let httpResponse = response as? HTTPURLResponse {
            return httpResponse.statusCode == 200
        }
        return false
    }
    
    public func markAsRead(conversationId: String) async {
        guard let requestUrl = url("/api/conversations/\(conversationId)/read") else { return }
        var request = URLRequest(url: requestUrl)
        request.httpMethod = "POST"
        _ = try? await URLSession.shared.data(for: request)
    }
    
    public func getLabels() async throws -> [Label] {
        guard let requestUrl = url("/api/labels") else { return [] }
        let (data, _) = try await URLSession.shared.data(from: requestUrl)
        return try JSONDecoder().decode([Label].self, from: data)
    }
    
    public func getPayments() async throws -> [Payment] {
        guard let requestUrl = url("/api/payments") else { return [] }
        let (data, _) = try await URLSession.shared.data(from: requestUrl)
        return try JSONDecoder().decode([Payment].self, from: data)
    }
    
    public func getMiniBotConversation(phone: String) async throws -> [MiniBotMessage] {
        let cleanPhone = phone.replacingOccurrences(of: "[^0-9]", with: "", options: .regularExpression)
        let formattedPhone = cleanPhone.hasPrefix("06") || cleanPhone.hasPrefix("07") ? "212" + String(cleanPhone.dropFirst()) : cleanPhone
        guard let host = URL(string: baseUrl)?.host else { return [] }
        guard let requestUrl = URL(string: "http://\(host):7777/api/conversations/\(formattedPhone)") else { return [] }
        
        let (data, _) = try await URLSession.shared.data(from: requestUrl)
        let res = try JSONDecoder().decode(MiniBotResponse.self, from: data)
        return res.messages
    }
    
    public func sendMiniBotMessage(phone: String, content: String) async throws -> Bool {
        let cleanPhone = phone.replacingOccurrences(of: "[^0-9]", with: "", options: .regularExpression)
        let formattedPhone = cleanPhone.hasPrefix("06") || cleanPhone.hasPrefix("07") ? "212" + String(cleanPhone.dropFirst()) : cleanPhone
        guard let host = URL(string: baseUrl)?.host else { return false }
        guard let requestUrl = URL(string: "http://\(host):7777/api/send") else { return false }
        
        var request = URLRequest(url: requestUrl)
        request.httpMethod = "POST"
        request.setValue("application/json; charset=utf-8", forHTTPHeaderField: "Content-Type")
        let payload = ["phone": formattedPhone, "text": content]
        request.httpBody = try JSONSerialization.data(withJSONObject: payload)
        
        let (_, response) = try await URLSession.shared.data(for: request)
        if let httpResponse = response as? HTTPURLResponse {
            return httpResponse.statusCode == 200
        }
        return false
    }
    
    public func connectWebSocket(onMessage: @escaping (WsEvent) -> Void) {
        var wsString = baseUrl.replacingOccurrences(of: "http://", with: "ws://").replacingOccurrences(of: "https://", with: "wss://")
        wsString += "/ws"
        guard let wsUrl = URL(string: wsString) else { return }
        
        webSocketTask?.cancel(with: .goingAway, reason: nil)
        webSocketTask = URLSession.shared.webSocketTask(with: wsUrl)
        webSocketTask?.resume()
        DispatchQueue.main.async { self.isConnected = true }
        
        receiveWebSocketMessage(onMessage: onMessage)
    }
    
    private func receiveWebSocketMessage(onMessage: @escaping (WsEvent) -> Void) {
        webSocketTask?.receive { [weak self] result in
            switch result {
            case .success(let message):
                switch message {
                case .string(let text):
                    if let data = text.data(using: .utf8),
                       let event = try? JSONDecoder().decode(WsEvent.self, from: data) {
                        DispatchQueue.main.async { onMessage(event) }
                    }
                default: break
                }
                self?.receiveWebSocketMessage(onMessage: onMessage)
            case .failure:
                DispatchQueue.main.async { self?.isConnected = false }
            }
        }
    }
}
