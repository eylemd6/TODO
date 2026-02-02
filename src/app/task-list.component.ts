import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Task } from './task.model';
import { TaskService } from './task.service';
import { TaskFormComponent } from './task-form.component';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [CommonModule, FormsModule, TaskFormComponent],
  template: `
    <!-- Add Task Button -->
    <div style="text-align: center; margin-bottom: 20px;">
      <button 
        (click)="openAddModal()"
        style="
          padding: 12px 30px;
          background: #7e57c2;
          color: white;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 600;
          font-size: 16px;
          box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        "
      >
        + Add New Task
      </button>
    </div>

    <!-- Task Form Modal -->
    <app-task-form
      [task]="selected"
      [isVisible]="showModal"
      (save)="save($event)"
      (close)="closeModal()"
    ></app-task-form>

    <!-- Delete Confirmation Dialog -->
    <div 
      *ngIf="showDeleteConfirm"
      style="
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.5);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 2000;
      "
      (click)="cancelDelete()"
    >
      <div 
        style="
          background: white;
          border-radius: 12px;
          padding: 30px;
          max-width: 400px;
          width: 90%;
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
        "
        (click)="$event.stopPropagation()"
      >
        <h3 style="margin-top: 0; color: #e74c3c;">Delete Task?</h3>
        <p style="color: #666;">Are you sure you want to delete this task? This action cannot be undone.</p>
        <div style="display: flex; gap: 10px; margin-top: 20px;">
          <button
            (click)="confirmDelete()"
            style="
              flex: 1;
              padding: 10px;
              background: #e74c3c;
              color: white;
              border: none;
              border-radius: 6px;
              cursor: pointer;
              font-weight: 600;
            "
          >
            Delete
          </button>
          <button
            (click)="cancelDelete()"
            style="
              flex: 1;
              padding: 10px;
              background: #95a5a6;
              color: white;
              border: none;
              border-radius: 6px;
              cursor: pointer;
              font-weight: 600;
            "
          >
            Cancel
          </button>
        </div>
      </div>
    </div>

    <!-- Filters and Statistics -->
    <div style="
      background: white;
      padding: 20px;
      border-radius: 12px;
      margin-bottom: 20px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    ">
      <div style="display: flex; gap: 15px; margin-bottom: 15px; flex-wrap: wrap;">
        <div style="flex: 1; min-width: 200px;">
          <label style="display: block; margin-bottom: 5px; font-weight: 600;">Filter/Sort:</label>
          <select 
            [(ngModel)]="viewMode"
            (ngModelChange)="currentPage = 1"
            style="
              width: 100%;
              padding: 10px;
              border: 2px solid #ddd;
              border-radius: 6px;
              font-size: 14px;
            "
          >
            <option value="All">All Tasks</option>
            <option value="Work">Work</option>
            <option value="Personal">Personal</option>
            <option value="School">School</option>
            <option value="separator1" disabled>──────────</option>
            <option value="newest">Newest → Oldest</option>
            <option value="oldest">Oldest → Newest</option>
          </select>
        </div>

        <div style="flex: 1; min-width: 200px;">
          <label style="display: block; margin-bottom: 5px; font-weight: 600;">Statistics for:</label>
          <select 
            [(ngModel)]="statsFilter"
            style="
              width: 100%;
              padding: 10px;
              border: 2px solid #ddd;
              border-radius: 6px;
              font-size: 14px;
            "
          >
            <option>All</option>
            <option>Work</option>
            <option>Personal</option>
            <option>School</option>
          </select>
        </div>
      </div>

      <div style="
        background: #f8f9fa;
        padding: 15px;
        border-radius: 8px;
        text-align: center;
      ">
        <p style="margin: 0; font-size: 18px; color: #7e57c2;">
          Completed: <strong>{{ completionPercentage }}%</strong>
          ({{ completedCount }} / {{ totalCount }})
        </p>
      </div>
    </div>

    <!-- Task List -->
    <div style="
      background: white;
      padding: 20px;
      border-radius: 12px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    ">
      <div *ngIf="paginatedTasks.length === 0" style="
        text-align: center;
        padding: 40px;
        color: #999;
      ">
        <p style="font-size: 18px;">No tasks found. Add your first task!</p>
      </div>

      <ul style="list-style: none; padding: 0; margin: 0;">
        <li
          *ngFor="let task of paginatedTasks"
          style="
            margin-bottom: 15px;
            padding: 15px;
            background: #f8f9fa;
            border-radius: 10px;
            display: flex;
            align-items: center;
            gap: 15px;
            border-left: 4px solid;
          "
          [style.borderLeftColor]="getPriorityColor(task.priority)"
        >
          <input 
            type="checkbox" 
            [checked]="task.completed"
            (change)="toggle(task)"
            style="
              width: 20px;
              height: 20px;
              cursor: pointer;
            "
          />
          
          <div style="flex: 1;">
            <div
              [style.textDecoration]="task.completed ? 'line-through' : ''"
              [style.color]="task.completed ? '#999' : '#333'"
              style="font-weight: 600; font-size: 16px; margin-bottom: 5px;"
            >
              {{ task.title }}
            </div>
            <div style="font-size: 13px; color: #666;">
              <span 
                [style.background]="getPriorityColor(task.priority)"
                style="
                  color: white;
                  padding: 2px 8px;
                  border-radius: 4px;
                  margin-right: 8px;
                  font-weight: 600;
                "
              >
                {{ task.priority }}
              </span>
              <span style="margin-right: 8px;">Category: {{ task.category }}</span>
              <span *ngIf="task.dueDate">Due Date:{{ task.dueDate }}</span>
            </div>
            <div *ngIf="task.description" style="
              font-size: 13px;
              color: #777;
              margin-top: 5px;
            ">
              {{ task.description }}
            </div>
          </div>

          <button 
            (click)="edit(task)"
            style="
              padding: 8px 16px;
              background: #3498db;
              color: white;
              border: none;
              border-radius: 6px;
              cursor: pointer;
              font-weight: 600;
            "
          >
            Edit
          </button>
          <button 
            (click)="initiateDelete(task.id)"
            style="
              padding: 8px 16px;
              background: #e74c3c;
              color: white;
              border: none;
              border-radius: 6px;
              cursor: pointer;
              font-weight: 600;
            "
          >
            Delete
          </button>
        </li>
      </ul>

      <!-- Pagination -->
      <div *ngIf="totalPages > 1" style="
        margin-top: 20px;
        display: flex;
        justify-content: center;
        align-items: center;
        gap: 10px;
      ">
        <button
          (click)="previousPage()"
          [disabled]="currentPage === 1"
          [style.opacity]="currentPage === 1 ? '0.5' : '1'"
          [style.cursor]="currentPage === 1 ? 'not-allowed' : 'pointer'"
          style="
            padding: 8px 16px;
            background: #7e57c2;
            color: white;
            border: none;
            border-radius: 6px;
            font-weight: 600;
          "
        >
          Previous
        </button>

        <span style="padding: 8px 16px; font-weight: 600;">
          Page {{ currentPage }} of {{ totalPages }}
        </span>

        <button
          (click)="nextPage()"
          [disabled]="currentPage === totalPages"
          [style.opacity]="currentPage === totalPages ? '0.5' : '1'"
          [style.cursor]="currentPage === totalPages ? 'not-allowed' : 'pointer'"
          style="
            padding: 8px 16px;
            background: #7e57c2;
            color: white;
            border: none;
            border-radius: 6px;
            font-weight: 600;
          "
        >
          Next
        </button>
      </div>
    </div>
  `
})
export class TaskListComponent implements OnInit {
  tasks: Task[] = [];
  selected: Task | null = null;
  viewMode: 'All' | 'Work' | 'Personal' | 'School' | 'newest' | 'oldest' = 'All';
  statsFilter = 'All';
  showModal = false;
  showDeleteConfirm = false;
  taskToDelete: number | null = null;
  
