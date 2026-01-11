"use client";

type TodoStatus = "completed" | "todo" | "in_progress";

type TodoItem = {
  title: string;
  date: string;
  status: TodoStatus;
};

const todoItems: TodoItem[] = [
  { title: "Budget engagé", date: "Sept 18", status: "completed" },
  { title: "Budget engagé", date: "Sept 18", status: "todo" },
  { title: "Budget engagé", date: "Sept 18", status: "todo" },
  { title: "Budget engagé", date: "Sept 18", status: "in_progress" },
  { title: "Budget engagé", date: "Sept 18", status: "in_progress" },
];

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

function TodoItemRow({ item, isFirst }: { item: TodoItem; isFirst: boolean }) {
  const isCompleted = item.status === "completed";

  return (
    <div
      className={`flex items-center gap-10 ${
        !isFirst ? "border-t border-[#E5DFD1]" : ""
      }`}
    >
      <div className="flex flex-1 flex-col gap-0.5 py-2">
        <span
          className={`text-sm font-medium tracking-[-0.02em] ${
            isCompleted
              ? "text-black/40 line-through"
              : "text-black"
          }`}
        >
          {item.title}
        </span>
        <div className="flex items-center gap-1.5">
          <span
            className={`text-[11px] tracking-[-0.02em] ${
              isCompleted ? "text-black/40" : "text-black/60"
            }`}
          >
            {item.date}
          </span>
          <StatusBadge status={item.status} />
        </div>
      </div>

      {isCompleted ? (
        <div className="flex h-[17px] w-[17px] items-center justify-center rounded-full bg-[#FFDC8E]">
          <span className="material-symbols-outlined text-sm text-neutral-700">
            check
          </span>
        </div>
      ) : (
        <div className="h-[17px] w-[17px] rounded-full border border-[#E5DFD1] bg-cream-100" />
      )}
    </div>
  );
}

export function TodoSidebar() {
  const completedCount = todoItems.filter(
    (item) => item.status === "completed"
  ).length;
  const totalCount = todoItems.length;

  return (
    <aside className="flex h-[465px] w-full flex-col rounded-2xl bg-cream-50 p-5">
      {/* Header */}
      <div className="mb-4 flex shrink-0 items-center gap-1.5">
        <h4 className="flex-1 text-[25px] font-bold leading-[120%] tracking-[-0.03em] text-neutral-700">
          À faire
        </h4>

        <button className="flex items-center gap-0.5 rounded-2xl border border-[#E5DFD1] bg-white px-3 py-1">
          <span className="text-xs tracking-[-0.02em] text-neutral-700">
            Vue d&apos;ensemble
          </span>
          <span className="material-symbols-outlined text-xs text-neutral-700">
            keyboard_arrow_down
          </span>
        </button>

        <span className="text-[25px] font-normal leading-[120%] tracking-[-0.03em] text-neutral-400">
          {completedCount}/{totalCount}
        </span>
      </div>

      {/* Add Task Button */}
      <button className="mb-4 flex shrink-0 items-center justify-center gap-2.5 rounded-2xl border border-dashed border-[#E5DFD1] bg-cream-100 px-[74px] py-4">
        <span className="text-sm font-medium tracking-[-0.02em] text-neutral-700">
          + Ajouter une tâche
        </span>
      </button>

      {/* Todo List */}
      <div className="flex min-h-0 flex-1 flex-col overflow-x-hidden overflow-y-auto">
        {todoItems.map((item, index) => (
          <TodoItemRow
            key={`${item.title}-${index}`}
            item={item}
            isFirst={index === 0}
          />
        ))}
      </div>
    </aside>
  );
}

