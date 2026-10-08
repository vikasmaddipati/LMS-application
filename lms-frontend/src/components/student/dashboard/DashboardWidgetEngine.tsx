"use client";

import React, { useState, useEffect } from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy
} from "@dnd-kit/sortable";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";
import api from "@/lib/api";

interface WidgetProps {
  id: string;
  children: React.ReactNode;
  isEditMode: boolean;
}

function SortableWidget({ id, children, isEditMode }: WidgetProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : "auto",
    opacity: isDragging ? 0.8 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} className="relative group">
      {isEditMode && (
        <div
          {...attributes}
          {...listeners}
          className="absolute top-2 right-2 p-1.5 bg-gray-200 dark:bg-gray-700 rounded-md shadow-sm cursor-grab active:cursor-grabbing z-10 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
        >
          <GripVertical size={16} className="text-gray-600 dark:text-gray-300" />
        </div>
      )}
      <div className={isEditMode ? "ring-2 ring-indigo-500/50 rounded-2xl" : ""}>
        {children}
      </div>
    </div>
  );
}

const defaultLayout = [
  "journey-stepper",
  "continue-learning-row", // Need to group continue-learning + live classes together or handle grid layout
  "assignments-tests-row",
  "progress-recommendations-row",
  "quick-actions"
];

interface DashboardWidgetEngineProps {
  initialLayout?: string[] | null;
  widgets: Record<string, React.ReactNode>;
  isEditMode: boolean;
}

export function DashboardWidgetEngine({ initialLayout, widgets, isEditMode }: DashboardWidgetEngineProps) {
  const [layout, setLayout] = useState<string[]>([]);

  useEffect(() => {
    if (initialLayout && initialLayout.length > 0) {
      // Filter out widgets that no longer exist, and add new ones that aren't in layout
      const validLayout = initialLayout.filter(id => widgets[id] !== undefined);
      const missingWidgets = Object.keys(widgets).filter(id => !validLayout.includes(id));
      setLayout([...validLayout, ...missingWidgets]);
    } else {
      // Match default layout with available widgets
      const defaultValid = defaultLayout.filter(id => widgets[id] !== undefined);
      const missingWidgets = Object.keys(widgets).filter(id => !defaultValid.includes(id));
      setLayout([...defaultValid, ...missingWidgets]);
    }
  }, [initialLayout, widgets]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setLayout((items) => {
        const oldIndex = items.indexOf(String(active.id));
        const newIndex = items.indexOf(String(over.id));
        const newLayout = arrayMove(items, oldIndex, newIndex);
        
        // Save layout to API
        api.post('/dashboard/preferences', { widgetLayout: newLayout })
           .catch(err => console.error("Failed to save layout preferences", err));
           
        return newLayout;
      });
    }
  };

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={layout} strategy={verticalListSortingStrategy}>
        <div className="flex flex-col gap-8 w-full">
          {layout.map((id) => (
            <SortableWidget key={id} id={id} isEditMode={isEditMode}>
              {widgets[id]}
            </SortableWidget>
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}
