package com.example.task_manager.service;

import com.example.task_manager.dto.TaskRequestDTO;
import com.example.task_manager.dto.TaskResponseDTO;
import com.example.task_manager.entity.Task;
import com.example.task_manager.entity.TaskStatus;
import com.example.task_manager.exception.ResourceNotFoundException;
import com.example.task_manager.repository.TaskRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TaskService {

    private final TaskRepository taskRepository;

    @Transactional
    public TaskResponseDTO create(TaskRequestDTO request) {
        Task task = Task.builder()
                .title(request.title().trim())
                .description(request.description())
                .status(request.status() != null ? request.status() : TaskStatus.PENDING)
                .build();
        return toResponse(taskRepository.save(task));
    }

    @Transactional(readOnly = true)
    public List<TaskResponseDTO> findAll() {
        return taskRepository.findAll().stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public TaskResponseDTO findById(Long id) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Tarefa nao encontrada: " + id));
        return toResponse(task);
    }

    @Transactional
    public TaskResponseDTO update(Long id, TaskRequestDTO request) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Tarefa nao encontrada: " + id));
        task.setTitle(request.title().trim());
        task.setDescription(request.description());
        if (request.status() != null) {
            task.setStatus(request.status());
        }
        return toResponse(taskRepository.save(task));
    }

    @Transactional
    public void delete(Long id) {
        if (!taskRepository.existsById(id)) {
            throw new ResourceNotFoundException("Tarefa nao encontrada: " + id);
        }
        taskRepository.deleteById(id);
    }

    private TaskResponseDTO toResponse(Task task) {
        return new TaskResponseDTO(
                task.getId(),
                task.getTitle(),
                task.getDescription(),
                task.getStatus(),
                task.getCreatedAt(),
                task.getUpdatedAt()
        );
    }
}