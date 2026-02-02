import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Task } from './task.model';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <!-- Modal Backdrop -->
    <div 
      *ngIf="isVisible"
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
        z-index: 1000;
      "
      (click)="closeModal()"
    >
      <!-- Modal Content -->
      <div 
        style="
          background: white;
          border-radius: 12px;
          padding: 30px;
          max-width: 500px;
          width: 90%;
          max-height: 90vh;
          overflow-y: auto;
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
        "
        (click)="$event.stopPropagation()"
      >
        <h2 style="text-align: center; margin-bottom: 25px; color: #7e57c2;">
          {{ task ? 'Edit Task' : 'Add Task' }}
        </h2>
        
        <form (ngSubmit)="submit()" style="display: flex; flex-direction: column; gap: 15px;">
          <!-- Title Input -->
          <div>
            <label style="display: block; margin-bottom: 5px; font-weight: 600;">
              Title *
            </label>
            <input
              type="text"
              placeholder="Enter task title"
              [(ngModel)]="form.title"
              name="title"
              maxlength="50"
              required
              style="
                width: 100%;
                padding: 10px;
                border: 2px solid #ddd;
                border-radius: 6px;
                font-size: 14px;
                box-sizing: border-box;
              "
            />
            <small style="color: #666;">{{ form.title.length }}/50 characters</small>
          </div>

          <!-- Description -->
          <div>
            <label style="display: block; margin-bottom: 5px; font-weight: 600;">
              Description
            </label>
            <textarea
              placeholder="Enter task description"
              [(ngModel)]="form.description"
              name="description"
              rows="3"
              maxlength="200"
              style="
                width: 100%;
                padding: 10px;
                border: 2px solid #ddd;
                border-radius: 6px;
                font-size: 14px;
                resize: vertical;
                box-sizing: border-box;
              "
            ></textarea>
            <small style="color: #666;">{{ (form.description || '').length }}/200 characters</small>
          </div>

          <!-- Category -->
          <div>
            <label style="display: block; margin-bottom: 5px; font-weight: 600;">
              Category
            </label>
            <select
              [(ngModel)]="form.category"
              name="category"
              style="
                width: 100%;
                padding: 10px;
                border: 2px solid #ddd;
                border-radius: 6px;
                font-size: 14px;
                box-sizing: border-box;
              "
            >
              <option>Work</option>
              <option>Personal</option>
              <option>School</option>
            </select>
          </div>

          <!-- Priority Buttons -->
          <div>
            <label style="display: block; margin-bottom: 8px; font-weight: 600;">
              Priority
            </label>
            <div style="display: flex; gap: 10px;">
              <button
                type="button"
                (click)="form.priority = 'High'"
                [style.background]="form.priority === 'High' ? '#e74c3c' : '#ddd'"
                [style.color]="form.priority === 'High' ? 'white' : '#333'"
                style="
                  flex: 1;
                  padding: 10px;
                  border: none;
                  border-radius: 6px;
                  cursor: pointer;
                  font-weight: 600;
                  transition: all 0.2s;
                "
              >
                High
              </button>
              <button
                type="button"
                (click)="form.priority = 'Medium'"
                [style.background]="form.priority === 'Medium' ? '#f39c12' : '#ddd'"
                [style.color]="form.priority === 'Medium' ? 'white' : '#333'"
                style="
                  flex: 1;
                  padding: 10px;
                  border: none;
                  border-radius: 6px;
                  cursor: pointer;
                  font-weight: 600;
                  transition: all 0.2s;
                "
              >
                Medium
              </button>
              <button
                type="button"
                (click)="form.priority = 'Low'"
                [style.background]="form.priority === 'Low' ? '#27ae60' : '#ddd'"
                [style.color]="form.priority === 'Low' ? 'white' : '#333'"
                style="
                  flex: 1;
                  padding: 10px;
                  border: none;
                  border-radius: 6px;
                  cursor: pointer;
                  font-weight: 600;
                  transition: all 0.2s;
                "
              >
                Low
              </button>
            </div>
          </div>

          <!-- Due Date with improved navigation -->
          <div>
            <label style="display: block; margin-bottom: 5px; font-weight: 600;">
              Due Date
            </label>
            <input
              type="text"
              placeholder="YYYY / MM / DD"
              [ngModel]="formattedDate"
              (ngModelChange)="onDateInput($event)"
              name="dueDate"
            />
            <small *ngIf="dateError" style="color: red;">
              {{ dateError }}
            </small>



          </div>

          <!-- Action Buttons -->
          <div style="display: flex; gap: 10px; margin-top: 10px;">
            <button
              type="submit"
              style="
                flex: 1;
                padding: 12px;
                background: #7e57c2;
                color: white;
                border: none;
                border-radius: 6px;
                cursor: pointer;
                font-weight: 600;
                font-size: 15px;
              "
            >
              Save
            </button>
            <button
              type="button"
              (click)="closeModal()"
              style="
                flex: 1;
                padding: 12px;
                background: #95a5a6;
                color: white;
                border: none;
                border-radius: 6px;
                cursor: pointer;
                font-weight: 600;
                font-size: 15px;
              "
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  `
})
export class TaskFormComponent {
  @Input() task: Task | null = null;
  @Input() isVisible: boolean = false;
  @Output() save = new EventEmitter<Task>();
  @Output() close = new EventEmitter<void>();

  form: Task = this.empty();
  formattedDate = '';
  dateError = '';


  ngOnChanges() {
    this.form = this.task ? { ...this.task } : this.empty();
  }

  empty(): Task {
    return {
      id: Date.now(),
      title: '',
      description: '',
      category: 'Work',
      priority: 'Medium',
      dueDate: '',
      completed: false
    };
  }

  
  isValidDate(date: string): boolean {
  if (!date) return true; // optional date
  const parsed = new Date(date);
  return !isNaN(parsed.getTime());
}
submit() {
  if (!this.form.title.trim()) return;
  if (this.dateError) return;

  this.save.emit(this.form);
  this.form = this.empty();
  this.formattedDate = '';
}




  closeModal() {
    this.close.emit();
    this.form = this.empty();
  }
  onDateInput(value: string) {
  const numbers = value.replace(/\D/g, '').slice(0, 8);

  if (numbers.length >= 5) {
    this.formattedDate =
      numbers.slice(0, 4) + ' / ' +
      numbers.slice(4, 6) + ' / ' +
      numbers.slice(6);
  } else if (numbers.length >= 3) {
    this.formattedDate =
      numbers.slice(0, 4) + ' / ' +
      numbers.slice(4);
  } else {
    this.formattedDate = numbers;
  }

  if (numbers.length === 8) {
    const iso = `${numbers.slice(0,4)}-${numbers.slice(4,6)}-${numbers.slice(6,8)}`;
    const parsed = new Date(iso);
    const today = new Date();
    today.setHours(0,0,0,0);

    if (isNaN(parsed.getTime())) {
      this.dateError = 'Invalid date';
      return;
    }

    if (parsed < today) {
      this.dateError = 'Date cannot be in the past';
      return;
    }

    this.dateError = '';
    this.form.dueDate = iso;
  } else {
    this.dateError = '';
    this.form.dueDate = '';
  }
}


  handleDateNavigation(event: KeyboardEvent) {
    const input = event.target as HTMLInputElement;
    const value = input.value;
    const key = event.key;

    // Allow navigation with arrow keys or slash
    if (key === 'ArrowRight' || key === '/') {
      const cursorPos = input.selectionStart || 0;
      
      // Move from day to month (position around first dash)
      if (cursorPos <= 2) {
        setTimeout(() => input.setSelectionRange(5, 7), 0);
        event.preventDefault();
      }
      // Move from month to year (position around second dash)
      else if (cursorPos <= 5) {
        setTimeout(() => input.setSelectionRange(8, 10), 0);
        event.preventDefault();
      }
    }
    
    if (key === 'ArrowLeft') {
      const cursorPos = input.selectionStart || 0;
      
      // Move from year to month
      if (cursorPos >= 8) {
        setTimeout(() => input.setSelectionRange(5, 7), 0);
        event.preventDefault();
      }
      // Move from month to day
      else if (cursorPos >= 5) {
        setTimeout(() => input.setSelectionRange(0, 2), 0);
        event.preventDefault();
      }
    }
  }
}

