package com.example.task_manager.dto;

import com.example.task_manager.entity.TaskStatus;
import java.time.Instant;

public record TaskResponseDTO(
        Long id,
        String title,
        String description,
        TaskStatus status,
        Instant createdAt,
        Instant updatedAt
) {}