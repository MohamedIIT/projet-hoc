package com.smartlocation.dto;

import lombok.Data;

import java.util.List;
import java.util.Map;

@Data
public class ChatMessage {

    private String message;
    private Long propertyId; // optional: context about a specific property

    /** Conversation history: each entry has "role" (user/assistant) and "content" */
    private List<Map<String, String>> history;
}
