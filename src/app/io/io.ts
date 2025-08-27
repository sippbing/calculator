import { Component, HostListener, NgModule } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-io',
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './io.html',
  styleUrl: './io.css',
})
export class IO {
  ioVal = new FormControl('');
  l1: number | null = null;
  l2: number | null = null;
  lastChar = '';
  operator: string | null = null;

  // Global keydown listener for Enter, =, and operators
  @HostListener('window:keydown', ['$event'])
  handleGlobalKeydown(event: KeyboardEvent): void {
    const operators = ['+', '-', '*', '/', '%'];
    const validInputs = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '.', ...operators, 'Enter', '=', 'Backspace', 'Delete', 's', 'm']

    // Only handle specific keys to avoid capturing unerelated shortcuts
    if (validInputs.includes(event.key)) {
      event.preventDefault();
      event.stopPropagation(); // Stop propagation to prevent other listeners

      if (event.key === 'Enter' || event.key === '=') {
        this.lastChar = '';
        this.processInput();
      } else if (event.key === 'Backspace') {
        const currentValue = this.ioVal.value || '';
        if (currentValue.length > 0) {
          this.lastChar = currentValue[currentValue.length - 1] || ''; // Set lastChar to last character
          const newValue = currentValue.slice(0, -1); // Remove last character
          this.ioVal.setValue(newValue);
          this.restrictInput({
            target: { value: newValue, selectionStart: newValue.length },
          } as unknown as Event);
        }
      } else if (event.key === 'Delete') {
        this.lastChar = '';
        this.ioVal.setValue('');
      } else if (event.key === 's' || event.key === 'm') {
        this.toggleSign();
      } else if (operators.includes(event.key)) {
        event.preventDefault();
        this.handleSpecial({
          key: event.key,
          target: { value: this.ioVal.value || '' },
          selectionStart: this.ioVal.value?.length || 0,
          preventDefault: () => {},
        } as unknown as KeyboardEvent);
      } else if (/[0-9.]/.test(event.key)) {
        event.preventDefault();
        const currentValue = this.ioVal.value || '';
        const newValue = currentValue + event.key;
        this.ioVal.setValue(newValue);
        this.restrictInput({
          target: { value: newValue, selectionStart: newValue.length },
        } as unknown as Event);
      }
    }
  }

  // Handle button input from InteractablesComponent
  handleButtonInput(value: string): void {
    const operators = ['+', '-', 'x', '/', '%'];
    if (value === 'clearline') {
      this.ioVal.setValue('');
    }
    else if (value === 'clear') {
      this.reset();
    } else if (value === '=') {
      this.lastChar = '';
      this.processInput();
    } else if (value === 'sign') {
      this.toggleSign();
    } else if (operators.includes(value)) {
      // Simulate operator keypress
      this.handleSpecial({
        key: value === 'x' ? '*' : value,
        target: { value: this.ioVal.value || '' },
        selectionStart: this.ioVal.value?.length || 0,
        preventDefault: () => {},
      } as unknown as KeyboardEvent);
    } else if (value === '=') {
      this.processInput();
    } else {
      // Simulate input event for digits and decimal
      const currentValue = this.ioVal.value || '';
      const newValue = currentValue + value;
      this.ioVal.setValue(newValue);
      const inputEvent = new InputEvent('input', { data: value, inputType: 'insertText' });
      this.restrictInput({
        target: { value: newValue, selectionStart: newValue.length },
      } as unknown as Event);
    }
  }

  restrictInput(e: Event): void {
    const input = e.target as HTMLInputElement;
    const cursorPos = input.selectionStart ?? 0;
    let value = input.value;
    let newValue = '';
    let newCursorPosition = cursorPos;
    let inputLastChar = this.lastChar;

    // Only use lastChar for backspace or valid cursor context
    if (inputLastChar && (value.length === 0 || cursorPos === 0)) {
      inputLastChar = '';
    }

    // Track if we have a decimal point or a minus sign
    let hasDecimal = false;
    let hasMinus = false;

    // Process each character to build the new value
    for (let i = 0; i < value.length; i++) {
      const char = value[i];

      if (i === 0 && char === '-' && !hasMinus) {
        hasMinus = true;
        newValue += char;
      } else if (char === '.' && !hasDecimal) {
        // Allow one decimal point
        hasDecimal = true;
        newValue += char;
      } else if (char === '.' && hasDecimal) {
        // Skip additional decimal points
        if (cursorPos > i) newCursorPosition--;
        continue;
      } else if (/[0-9]/.test(char)) {
        // Allow digits
        newValue += char;
      } else {
        // Skip any other characters
        if (cursorPos > i) newCursorPosition--;
        continue;
      }
    }

    // Update input value and restore cursor position
    if (value !== newValue) {
      this.ioVal.setValue(newValue);
      input.value = newValue;
      newCursorPosition = Math.max(0, newCursorPosition);
      input.setSelectionRange(newCursorPosition, newCursorPosition);
    }

    // Log the state: (wholeString) (lastChar) (cursorPos)
    console.log(`(${newValue}) (${inputLastChar}) (${newCursorPosition})`);

    // Reset lastChar after logging, unless it was set by backspace
    if (e instanceof InputEvent && !e.inputType.includes('delete')) {
      this.lastChar = '';
    }
  }

  handleSpecial(e: KeyboardEvent): void {
    const input = e.target as HTMLInputElement;
    const cursorPos = input.selectionStart ?? 0;
    const wholeString = input.value;
    const operators = ['+', '-', '*', '/', '%'];

    if (e.key === 'Enter' || e.key === '=') {
      e.preventDefault();
      this.lastChar = '';
      this.processInput();
    } else if (e.key === 'Backspace' && cursorPos > 0) {
      this.lastChar = wholeString[cursorPos - 1] || '';
    } else if (e.key === 'Delete') {
      this.lastChar = '';
      this.ioVal.setValue('');
    } else if (e.key === 's' || e.key === 'm') {
      e.preventDefault();
      this.toggleSign();
    } else if (operators.includes(e.key)) {
      e.preventDefault();
      const op = e.key === '*' ? 'x' : e.key;

      if (wholeString !== '') {
        const numVal = parseFloat(wholeString);
        if (!isNaN(numVal)) {
          if (this.l1 === null) {
            this.l1 = numVal;
            this.ioVal.setValue('');
          }
          // Register l1 will skip to this
          else if (this.l2 === null) {
            this.l2 = numVal; // Case 1: l2 not reg'd -> reg it and calc
            this.performCalculation();
          }
        }
      }
      this.setOperator(op); // Case 2: no input, l1 reg'd -> change operator
      this.lastChar = '';
    }
  }

  toggleSign(): void {
    const currentValue = this.ioVal.value || '';
    let newValue: string;
    if (currentValue.startsWith('-')) {
      newValue = currentValue.slice(1); // Remove minus sign
    } else {
      newValue = '-' + currentValue; // Add minus sign
    }
    this.ioVal.setValue(newValue);
    this.lastChar = '';
    this.restrictInput({
      target: {
        value: newValue,
        selectionStart: newValue.length
      },
    } as unknown as Event);
    console.log('Toggled sign, ioVal:', newValue);
  }

  processInput(): void {
    const val = this.ioVal.value;

    // Handle nulls
    if (val === null || val === '') {
      console.log('Null value, no input registered');
      return;
    }
    const numVal = parseFloat(val);

    // Register input
    if (this.l1 === null) {
      this.l1 = numVal;
    } else if (this.operator !== null) {
      this.l2 = numVal;
      this.performCalculation();
    } else this.l1 = numVal;
    this.ioVal.setValue(''); // Clear input
    console.log('L1: ', this.l1, '\nL2: ', this.l2, '\nioVal:', this.ioVal.value);
  }

  // Set the operator
  setOperator(op: string): void {
    if (this.l1 !== null) {
      this.operator = op;
      console.log(`Operator set: ${op}`);
    }
  }

  // Perform calculation and update state
  performCalculation(): void {
    if (this.l1 === null || this.l2 === null || this.operator === null) {
      return;
    }

    let result: number | string;
    switch (this.operator) {
      case '+':
        result = this.l1 + this.l2;
        break;
      case '-':
        result = this.l1 - this.l2;
        break;
      case 'x':
        result = this.l1 * this.l2;
        break;
      case '/':
        result = this.l2 !== 0 ? this.l1 / this.l2 : 'undefined';
        break;
      case '%':
        result = this.l2 !== 0 ? this.l1 % this.l2 : 'undefined';
        break;
      default:
        return;
    }

    // Set result to input and l1, clear l2 and operator
    if (result === 'undefined') {
      this.ioVal.setValue('undefined');
      this.l1 = null;
    } else {
      this.ioVal.setValue('');
      this.l1 = result as number
    }
    this.l2 = null;
    this.operator = null;

    console.log(`Result: ${result}`);
  }

  reset(): void {
    this.l1 = null;
    this.l2 = null;
    this.operator = null;
    this.ioVal.setValue('');
    console.log('Reset activated');
  }
}
