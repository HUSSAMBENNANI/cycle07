import SwiftUI

// MARK: - App Main Entry Point
@main
struct Cycle07MainApp: App {
    var body: some Scene {
        WindowGroup {
            MainContainerView()
        }
    }
}

struct MainContainerView: View {
    @StateObject private var api = APIService(baseUrl: "http://212.47.79.43:7777")
    @State private var isLoggedIn = false
    @State private var isLoading = false
    @State private var errorMessage: String? = nil
    
    @State private var conversations: [Conversation] = []
    @State private var labels: [Label] = []
    @State private var selectedConversation: Conversation? = nil
    @State private var activeTab: String = "conversations" // conversations, chat, minibot, payments
    
    var body: some View {
        ZStack {
            if !isLoggedIn {
                LoginView(api: api, isLoggedIn: $isLoggedIn, isLoading: $isLoading, errorMessage: $errorMessage) {
                    loadData()
                }
            } else {
                switch activeTab {
                case "conversations":
                    ConversationsView(
                        conversations: conversations,
                        labels: labels,
                        isConnected: api.isConnected,
                        onSelect: { conv in
                            selectedConversation = conv
                            activeTab = "chat"
                        },
                        onOpenPayments: { activeTab = "payments" },
                        onOpenMiniBot: { phone in
                            selectedConversation = Conversation(id: phone, name: phone, phoneNumber: phone, profilePicture: nil, lastMessage: nil, lastMessageAt: nil, unreadCount: 0, labelId: nil, labelName: nil, labelColor: nil, labeledAt: nil, isArchived: false, aiDisabled: false)
                            activeTab = "minibot"
                        },
                        onRefresh: { loadData() }
                    )
                case "chat":
                    if let conv = selectedConversation {
                        ChatView(api: api, conversation: conv, onBack: { activeTab = "conversations" }) {
                            activeTab = "minibot"
                        }
                    }
                case "minibot":
                    if let conv = selectedConversation {
                        MiniBotView(api: api, phone: conv.phoneNumber, name: conv.name ?? conv.phoneNumber) {
                            activeTab = "conversations"
                        }
                    }
                case "payments":
                    PaymentsView(api: api) {
                        activeTab = "conversations"
                    }
                default:
                    EmptyView()
                }
            }
        }
    }
    
    private func loadData() {
        Task {
            if let list = try? await api.getConversations() {
                DispatchQueue.main.async {
                    let filtered = list.filter { $0.labelName?.lowercased().trimmingCharacters(in: .whitespaces) == "cycle 07" }
                    self.conversations = filtered.isEmpty ? list : filtered
                }
            }
            if let lbls = try? await api.getLabels() {
                DispatchQueue.main.async { self.labels = lbls }
            }
            api.connectWebSocket { event in
                if event.type == "new_message", let conv = event.data?.conversation {
                    DispatchQueue.main.async {
                        if let idx = self.conversations.firstIndex(where: { $0.id == conv.id }) {
                            self.conversations[idx] = conv
                        } else {
                            self.conversations.insert(conv, at: 0)
                        }
                    }
                }
            }
        }
    }
}

// MARK: - Login View
struct LoginView: View {
    @ObservedObject var api: APIService
    @Binding var isLoggedIn: Bool
    @Binding var isLoading: Bool
    @Binding var errorMessage: String?
    var onLoginSuccess: () -> Void
    
    @State private var serverUrl = "http://212.47.79.43:7777"
    @State private var username = ""
    @State private var password = ""
    
