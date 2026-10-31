import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CombatirComponent } from './combatir.component';

describe('CombatirComponent', () => {
  let component: CombatirComponent;
  let fixture: ComponentFixture<CombatirComponent>;

  beforeEach(() => {
    fixture = TestBed.createComponent(CombatirComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
