"use client";

import Dexie, { type Table } from "dexie";
import type { Design } from "@/lib/api/types";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  createdAt: string;
  designId?: string;
}

class HomeDesignerDB extends Dexie {
  designs!: Table<Design, string>;
  messages!: Table<ChatMessage, string>;

  constructor() {
    super("simvix-home-designer");
    this.version(1).stores({
      designs: "id, createdAt, space, style, favorite",
      messages: "id, createdAt",
    });
  }
}

export const db = new HomeDesignerDB();
