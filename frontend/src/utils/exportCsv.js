// Generates and triggers a CSV download from an array of task objects.
export function exportTasksToCSV(tasks, filename = 'tasks-export.csv') {
  const headers = ['Title', 'Description', 'Status', 'Priority', 'Due Date', 'Progress %', 'Tags'];

  const escapeCell = (value) => {
    const str = String(value ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = tasks.map((t) =>
    [
      t.title,
      t.description || '',
      t.status,
      t.priority,
      t.dueDate ? new Date(t.dueDate).toLocaleDateString() : '',
      t.progress ?? 0,
      (t.tags || []).join('; '),
    ]
      .map(escapeCell)
      .join(',')
  );

  const csv = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
