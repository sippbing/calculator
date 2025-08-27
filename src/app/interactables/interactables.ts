import { Component, output } from '@angular/core';

@Component({
  selector: 'app-interactables',
  imports: [],
  templateUrl: './interactables.html',
  styleUrl: './interactables.css'
})
export class Interactables {
  symbols = ['7', '8', '9', 'x', '4', '5', '6', '-', '1', '2', '3', '+', '.', '0'];
  numbers = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
  inputEvent = output<string>();

  emitValue(value: string) {
    this.inputEvent.emit(value);
  }
}