  // Pagination
  currentPage = 1;
  itemsPerPage = 5;

  constructor(private service: TaskService) {}

  ngOnInit() {
    this.load();
  }

  load() {
    this.tasks = this.service.getTasks();
  }

  openAddModal() {
    this.selected = null;
    this.showModal = true;
  }

  save(task: Task) {
    const exists = this.tasks.find(t => t.id === task.id);
    exists ? this.service.update(task) : this.service.add(task);
    this.selected = null;
    this.showModal = false;
    this.load();
  }

  closeModal() {
    this.showModal = false;
    this.selected = null;
  }

  edit(task: Task) {
    this.selected = task;
    this.showModal = true;
  }

  initiateDelete(id: number) {
    this.taskToDelete = id;
    this.showDeleteConfirm = true;
  }

  confirmDelete() {
    if (this.taskToDelete !== null) {
      this.service.delete(this.taskToDelete);
      this.load();
      
      // Adjust current page if needed
      if (this.paginatedTasks.length === 0 && this.currentPage > 1) {
        this.currentPage--;
      }
    }
    this.cancelDelete();
  }

  cancelDelete() {
    this.showDeleteConfirm = false;
    this.taskToDelete = null;
  }

  toggle(task: Task) {
    task.completed = !task.completed;
    this.service.update(task);
  }

  getPriorityColor(priority: string): string {
    switch (priority) {
      case 'High': return '#e74c3c';
      case 'Medium': return '#f39c12';
      case 'Low': return '#27ae60';
      default: return '#95a5a6';
    }
  }

  get completionPercentage(): number {
    const relevantTasks =
      this.statsFilter === 'All'
        ? this.tasks
        : this.tasks.filter(t => t.category === this.statsFilter);
    if (relevantTasks.length === 0) return 0;
    const completedCount = relevantTasks.filter(t => t.completed).length;
    return Math.round((completedCount / relevantTasks.length) * 100);
  }

  get completedCount(): number {
    const relevantTasks =
      this.statsFilter === 'All'
        ? this.tasks
        : this.tasks.filter(t => t.category === this.statsFilter);
    return relevantTasks.filter(t => t.completed).length;
  }

  get totalCount(): number {
    return this.statsFilter === 'All'
      ? this.tasks.length
      : this.tasks.filter(t => t.category === this.statsFilter).length;
  }

  get filtered() {
    let result = this.tasks;

    // CATEGORY FILTER
    if (
      this.viewMode === 'Work' ||
      this.viewMode === 'Personal' ||
      this.viewMode === 'School'
    ) {
      result = result.filter(t => t.category === this.viewMode);
    }

    // SORTING
    if (this.viewMode === 'newest' || this.viewMode === 'oldest') {
      result = result.slice().sort((a, b) => {
        if (!a.dueDate && !b.dueDate) return 0;
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        const dateA = new Date(a.dueDate).getTime();
        const dateB = new Date(b.dueDate).getTime();
        return this.viewMode === 'newest' ? dateB - dateA : dateA - dateB;
      });
    }

    return result;
  }

  get paginatedTasks(): Task[] {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    return this.filtered.slice(startIndex, endIndex);
  }

  get totalPages(): number {
    return Math.ceil(this.filtered.length / this.itemsPerPage);
  }

  nextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
    }
  }

  previousPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }
}