    var body: some View {
        VStack(spacing: 0) {
            ZStack {
                SkyBackgroundView()
                    .frame(height: 260)
                
                VStack(spacing: 12) {
                    BrandMarkView()
                    Text("BONJOUR")
                        .font(.system(size: 28, weight: .black, design: .rounded))
                        .foregroundColor(.white)
                    Text("كل محادثاتك، بسرعة وفي مكان واحد")
                        .font(.system(size: 14, weight: .medium))
                        .foregroundColor(.white.opacity(0.85))
                }
            }
            
            VStack(alignment: .trailing, spacing: 16) {
                Text("مرحباً بعودتك")
                    .font(.system(size: 24, weight: .bold))
                    .foregroundColor(ModernColors.textPrimary)
                
                Text("أدخل معلوماتك للاتصال بمساحة العمل")
                    .font(.system(size: 14))
                    .foregroundColor(ModernColors.textSecondary)
                
                VStack(spacing: 12) {
                    TextField("عنوان السيرفر", text: $serverUrl)
                        .padding()
                        .background(Color.white)
                        .cornerRadius(14)
                        .overlay(RoundedRectangle(cornerRadius: 14).stroke(ModernColors.divider, lineWidth: 1))
                    
                    TextField("اسم المستخدم", text: $username)
                        .padding()
                        .background(Color.white)
                        .cornerRadius(14)
                        .overlay(RoundedRectangle(cornerRadius: 14).stroke(ModernColors.divider, lineWidth: 1))
                    
                    SecureField("كلمة المرور", text: $password)
                        .padding()
                        .background(Color.white)
                        .cornerRadius(14)
                        .overlay(RoundedRectangle(cornerRadius: 14).stroke(ModernColors.divider, lineWidth: 1))
                }
                .environment(\.layoutDirection, .rightToLeft)
                
                if let err = errorMessage {
                    Text(err)
                        .font(.system(size: 13, weight: .medium))
                        .foregroundColor(ModernColors.error)
                        .padding()
                        .frame(maxWidth: .infinity, alignment: .trailing)
                        .background(ModernColors.error.opacity(0.08))
                        .cornerRadius(12)
                }
                
                Button(action: performLogin) {
                    HStack {
                        if isLoading {
                            ProgressView().progressViewStyle(CircularProgressViewStyle(tint: .white))
                        } else {
                            Text("دخول")
                                .font(.system(size: 17, weight: .bold))
                        }
                    }
                    .frame(maxWidth: .infinity)
                    .frame(height: 54)
                    .background(ModernColors.primary)
                    .foregroundColor(.white)
                    .cornerRadius(16)
                    .shadow(color: ModernColors.primary.opacity(0.3), radius: 8, x: 0, y: 4)
                }
                .disabled(isLoading || username.isEmpty || password.isEmpty)
                
                Spacer()
            }
            .padding(24)
            .background(Color.white)
            .cornerRadius(32)
            .offset(y: -24)
        }
        .background(ModernColors.background)
        .ignoresSafeArea(.all, edges: .top)
    }
    
    private func performLogin() {
        isLoading = true
        errorMessage = nil
        Task {
            do {
                api.baseUrl = serverUrl
                let success = try await api.login(username: username, password: password)
                DispatchQueue.main.async {
                    isLoading = false
                    if success {
                        isLoggedIn = true
                        onLoginSuccess()
                    } else {
                        errorMessage = "فشل تسجيل الدخول: تحقق من اسم المستخدم وكلمة المرور"
                    }
                }
            } catch {
                DispatchQueue.main.async {
                    isLoading = false
                    errorMessage = "خطأ في الاتصال: \(error.localizedDescription)"
                }
            }
        }
    }
}

// MARK: - Conversations View
struct ConversationsView: View {
    var conversations: [Conversation]
    var labels: [Label]
    var isConnected: Bool
    var onSelect: (Conversation) -> Void
    var onOpenPayments: () -> Void
    var onOpenMiniBot: (String) -> Void
    var onRefresh: () -> Void
    
    @State private var searchText = ""
    
