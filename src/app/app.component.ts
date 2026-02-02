import { Component } from '@angular/core';
import { TaskListComponent } from './task-list.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [TaskListComponent],
  styles: [`
    :host {
      display: block;
      margin: 0;
      padding: 0;
    }
  `],
  template: `
    <div style="
      background-color: #7e57c2;
      padding: 30px 20px;
      margin: 0;
    ">
      <h1 style="
        text-align: center;
        margin: 0 0 10px 0;
        color: white;
        font-size: 36px;
      ">
         TODO APP
      </h1>
      <h2 style="
        text-align: center;
        margin: 0;
        color: white;
        font-weight: 400;
        font-size: 18px;
      ">
        Add / Edit and Manage Tasks
      </h2>
    </div>
    <div style="
      background-color: #b792e0;
      min-height: calc(100vh - 146px);
      padding: 30px 20px;
      margin: 0;
    ">
      <app-task-list></app-task-list>
    </div>
  `,
})
export class App {}
