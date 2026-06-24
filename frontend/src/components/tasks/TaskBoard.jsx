import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { Link } from 'react-router-dom';
import { taskService } from '../../services/taskService.js';

const COLUMNS = [
  { id: 'pending', label: 'Pending' },
  { id: 'active', label: 'Active' },
  { id: 'completed', label: 'Completed' },
];

const PRIORITY_COLORS = { low: '#10b981', medium: '#f59e0b', high: '#ef4444' };

export default function TaskBoard({ tasks, onTasksChange }) {
  const grouped = COLUMNS.reduce((acc, col) => {
    acc[col.id] = tasks.filter((t) => t.status === col.id);
    return acc;
  }, {});

  const handleDragEnd = async (result) => {
    const { source, destination, draggableId } = result;
    if (!destination) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;

    const newStatus = destination.droppableId;

    // Optimistic UI update
    const updated = tasks.map((t) => (t._id === draggableId ? { ...t, status: newStatus } : t));
    onTasksChange(updated);

    try {
      await taskService.updateTask(draggableId, { status: newStatus });
    } catch (err) {
      // Revert on failure
      onTasksChange(tasks);
    }
  };

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <div className="board-columns">
        {COLUMNS.map((col) => (
          <Droppable key={col.id} droppableId={col.id}>
            {(provided, snapshot) => (
              <div
                className={`board-column ${snapshot.isDraggingOver ? 'drag-over' : ''}`}
                ref={provided.innerRef}
                {...provided.droppableProps}
              >
                <div className="board-column-header">
                  {col.label}
                  <span className="count">{grouped[col.id].length}</span>
                </div>

                {grouped[col.id].map((task, index) => (
                  <Draggable key={task._id} draggableId={task._id} index={index}>
                    {(dragProvided, dragSnapshot) => (
                      <Link
                        to={`/tasks/${task._id}`}
                        className={`board-card ${dragSnapshot.isDragging ? 'dragging' : ''}`}
                        ref={dragProvided.innerRef}
                        {...dragProvided.draggableProps}
                        {...dragProvided.dragHandleProps}
                        style={{ ...dragProvided.draggableProps.style, display: 'block' }}
                      >
                        <span className="priority-dot" style={{ background: PRIORITY_COLORS[task.priority] }} />
                        {task.title}
                      </Link>
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        ))}
      </div>
    </DragDropContext>
  );
}
