import { useContext } from "react";
import { AuthContext } from "@/contexts/AuthContext";

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    // Check if we're in a development environment and provide a helpful error
    if (import.meta.env.DEV) {
      console.error(
        "useAuth called outside AuthProvider. Component hierarchy:",
      );
      console.error("Make sure AuthProvider wraps your component tree.");
    }
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