    var body: some View {
        VStack(spacing: 0) {
            // Header
            HStack {
                HStack(spacing: 6) {
                    Circle()
                        .fill(isConnected ? ModernColors.success : ModernColors.orange)
                        .frame(width: 8, height: 8)
                    Text(isConnected ? "مباشر" : "جاري الاتصال")
                        .font(.system(size: 12, weight: .bold))
                        .foregroundColor(isConnected ? ModernColors.success : ModernColors.orange)
                }
                
                Spacer()
                
                HStack(spacing: 12) {
                    Button(action: onOpenPayments) {
                        Image(systemName: "creditcard.fill")
                            .foregroundColor(ModernColors.primary)
                            .padding(10)
                            .background(ModernColors.primarySoft)
                            .cornerRadius(12)
                    }
                    Button(action: onRefresh) {
                        Image(systemName: "arrow.clockwise")
                            .foregroundColor(ModernColors.textSecondary)
                            .padding(10)
                            .background(ModernColors.surfaceMuted)
                            .cornerRadius(12)
                    }
                }
                
                Spacer()
                
                HStack(spacing: 10) {
                    VStack(alignment: .trailing) {
                        Text("Cycle 07")
                            .font(.system(size: 18, weight: .bold))
                    }
                    BrandMarkView(compact: true)
                }
            }
            .padding()
            .background(Color.white)
            
            // Conversations List
            ScrollView {
                LazyVStack(spacing: 10) {
                    ForEach(conversations) { conv in
                        HStack(spacing: 12) {
                            Button("Mini-Bot") {
                                onOpenMiniBot(conv.phoneNumber)
                            }
                            .font(.system(size: 11, weight: .bold))
                            .padding(.horizontal, 8)
                            .padding(.vertical, 6)
                            .background(ModernColors.surfaceMuted)
                            .foregroundColor(ModernColors.primary)
                            .cornerRadius(8)
                            
                            Spacer()
                            
                            VStack(alignment: .trailing, spacing: 4) {
                                Text(conv.name ?? conv.phoneNumber)
                                    .font(.system(size: 15, weight: .bold))
                                    .foregroundColor(ModernColors.textPrimary)
                                Text(conv.lastMessage ?? "رسالة وسائط")
                                    .font(.system(size: 13))
                                    .foregroundColor(ModernColors.textSecondary)
                                    .lineLimit(1)
                            }
                            
                            Text(String((conv.name ?? conv.phoneNumber).prefix(1)).uppercased())
                                .font(.system(size: 18, weight: .bold))
                                .foregroundColor(.white)
                                .frame(width: 48, height: 48)
                                .background(LinearGradient(gradient: Gradient(colors: [ModernColors.primary, ModernColors.pink]), startPoint: .topLeading, endPoint: .bottomTrailing))
                                .cornerRadius(16)
                        }
                        .padding()
                        .background(Color.white)
                        .cornerRadius(16)
                        .onTapGesture {
                            onSelect(conv)
                        }
                    }
                }
                .padding(12)
            }
        }
        .background(ModernColors.background)
    }
}

// MARK: - Chat View
struct ChatView: View {
    @ObservedObject var api: APIService
    var conversation: Conversation
    var onBack: () -> Void
    var onOpenMiniBot: () -> Void
    
    @State private var messages: [Message] = []
    @State private var inputText = ""
    
    var body: some View {
        VStack(spacing: 0) {
            HStack {
                Button(action: onOpenMiniBot) {
                    Text("Mini-Bot")
                        .font(.system(size: 12, weight: .bold))
                        .padding(.horizontal, 10)
                        .padding(.vertical, 6)
                        .background(ModernColors.primarySoft)
                        .foregroundColor(ModernColors.primary)
                        .cornerRadius(10)
                }
                Spacer()
                VStack(alignment: .trailing) {
                    Text(conversation.name ?? conversation.phoneNumber)
                        .font(.system(size: 16, weight: .bold))
                    Text(conversation.phoneNumber)
                        .font(.system(size: 12))
                        .foregroundColor(ModernColors.textSecondary)
                }
                Button(action: onBack) {
                    Image(systemName: "chevron.right")
                        .font(.system(size: 18, weight: .bold))
                        .foregroundColor(ModernColors.textPrimary)
                }
            }
            .padding()
            .background(Color.white)
            
            ScrollView {
                VStack(spacing: 10) {
                    ForEach(messages) { msg in
                        HStack {
                            if msg.direction == "outgoing" { Spacer() }
                            Text(msg.content ?? "")
                                .padding(12)
                                .background(msg.direction == "outgoing" ? ModernColors.primary : Color.white)
                                .foregroundColor(msg.direction == "outgoing" ? .white : ModernColors.textPrimary)
                                .cornerRadius(16)
                            if msg.direction != "outgoing" { Spacer() }
                        }
                    }
                }
                .padding()
            }
            
            HStack(spacing: 10) {
                Button(action: send) {
                    Image(systemName: "paperplane.fill")
                        .foregroundColor(.white)
                        .padding(12)
                        .background(ModernColors.primary)
                        .cornerRadius(14)
                }
                TextField("اكتب رسالة...", text: $inputText)
                    .padding(12)
                    .background(ModernColors.background)
                    .cornerRadius(14)
                    .environment(\.layoutDirection, .rightToLeft)
            }
            .padding()
            .background(Color.white)
        }
        .onAppear {
            Task {
                if let msgs = try? await api.getMessages(conversationId: conversation.id) {
                    DispatchQueue.main.async { self.messages = msgs }
                }
            }
        }
        .background(ModernColors.background)
    }
    
