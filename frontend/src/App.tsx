import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  createTask,
  deleteTask,
  getTasks,
  updateTask,
} from "./services/taskApi";
import type { Task, TaskStatus } from "./types/task";

type FilterOption = "ALL" | TaskStatus;

const BADGE_STYLE: Record<TaskStatus, string> = {
  PENDING: "bg-amber-100 text-amber-800",
  IN_PROGRESS: "bg-sky-100 text-sky-800",
  DONE: "bg-emerald-100 text-emerald-800",
};

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filter, setFilter] = useState<FilterOption>("ALL");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<TaskStatus>("PENDING");
  const [editingId, setEditingId] = useState<number | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function loadTasks() {
    setLoading(true);
    setError(null);
    try {
      const data = await getTasks();
      setTasks(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao buscar tarefas.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadTasks();
  }, []);

  const summary = useMemo(() => {
    return {
      total: tasks.length,
      pending: tasks.filter((t) => t.status === "PENDING").length,
      inProgress: tasks.filter((t) => t.status === "IN_PROGRESS").length,
      done: tasks.filter((t) => t.status === "DONE").length,
    };
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    if (filter === "ALL") return tasks;
    return tasks.filter((t) => t.status === filter);
  }, [tasks, filter]);

  function clearForm() {
    setEditingId(null);
    setTitle("");
    setDescription("");
    setStatus("PENDING");
  }

  function startEditing(task: Task) {
    setEditingId(task.id);
    setTitle(task.title);
    setDescription(task.description ?? "");
    setStatus(task.status);
    setError(null);
    setFeedback(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setError("Preencha o título da tarefa.");
      return;
    }

    setSaving(true);
    setError(null);
    setFeedback(null);

    const payload = {
      title: cleanTitle,
      description: description.trim() || undefined,
      status,
    };

    try {
      if (editingId !== null) {
        const updated = await updateTask(editingId, payload);
        setTasks((prev) =>
          prev.map((item) => (item.id === editingId ? updated : item))
        );
        setFeedback("Tarefa atualizada.");
      } else {
        const created = await createTask(payload);
        setTasks((prev) => [created, ...prev]);
        setFeedback("Tarefa criada.");
      }
      clearForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao salvar tarefa.");
    } finally {
      setSaving(false);
    }
  }

  async function handleRemove(id: number) {
    setError(null);
    setFeedback(null);
    try {
      await deleteTask(id);
      setTasks((prev) => prev.filter((item) => item.id !== id));
      if (editingId === id) clearForm();
      setFeedback("Tarefa excluída.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao excluir tarefa.");
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <main className="mx-auto max-w-5xl space-y-4 px-3 py-4 sm:px-6 sm:py-6">
        <header className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-lg font-semibold sm:text-xl">Task Manager</h1>
            <p className="text-xs text-slate-500">
              Layout compacto e responsivo
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5 text-xs font-medium">
            <span className="rounded-md bg-slate-900 px-2.5 py-1 text-white">
              Total: {summary.total}
            </span>
            <span className="rounded-md bg-amber-100 px-2 py-1 text-amber-800">
              Pendentes: {summary.pending}
            </span>
            <span className="rounded-md bg-sky-100 px-2 py-1 text-sky-800">
              Em curso: {summary.inProgress}
            </span>
            <span className="rounded-md bg-emerald-100 px-2 py-1 text-emerald-800">
              Concluídas: {summary.done}
            </span>
          </div>
        </header>

        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 gap-2 rounded-lg border border-slate-200 bg-white p-3 sm:grid-cols-2 lg:grid-cols-12"
        >
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Título"
            maxLength={120}
            className="h-9 rounded-md border border-slate-300 px-2.5 text-sm outline-none focus:border-slate-900 lg:col-span-3"
          />

          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Descrição curta (opcional)"
            maxLength={255}
            className="h-9 rounded-md border border-slate-300 px-2.5 text-sm outline-none focus:border-slate-900 lg:col-span-4"
          />

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as TaskStatus)}
            className="h-9 rounded-md border border-slate-300 bg-white px-2 text-sm outline-none focus:border-slate-900 lg:col-span-2"
          >
            <option value="PENDING">PENDING</option>
            <option value="IN_PROGRESS">IN_PROGRESS</option>
            <option value="DONE">DONE</option>
          </select>

          <div className="flex gap-1.5 sm:col-span-2 lg:col-span-3">
            <button
              type="submit"
              disabled={saving}
              className="h-9 flex-1 rounded-md bg-slate-900 px-3 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-60"
            >
              {saving ? "Salvando..." : editingId !== null ? "Atualizar" : "Adicionar"}
            </button>

            {editingId !== null && (
              <button
                type="button"
                onClick={clearForm}
                className="h-9 rounded-md border border-slate-300 px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                Cancelar
              </button>
            )}
          </div>
        </form>

        {error && (
          <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
            {error}
          </div>
        )}

        {feedback && (
          <div className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
            {feedback}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {(["ALL", "PENDING", "IN_PROGRESS", "DONE"] as FilterOption[]).map(
              (option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setFilter(option)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                    filter === option
                      ? "bg-slate-900 text-white"
                      : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {option === "ALL" ? `Todas (${summary.total})` : option}
                </button>
              )
            )}
          </div>

          <button
            type="button"
            onClick={() => void loadTasks()}
            className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
          >
            Recarregar
          </button>
        </div>

        {loading ? (
          <div className="rounded-lg border border-slate-200 bg-white p-4 text-sm text-slate-500">
            Carregando tarefas...
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="rounded-lg border border-slate-200 bg-white p-4 text-sm text-slate-500">
            Nenhuma tarefa encontrada.
          </div>
        ) : (
          <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
            {filteredTasks.map((task) => (
              <li
                key={task.id}
                className="flex flex-col gap-2 px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs text-slate-400">#{task.id}</span>
                    <span className="truncate text-sm font-medium text-slate-900">
                      {task.title}
                    </span>
                    <span
                      className={`rounded px-1.5 py-0.5 text-[11px] font-medium ${BADGE_STYLE[task.status]}`}
                    >
                      {task.status}
                    </span>
                  </div>
                  {task.description && (
                    <p className="truncate text-xs text-slate-500">
                      {task.description}
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 gap-1.5">
                  <button
                    type="button"
                    onClick={() => startEditing(task)}
                    className="rounded-md border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleRemove(task.id)}
                    className="rounded-md border border-red-200 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-50"
                  >
                    Excluir
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}