package com.smartlocation.controller;

import com.smartlocation.dto.ChatMessage;
import com.smartlocation.service.ChatbotService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Collections;
import java.util.Map;

@RestController
@RequestMapping("/api/chatbot")
@RequiredArgsConstructor
public class ChatbotController {

    private final ChatbotService chatbotService;

    @PostMapping("/ask")
    public ResponseEntity<Map<String, String>> ask(@RequestBody ChatMessage chatMessage) {
        String response = chatbotService.getResponse(
                chatMessage.getMessage(),
                chatMessage.getHistory() != null ? chatMessage.getHistory() : Collections.emptyList()
        );
        return ResponseEntity.ok(Map.of("response", response));
    }
}
