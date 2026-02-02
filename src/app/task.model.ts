export interface Task {
  id: number;
  title: string;
  description?: string;
  category: string;
  priority: 'High' | 'Medium' | 'Low';
  dueDate: string;
  completed: boolean;
}