    private func send() {
        guard !inputText.isEmpty else { return }
        let text = inputText
        inputText = ""
        let temp = Message(id: UUID().uuidString, conversationId: conversation.id, direction: "outgoing", content: text, mediaType: nil, mediaUrl: nil, fileName: nil, status: "sending", createdAt: nil, waMessageId: nil, aiProvider: nil)
        messages.append(temp)
        Task {
            _ = try? await api.sendMessage(to: conversation.phoneNumber, content: text)
        }
    }
}

// MARK: - MiniBot View
struct MiniBotView: View {
    @ObservedObject var api: APIService
    var phone: String
    var name: String
    var onBack: () -> Void
    
    @State private var messages: [MiniBotMessage] = []
    @State private var inputText = ""
    
    var body: some View {
        VStack(spacing: 0) {
            HStack {
                Spacer()
                Text("Mini-Bot (\(name))")
                    .font(.system(size: 16, weight: .bold))
                Button(action: onBack) {
                    Image(systemName: "chevron.right")
                        .foregroundColor(ModernColors.textPrimary)
                }
            }
            .padding()
            .background(Color.white)
            
            ScrollView {
                VStack(spacing: 10) {
                    ForEach(messages) { msg in
                        HStack {
                            if msg.dir == "out" { Spacer() }
                            Text(msg.content ?? "")
                                .padding(12)
                                .background(msg.dir == "out" ? ModernColors.primary : Color.white)
                                .foregroundColor(msg.dir == "out" ? .white : ModernColors.textPrimary)
                                .cornerRadius(16)
                            if msg.dir != "out" { Spacer() }
                        }
                    }
                }
                .padding()
            }
            
            HStack(spacing: 10) {
                Button(action: send) {
                    Image(systemName: "paperplane.fill")
                        .foregroundColor(.white)
                        .padding(12)
                        .background(ModernColors.cyan)
                        .cornerRadius(14)
                }
                TextField("إرسال عبر Mini-Bot...", text: $inputText)
                    .padding(12)
                    .background(ModernColors.background)
                    .cornerRadius(14)
                    .environment(\.layoutDirection, .rightToLeft)
            }
            .padding()
            .background(Color.white)
        }
        .onAppear {
            Task {
                if let msgs = try? await api.getMiniBotConversation(phone: phone) {
                    DispatchQueue.main.async { self.messages = msgs }
                }
            }
        }
        .background(ModernColors.background)
    }
    
    private func send() {
        guard !inputText.isEmpty else { return }
        let text = inputText
        inputText = ""
        let temp = MiniBotMessage(dir: "out", content: text, ts: Int64(Date().timeIntervalSince1970 * 1000), type: "text", mediaUrl: nil)
        messages.append(temp)
        Task {
            _ = try? await api.sendMiniBotMessage(phone: phone, content: text)
        }
    }
}

// MARK: - Payments View
struct PaymentsView: View {
    @ObservedObject var api: APIService
    var onBack: () -> Void
    
    @State private var payments: [Payment] = []
    
    var body: some View {
        VStack(spacing: 0) {
            HStack {
                Spacer()
                Text("المدفوعات وصل التعبئة")
                    .font(.system(size: 18, weight: .bold))
                Button(action: onBack) {
                    Image(systemName: "chevron.right")
                        .foregroundColor(ModernColors.textPrimary)
                }
            }
            .padding()
            .background(Color.white)
            
            ScrollView {
                VStack(spacing: 12) {
                    ForEach(payments) { pay in
                        HStack(spacing: 14) {
                            VStack(alignment: .trailing) {
                                Text(pay.phoneNumber ?? "غير معروف")
                                    .font(.system(size: 15, weight: .bold))
                                Text(pay.createdAt ?? "")
                                    .font(.system(size: 12))
                                    .foregroundColor(ModernColors.textSecondary)
                            }
                            Spacer()
                            Image(systemName: "doc.fill")
                                .font(.system(size: 24))
                                .foregroundColor(ModernColors.primary)
                                .padding(12)
                                .background(ModernColors.primarySoft)
                                .cornerRadius(12)
                        }
                        .padding()
                        .background(Color.white)
                        .cornerRadius(16)
                    }
                }
                .padding()
            }
        }
        .onAppear {
            Task {
                if let list = try? await api.getPayments() {
                    DispatchQueue.main.async { self.payments = list }
                }
            }
        }
        .background(ModernColors.background)
    }
}
