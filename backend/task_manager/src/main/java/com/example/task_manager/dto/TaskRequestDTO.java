package com.example.task_manager.dto;

import com.example.task_manager.entity.TaskStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record TaskRequestDTO(
        @NotBlank(message = "Titulo e obrigatorio")
        @Size(max = 120, message = "Titulo deve ter no maximo 120 caracteres")
        String title,

        @Size(max = 1000, message = "Descricao deve ter no maximo 1000 caracteres")
        String description,

        TaskStatus status
) {}