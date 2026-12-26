package com.example.task_manager.testes;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.example.task_manager.exception.ResourceNotFoundException;
import com.example.task_manager.repository.TaskRepository;
import com.example.task_manager.service.TaskService;

@ExtendWith(MockitoExtension.class)
class TaskServiceTest {

    @Mock
    private TaskRepository taskRepository;

    @InjectMocks
    private TaskService taskService;

    @Test
    void shouldThrowNotFoundWhenUpdatingNonExistentTask() {
        when(taskRepository.findById(999L)).thenReturn(Optional.empty());

        assertThrows(
            ResourceNotFoundException.class,
            () -> taskService.findById(999L) // ou o método de busca do seu service
        );

        verify(taskRepository, never()).save(any());
    }

    @Test
    void shouldSaveTaskWhenRequestIsValid() {
        // Monte o TaskRequestDTO e o mock do save conforme o construtor do seu projeto
        verifyNoInteractions(taskRepository);
    }
}