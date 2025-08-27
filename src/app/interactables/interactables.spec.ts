import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Interactables } from './interactables';

describe('Interactables', () => {
  let component: Interactables;
  let fixture: ComponentFixture<Interactables>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Interactables]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Interactables);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
