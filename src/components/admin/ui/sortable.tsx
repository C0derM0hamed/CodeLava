"use client";

import { ArrowDown, ArrowUp, GripVertical } from "lucide-react";
import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors } from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useTranslations } from "next-intl";
import { useId, type ReactNode } from "react";
import { buttonClass } from "./styles";

export type SortItem = { id: string; label: string };

export function SortableList({
  items,
  onChange,
  disabled,
  children,
}: {
  items: SortItem[];
  onChange: (ids: string[]) => void;
  disabled?: boolean;
  children: (item: SortItem) => ReactNode;
}) {
  const t = useTranslations("admin.sortable");
  const contextId = useId();
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  function move(from: number, to: number) {
    if (disabled || from < 0 || to < 0 || to >= items.length || from === to) return;
    onChange(arrayMove(items.map(({ id }) => id), from, to));
  }

  const label = (id: string | number) => items.find((item) => item.id === id)?.label ?? "item";

  return (
    <DndContext
      id={contextId}
      sensors={sensors}
      collisionDetection={closestCenter}
      accessibility={{
        announcements: {
          onDragStart: ({ active }) => t("pickedUp", { label: label(active.id) }),
          onDragOver: ({ active, over }) =>
            over ? t("isOver", { active: label(active.id), over: label(over.id) }) : undefined,
          onDragEnd: ({ active, over }) =>
            over
              ? t("droppedOn", { active: label(active.id), over: label(over.id) })
              : t("dropped", { label: label(active.id) }),
          onDragCancel: ({ active }) => t("cancelled", { label: label(active.id) }),
        },
      }}
      onDragEnd={({ active, over }) =>
        over &&
        move(
          items.findIndex(({ id }) => id === active.id),
          items.findIndex(({ id }) => id === over.id),
        )
      }
    >
      <SortableContext items={items} strategy={verticalListSortingStrategy}>
        <ol className="grid gap-2.5">
          {items.map((item, index) => (
            <SortableRow
              key={item.id}
              item={item}
              disabled={disabled}
              onUp={() => move(index, index - 1)}
              onDown={() => move(index, index + 1)}
              first={index === 0}
              last={index === items.length - 1}
              dragLabel={t("drag", { label: item.label })}
              upLabel={t("moveUp", { label: item.label })}
              downLabel={t("moveDown", { label: item.label })}
            >
              {children(item)}
            </SortableRow>
          ))}
        </ol>
      </SortableContext>
    </DndContext>
  );
}

function SortableRow({
  item,
  children,
  disabled,
  onUp,
  onDown,
  first,
  last,
  dragLabel,
  upLabel,
  downLabel,
}: {
  item: SortItem;
  children: ReactNode;
  disabled?: boolean;
  onUp: () => void;
  onDown: () => void;
  first: boolean;
  last: boolean;
  dragLabel: string;
  upLabel: string;
  downLabel: string;
}) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } =
    useSortable({ id: item.id, disabled });
  const iconButton = `${buttonClass} size-9 shrink-0 rounded-lg p-0!`;

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`relative flex flex-wrap items-center gap-2.5 rounded-xl border bg-surface-2 p-3 transition-colors ${
        isDragging ? "z-10 border-lava-500 bg-surface shadow-lava" : "border-line-strong/80 hover:border-line-strong"
      }`}
    >
      <button
        className={`${iconButton} touch-none cursor-grab text-muted hover:text-text active:cursor-grabbing`}
        type="button"
        ref={setActivatorNodeRef}
        {...attributes}
        {...listeners}
        disabled={disabled}
        aria-label={dragLabel}
      >
        <GripVertical size={15} />
      </button>
      <div className="min-w-0 flex-1">{children}</div>
      <div className="flex shrink-0 items-center gap-1.5">
        <button
          className={iconButton}
          type="button"
          disabled={disabled || first}
          onClick={onUp}
          aria-label={upLabel}
        >
          <ArrowUp size={15} />
        </button>
        <button
          className={iconButton}
          type="button"
          disabled={disabled || last}
          onClick={onDown}
          aria-label={downLabel}
        >
          <ArrowDown size={15} />
        </button>
      </div>
    </li>
  );
}
