"use client";

import { useState, useTransition, useRef, useEffect } from "react";
import { useRouter } from "@/i18n/routing";
import { createTodo, updateTodo, deleteTodo } from "@actions/todos";
import type { TodoItem } from "./todo-data";

type TodoStatus = "completed" | "todo" | "in_progress";

function StatusBadge({ status }: { status: TodoStatus }) {
  const config = {
    completed: {
      bg: "bg-[#DDFFCB]",
      text: "text-[#48782E]",
      label: "Terminé",
    },
    todo: {
      bg: "bg-[#FFD7D8]",
      text: "text-[#FF696C]",
      label: "À faire",
    },
    in_progress: {
      bg: "bg-[#FAE19E]",
      text: "text-[#BA8100]",
      label: "En cours",
    },
  };

  const { bg, text, label } = config[status];

  return (
    <span
      className={`rounded-full px-1.5 py-0.5 text-[11px] font-medium tracking-[-0.02em] ${bg} ${text}`}
    >
      {label}
    </span>
  );
}

function DueDatePicker({
  value,
  onChange,
  isCompleted,
  isPending,
}: {
  value: Date | null;
  onChange: (date: Date | null) => void;
  isCompleted: boolean;
  isPending: boolean;
}) {
  const dateInputRef = useRef<HTMLInputElement>(null);
  const dateLabel = value
    ? new Date(value).toLocaleDateString("fr-FR", { month: "short", day: "numeric" })
    : null;

  function toInputValue(d: Date) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const val = e.target.value;
    onChange(val ? new Date(val + "T00:00:00") : null);
  }

  return (
    <span className="relative inline-flex">
      <input
        ref={dateInputRef}
        type="date"
        value={value ? toInputValue(value) : ""}
        onChange={handleChange}
        disabled={isPending}
        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
      />
      {dateLabel ? (
        <span
          className={`cursor-pointer text-[11px] tracking-[-0.02em] ${
            isCompleted ? "text-black/40" : "text-black/60"
          }`}
        >
          {dateLabel}
        </span>
      ) : (
        <span
          className="material-symbols-outlined cursor-pointer text-[13px] text-neutral-400 hover:text-neutral-600"
          title="Ajouter une date"
        >
          calendar_today
        </span>
      )}
    </span>
  );
}

function TodoItemRow({
  item,
  isFirst,
  onToggle,
  onEdit,
  onDelete,
  onDueDateChange,
  isPending,
}: {
  item: TodoItem;
  isFirst: boolean;
  onToggle: (id: string, currentStatus: TodoStatus) => void;
  onEdit: (id: string, title: string) => void;
  onDelete: (id: string) => void;
  onDueDateChange: (id: string, date: Date | null) => void;
  isPending: boolean;
}) {
  const isCompleted = item.status === "completed";
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(item.title);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing) inputRef.current?.focus();
  }, [isEditing]);

  function handleSubmitEdit() {
    const trimmed = editTitle.trim();
    if (!trimmed || trimmed === item.title) {
      setEditTitle(item.title);
      setIsEditing(false);
      return;
    }
    onEdit(item.id, trimmed);
    setIsEditing(false);
  }

  return (
    <div
      className={`group flex items-center gap-10 ${
        !isFirst ? "border-t border-[#E5DFD1]" : ""
      }`}
    >
      <div className="flex flex-1 flex-col gap-0.5 py-2">
        {isEditing ? (
          <input
            ref={inputRef}
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            onBlur={handleSubmitEdit}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSubmitEdit();
              if (e.key === "Escape") {
                setEditTitle(item.title);
                setIsEditing(false);
              }
            }}
            disabled={isPending}
            className="rounded bg-transparent text-sm font-medium tracking-[-0.02em] text-black outline-none ring-1 ring-neutral-400 px-1 -mx-1"
          />
        ) : (
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="text-left"
          >
            <span
              className={`text-sm font-medium tracking-[-0.02em] ${
                isCompleted ? "text-black/40 line-through" : "text-black"
              }`}
            >
              {item.title}
            </span>
          </button>
        )}
        <div className="flex items-center gap-1.5">
          <DueDatePicker
            value={item.dueDate}
            onChange={(date) => onDueDateChange(item.id, date)}
            isCompleted={isCompleted}
            isPending={isPending}
          />
          <StatusBadge status={item.status} />
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          title="Supprimer"
          disabled={isPending}
          onClick={() => onDelete(item.id)}
          className="opacity-0 transition-opacity group-hover:opacity-100 disabled:opacity-50"
        >
          <span className="material-symbols-outlined text-base text-neutral-400 hover:text-neutral-700">
            close
          </span>
        </button>

        <button
          type="button"
          title={isCompleted ? "Marquer à faire" : "Marquer terminé"}
          disabled={isPending}
          onClick={() => onToggle(item.id, item.status)}
          className="disabled:opacity-50"
        >
          {isCompleted ? (
            <div className="flex h-[17px] w-[17px] items-center justify-center rounded-full bg-[#FFDC8E]">
              <span className="material-symbols-outlined text-sm text-neutral-700">
                check
              </span>
            </div>
          ) : (
            <div className="h-[17px] w-[17px] rounded-full border border-[#E5DFD1] bg-cream-100" />
          )}
        </button>
      </div>
    </div>
  );
}

