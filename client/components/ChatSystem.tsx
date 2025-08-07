import { useState, useEffect, useRef } from "react";
import {
  MessageCircle,
  Send,
  Phone,
  Video,
  MoreVertical,
  Paperclip,
  Smile,
  X,
  Minimize2,
  Maximize2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  content: string;
  timestamp: Date;
  type: "text" | "image" | "file";
  status?: "sending" | "sent" | "delivered" | "read";
}

export interface Chat {
  id: string;
  participantId: string;
  participantName: string;
  participantAvatar?: string;
  participantType: "expert" | "client";
  lastMessage?: Message;
  unreadCount: number;
  isOnline: boolean;
}

interface ChatSystemProps {
  currentUserId: string;
  currentUserType: "expert" | "client";
}

export default function ChatSystem({
  currentUserId,
  currentUserType,
}: ChatSystemProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [activeChat, setActiveChat] = useState<string | null>(null);
  const [newMessage, setNewMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isConnected, setIsConnected] = useState(true);
  const [typingUsers, setTypingUsers] = useState<{ [chatId: string]: string[] }>({});
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [chats, setChats] = useState<Chat[]>([
    {
      id: "1",
      participantId: "expert-1",
      participantName: "Dr. Sarah Chen",
      participantType: "expert",
      unreadCount: 2,
      isOnline: true,
      lastMessage: {
        id: "1",
        senderId: "expert-1",
        senderName: "Dr. Sarah Chen",
        content: "Thank you for your interest in my workshop!",
        timestamp: new Date("2024-02-15T10:30:00"),
        type: "text",
      },
    },
    {
      id: "2",
      participantId: "client-1",
      participantName: "John Smith",
      participantType: "client",
      unreadCount: 0,
      isOnline: false,
      lastMessage: {
        id: "2",
        senderId: "client-1",
        senderName: "John Smith",
        content: "Looking forward to the event!",
        timestamp: new Date("2024-02-14T15:45:00"),
        type: "text",
      },
    },
  ]);

  const [messages, setMessages] = useState<{ [chatId: string]: Message[] }>({
    "1": [
      {
        id: "1",
        senderId: "expert-1",
        senderName: "Dr. Sarah Chen",
        content: "Hello! I received your booking request for the AI workshop.",
        timestamp: new Date("2024-02-15T10:00:00"),
        type: "text",
      },
      {
        id: "2",
        senderId: currentUserId,
        senderName: "You",
        content: "Yes, we are very interested. Could you share more details about the agenda?",
        timestamp: new Date("2024-02-15T10:15:00"),
        type: "text",
      },
      {
        id: "3",
        senderId: "expert-1",
        senderName: "Dr. Sarah Chen",
        content: "Of course! I will send you a detailed agenda. Thank you for your interest in my workshop!",
        timestamp: new Date("2024-02-15T10:30:00"),
        type: "text",
      },
    ],
    "2": [
      {
        id: "1",
        senderId: "client-1",
        senderName: "John Smith",
        content: "Hi, I wanted to confirm the workshop details.",
        timestamp: new Date("2024-02-14T15:30:00"),
        type: "text",
      },
      {
        id: "2",
        senderId: currentUserId,
        senderName: "You",
        content: "Sure! The workshop is scheduled for March 15th at 2 PM.",
        timestamp: new Date("2024-02-14T15:40:00"),
        type: "text",
      },
      {
        id: "3",
        senderId: "client-1",
        senderName: "John Smith",
        content: "Perfect! Looking forward to the event!",
        timestamp: new Date("2024-02-14T15:45:00"),
        type: "text",
      },
    ],
  });

  // Simulate connection status
  useEffect(() => {
    const interval = setInterval(() => {
      setIsConnected(Math.random() > 0.1); // 90% uptime simulation
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  // Simulate typing indicators
  useEffect(() => {
    if (newMessage.length > 0) {
      setIsTyping(true);
      const timeout = setTimeout(() => setIsTyping(false), 1000);
      return () => clearTimeout(timeout);
    }
  }, [newMessage]);

  // Listen for chat initiation events
  useEffect(() => {
    const handleChatInitiation = (event: CustomEvent) => {
      const { participantId, participantName, participantType, participantAvatar } = event.detail;

      // Check if chat already exists
      const existingChat = chats.find(chat => chat.participantId === participantId);

      if (existingChat) {
        // Open existing chat
        openChat(existingChat.id);
      } else {
        // Create new chat
        const newChat: Chat = {
          id: `chat-${Date.now()}`,
          participantId,
          participantName,
          participantAvatar,
          participantType,
          unreadCount: 0,
          isOnline: Math.random() > 0.3, // 70% chance of being online
        };

        setChats(prev => [newChat, ...prev]);
        openChat(newChat.id);

        // Send initial welcome message
        setTimeout(() => {
          const welcomeMsg: Message = {
            id: `msg-${Date.now()}`,
            senderId: currentUserId,
            senderName: "You",
            content: `Hi ${participantName}! I'm interested in learning more about your services.`,
            timestamp: new Date(),
            type: "text",
            status: "sent"
          };

          setMessages(prev => ({
            ...prev,
            [newChat.id]: [welcomeMsg]
          }));
        }, 500);
      }
    };

    window.addEventListener('initiate-chat', handleChatInitiation as EventListener);
    return () => window.removeEventListener('initiate-chat', handleChatInitiation as EventListener);
  }, [chats, currentUserId]);

  const [chats, setChats] = useState<Chat[]>([
    {
      id: "1",
      participantId: "expert-1",
      participantName: "Dr. Sarah Chen",
      participantType: "expert",
      unreadCount: 2,
      isOnline: true,
      lastMessage: {
        id: "1",
        senderId: "expert-1",
        senderName: "Dr. Sarah Chen",
        content: "Thank you for your interest in my workshop!",
        timestamp: new Date("2024-02-15T10:30:00"),
        type: "text",
      },
    },
    {
      id: "2",
      participantId: "client-1",
      participantName: "John Smith",
      participantType: "client",
      unreadCount: 0,
      isOnline: false,
      lastMessage: {
        id: "2",
        senderId: "client-1",
        senderName: "John Smith",
        content: "Looking forward to the event!",
        timestamp: new Date("2024-02-14T15:45:00"),
        type: "text",
      },
    },
  ]);

  const [messages, setMessages] = useState<{ [chatId: string]: Message[] }>({
    "1": [
      {
        id: "1",
        senderId: "expert-1",
        senderName: "Dr. Sarah Chen",
        content: "Hello! I received your booking request for the AI workshop.",
        timestamp: new Date("2024-02-15T10:00:00"),
        type: "text",
      },
      {
        id: "2",
        senderId: currentUserId,
        senderName: "You",
        content:
          "Yes, we are very interested. Could you share more details about the agenda?",
        timestamp: new Date("2024-02-15T10:15:00"),
        type: "text",
      },
      {
        id: "3",
        senderId: "expert-1",
        senderName: "Dr. Sarah Chen",
        content:
          "Of course! I will send you a detailed agenda. Thank you for your interest in my workshop!",
        timestamp: new Date("2024-02-15T10:30:00"),
        type: "text",
      },
    ],
    "2": [
      {
        id: "1",
        senderId: "client-1",
        senderName: "John Smith",
        content: "Hi, I wanted to confirm the workshop details.",
        timestamp: new Date("2024-02-14T15:30:00"),
        type: "text",
      },
      {
        id: "2",
        senderId: currentUserId,
        senderName: "You",
        content: "Sure! The workshop is scheduled for March 15th at 2 PM.",
        timestamp: new Date("2024-02-14T15:40:00"),
        type: "text",
      },
      {
        id: "3",
        senderId: "client-1",
        senderName: "John Smith",
        content: "Perfect! Looking forward to the event!",
        timestamp: new Date("2024-02-14T15:45:00"),
        type: "text",
      },
    ],
  });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, activeChat]);

  const handleSendMessage = () => {
    if (!newMessage.trim() || !activeChat) return;

    const newMsg: Message = {
      id: Date.now().toString(),
      senderId: currentUserId,
      senderName: "You",
      content: newMessage.trim(),
      timestamp: new Date(),
      type: "text",
      status: "sending"
    };

    setMessages((prev) => ({
      ...prev,
      [activeChat]: [...(prev[activeChat] || []), newMsg],
    }));

    // Simulate message delivery status updates
    setTimeout(() => {
      setMessages((prev) => ({
        ...prev,
        [activeChat]: prev[activeChat].map((msg) =>
          msg.id === newMsg.id ? { ...msg, status: "sent" } : msg
        ),
      }));
    }, 500);

    setTimeout(() => {
      setMessages((prev) => ({
        ...prev,
        [activeChat]: prev[activeChat].map((msg) =>
          msg.id === newMsg.id ? { ...msg, status: "delivered" } : msg
        ),
      }));
    }, 1000);

    // Simulate auto-response from the other party
    setTimeout(() => {
      const activeChat_data = chats.find((chat) => chat.id === activeChat);
      if (activeChat_data) {
        const autoResponse: Message = {
          id: (Date.now() + 1).toString(),
          senderId: activeChat_data.participantId,
          senderName: activeChat_data.participantName,
          content: getAutoResponse(newMessage.trim()),
          timestamp: new Date(),
          type: "text",
          status: "delivered"
        };

        setMessages((prev) => ({
          ...prev,
          [activeChat]: [...(prev[activeChat] || []), autoResponse],
        }));

        // Update chat with new message
        setChats((prev) =>
          prev.map((chat) =>
            chat.id === activeChat
              ? { ...chat, lastMessage: autoResponse, unreadCount: chat.unreadCount + 1 }
              : chat,
          ),
        );

        // Play notification sound
        try {
          const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmsgASkLxvLZiDcIGGS57+OZUAX+i8zx2ogOa8nj1KdZJQS+ksnr6bUAAA==');
          audio.volume = 0.3;
          audio.play().catch(() => {}); // Ignore audio play errors
        } catch (e) {
          // Ignore audio errors
        }
      }
    }, 2000 + Math.random() * 3000); // Random delay between 2-5 seconds

    // Update last message in chat
    setChats((prev) =>
      prev.map((chat) =>
        chat.id === activeChat ? { ...chat, lastMessage: newMsg } : chat,
      ),
    );

    setNewMessage("");
  };

  const getAutoResponse = (message: string): string => {
    const responses = [
      "Thank you for your message! I'll get back to you shortly.",
      "Great question! Let me think about that.",
      "I appreciate you reaching out. Let's discuss this further.",
      "That sounds interesting! Can you tell me more?",
      "I'm currently in a meeting but will respond soon.",
      "Thanks for the details. I'll review and get back to you.",
      "Perfect! Let's schedule a call to discuss this.",
      "I understand your requirements. Let me prepare a proposal."
    ];

    return responses[Math.floor(Math.random() * responses.length)];
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const openChat = (chatId: string) => {
    setActiveChat(chatId);
    setIsOpen(true);
    setIsMinimized(false);

    // Mark messages as read
    setChats((prev) =>
      prev.map((chat) =>
        chat.id === chatId ? { ...chat, unreadCount: 0 } : chat,
      ),
    );
  };

  const totalUnread = chats.reduce((sum, chat) => sum + chat.unreadCount, 0);
  const activeChat_data = chats.find((chat) => chat.id === activeChat);

  return (
    <>
      {/* Chat Toggle Button */}
      <div className="fixed bottom-4 right-4 z-50">
        <Button
          onClick={() => setIsOpen(!isOpen)}
          className="relative bg-blue-600 hover:bg-blue-700 rounded-full w-14 h-14 shadow-lg"
        >
          <MessageCircle className="w-6 h-6" />
          {totalUnread > 0 && (
            <Badge className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs">
              {totalUnread}
            </Badge>
          )}
        </Button>
      </div>

      {/* Chat Window */}
      {isOpen && (
        <div
          className={`fixed bottom-20 right-4 w-80 bg-gray-900 border border-gray-700 rounded-lg shadow-xl z-50 ${isMinimized ? "h-14" : "h-96"}`}
        >
          {/* Chat Header */}
          <div className="flex items-center justify-between p-3 border-b border-gray-700">
            <div className="flex items-center space-x-2">
              <MessageCircle className="w-5 h-5 text-blue-400" />
              <span className="font-semibold text-white">
                {activeChat_data ? activeChat_data.participantName : "Messages"}
              </span>
              <div className="flex items-center space-x-2">
                {!isConnected && (
                  <div className="w-2 h-2 bg-red-400 rounded-full" title="Disconnected"></div>
                )}
                {activeChat_data?.isOnline && isConnected && (
                  <div className="w-2 h-2 bg-green-400 rounded-full" title="Online"></div>
                )}
                {activeChat && typingUsers[activeChat]?.length > 0 && (
                  <span className="text-xs text-gray-400 animate-pulse">typing...</span>
                )}
              </div>
            </div>
            <div className="flex items-center space-x-1">
              {activeChat_data && !isMinimized && (
                <>
                  <Button variant="ghost" size="sm">
                    <Phone className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="sm">
                    <Video className="w-4 h-4" />
                  </Button>
                </>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsMinimized(!isMinimized)}
              >
                {isMinimized ? (
                  <Maximize2 className="w-4 h-4" />
                ) : (
                  <Minimize2 className="w-4 h-4" />
                )}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsOpen(false)}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {!isMinimized && (
            <>
              {!activeChat ? (
                /* Chat List */
                <div className="h-80 overflow-y-auto">
                  <div className="p-3">
                    <h3 className="text-sm font-semibold text-gray-400 mb-3">
                      Recent Conversations
                    </h3>
                    <div className="space-y-2">
                      {chats.map((chat) => (
                        <div
                          key={chat.id}
                          onClick={() => openChat(chat.id)}
                          className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-800 cursor-pointer"
                        >
                          <div className="relative">
                            <Avatar className="w-10 h-10">
                              <AvatarImage
                                src={chat.participantAvatar}
                                alt={chat.participantName}
                              />
                              <AvatarFallback>
                                {chat.participantName
                                  .split(" ")
                                  .map((n) => n[0])
                                  .join("")}
                              </AvatarFallback>
                            </Avatar>
                            {chat.isOnline && (
                              <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 rounded-full border-2 border-gray-900"></div>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <p className="font-medium text-white truncate">
                                {chat.participantName}
                              </p>
                              {chat.unreadCount > 0 && (
                                <Badge className="bg-blue-500 text-xs">
                                  {chat.unreadCount}
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm text-gray-400 truncate">
                              {chat.lastMessage?.content || "No messages yet"}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                /* Active Chat */
                <>
                  {/* Messages */}
                  <div className="h-64 overflow-y-auto p-3 space-y-3">
                    {(messages[activeChat] || []).map((message) => (
                      <div
                        key={message.id}
                        className={`flex ${message.senderId === currentUserId ? "justify-end" : "justify-start"}`}
                      >
                        <div
                          className={`max-w-xs px-3 py-2 rounded-lg ${
                            message.senderId === currentUserId
                              ? "bg-blue-600 text-white"
                              : "bg-gray-700 text-gray-200"
                          }`}
                        >
                          <p className="text-sm">{message.content}</p>
                          <div className="flex items-center justify-between mt-1">
                            <p className="text-xs opacity-70">
                              {message.timestamp.toLocaleTimeString("en-IN", {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </p>
                            {message.senderId === currentUserId && message.status && (
                              <div className="text-xs opacity-70 flex items-center space-x-1">
                                {message.status === "sending" && (
                                  <Clock className="w-3 h-3" />
                                )}
                                {message.status === "sent" && (
                                  <span>✓</span>
                                )}
                                {message.status === "delivered" && (
                                  <span>✓✓</span>
                                )}
                                {message.status === "read" && (
                                  <span className="text-blue-400">✓✓</span>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                    <div ref={messagesEndRef} />
                  </div>

                  {/* Message Input */}
                  <div className="p-3 border-t border-gray-700">
                    <div className="flex items-center space-x-2">
                      <Input
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        onKeyPress={handleKeyPress}
                        placeholder="Type a message..."
                        className="flex-1 bg-gray-800 border-gray-600 text-white"
                      />
                      <Button
                        size="sm"
                        onClick={handleSendMessage}
                        disabled={!newMessage.trim()}
                      >
                        <Send className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </>
              )}

              {/* Back button for active chat */}
              {activeChat && (
                <div className="absolute top-3 left-3">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setActiveChat(null)}
                    className="text-gray-400"
                  >
                    ← Back
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </>
  );
}
