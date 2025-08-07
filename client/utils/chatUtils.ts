import { Chat, Message } from "@/components/ChatSystem";

export const createNewChat = (
  participantId: string,
  participantName: string,
  participantType: "expert" | "client",
  participantAvatar?: string,
): Chat => {
  return {
    id: `chat-${Date.now()}`,
    participantId,
    participantName,
    participantAvatar,
    participantType,
    unreadCount: 0,
    isOnline: Math.random() > 0.3, // 70% chance of being online
  };
};

export const sendInitialMessage = (
  chatId: string,
  senderId: string,
  senderName: string,
  content: string,
): Message => {
  return {
    id: `msg-${Date.now()}`,
    senderId,
    senderName,
    content,
    timestamp: new Date(),
    type: "text",
    status: "sent",
  };
};

export const getWelcomeMessage = (
  userType: "expert" | "client",
  userName: string,
): string => {
  if (userType === "expert") {
    return `Hi! I'm interested in booking you for an event. Are you available to discuss the details?`;
  } else {
    return `Hello! Thank you for reaching out. I'd be happy to help you with your event needs.`;
  }
};

export const formatMessageTime = (timestamp: Date): string => {
  const now = new Date();
  const diff = now.getTime() - timestamp.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;

  return timestamp.toLocaleDateString("en-IN", {
    month: "short",
    day: "numeric",
  });
};