function AddTodoForm({
  onSubmit,
  isPending,
}: {
  onSubmit: (title: string) => void;
  isPending: boolean;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    onSubmit(trimmed);
    setTitle("");
    setIsEditing(false);
  }

  if (!isEditing) {
    return (
      <button
        type="button"
        onClick={() => setIsEditing(true)}
        className="mb-4 flex shrink-0 items-center justify-center gap-2.5 rounded-2xl border border-dashed border-[#E5DFD1] bg-cream-100 px-[74px] py-4"
      >
        <span className="text-sm font-medium tracking-[-0.02em] text-neutral-700">
          + Ajouter une tâche
        </span>
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mb-4 flex shrink-0 gap-2">
      <input
        autoFocus
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            setTitle("");
            setIsEditing(false);
          }
        }}
        placeholder="Nom de la tâche..."
        disabled={isPending}
        className="flex-1 rounded-2xl border border-[#E5DFD1] bg-cream-100 px-4 py-3 text-sm tracking-[-0.02em] text-neutral-700 placeholder:text-neutral-400 focus:outline-none"
      />
      <button
        type="submit"
        disabled={isPending || !title.trim()}
        className="rounded-2xl bg-neutral-700 px-4 py-3 text-sm font-medium text-white disabled:opacity-50"
      >
        Ajouter
      </button>
    </form>
  );
}

type TodoSidebarProps = {
  items: TodoItem[];
  completedCount: number;
  totalCount: number;
};

export function TodoSidebar({ items, completedCount, totalCount }: TodoSidebarProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleToggle(id: string, currentStatus: TodoStatus) {
    const newStatus = currentStatus === "completed" ? "todo" : "completed";
    startTransition(async () => {
      await updateTodo(id, { status: newStatus });
      router.refresh();
    });
  }

  function handleEdit(id: string, title: string) {
    startTransition(async () => {
      await updateTodo(id, { title });
      router.refresh();
    });
  }

  function handleDueDateChange(id: string, date: Date | null) {
    startTransition(async () => {
      await updateTodo(id, { dueDate: date });
      router.refresh();
    });
  }

  function handleDelete(id: string) {
    startTransition(async () => {
      await deleteTodo(id);
      router.refresh();
    });
  }

  function handleCreate(title: string) {
    startTransition(async () => {
      await createTodo({ title });
      router.refresh();
    });
  }

  return (
    <aside className="flex h-full w-full flex-col rounded-2xl bg-cream-50 p-5">
      <div className="mb-4 flex shrink-0 items-center gap-1.5">
        <h4 className="flex-1 text-[25px] font-bold leading-[120%] tracking-[-0.03em] text-neutral-700">
          À faire
        </h4>

        <span className="text-[25px] font-normal leading-[120%] tracking-[-0.03em] text-neutral-400">
          {completedCount}/{totalCount}
        </span>
      </div>

      <AddTodoForm onSubmit={handleCreate} isPending={isPending} />

      <div className="flex min-h-0 flex-1 flex-col overflow-x-hidden overflow-y-auto">
        {items.length === 0 ? (
          <p className="py-4 text-center text-sm text-neutral-400">
            Aucune tâche pour le moment
          </p>
        ) : (
          items.map((item, index) => (
            <TodoItemRow
              key={item.id}
              item={item}
              isFirst={index === 0}
              onToggle={handleToggle}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onDueDateChange={handleDueDateChange}
              isPending={isPending}
            />
          ))
        )}
      </div>
    </aside>
  );
}
