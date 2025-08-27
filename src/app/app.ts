import { Component, signal } from '@angular/core';
import { IO } from './io/io';
import { Interactables } from './interactables/interactables';

@Component({
  selector: 'app-root',
  imports: [IO, Interactables],
  template:`
    <h1>(the) Calculator</h1>
    <app-io #io></app-io>
    <app-interactables (inputEvent)="io.handleButtonInput($event)"></app-interactables>`,
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('calculator');
}
