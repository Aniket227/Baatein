import { Message } from "../../types/aiTypes";

// Type for list items (messages or date dividers)
export type ListItem = Message | { type: 'dateDivider'; date: string; ts: number };

