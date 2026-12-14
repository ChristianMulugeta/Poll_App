import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';
import { createDemoData } from './polls/demo-polls';
import { PollStore } from './polls/poll-store';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter(routes),
        {
          provide: PollStore,
          useValue: { data: signal(createDemoData(Date.now())), loadError: signal(undefined) },
        },
      ],
    }).compileComponents();
  });

  it('zeigt die Startseite unter der Wurzelroute an', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    expect(await TestBed.inject(Router).navigateByUrl('/')).toBe(true);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('main h1 img')?.getAttribute('alt')).toBe(
      'Collect Feedback, Unlock Ideas',
    );
  });

  it('merkt sich den Kategoriefilter getrennt für laufende und abgeschlossene Umfragen', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await TestBed.inject(Router).navigateByUrl('/');
    await fixture.whenStable();

    const root = fixture.nativeElement as HTMLElement;
    const active = root.querySelector<HTMLButtonElement>('.survey-tabs button:first-child')!;
    const past = root.querySelector<HTMLButtonElement>('.survey-tabs button:last-child')!;
    const category = root.querySelector<HTMLSelectElement>('select')!;
    const titles = () =>
      Array.from(root.querySelectorAll('article h3'), (title) => title.textContent);
    const selectCategory = (value: string) => {
      category.value = value;
      category.dispatchEvent(new Event('change'));
      fixture.detectChanges();
    };

    expect(titles()).toEqual([
      'Let’s Plan the Next Team Event Together',
      'Fit & wellness survey!',
      'Gaming habits and favorite games!',
      'What helps you recharge during a break?',
    ]);
    expect(root.querySelector('.survey-card:last-child .deadline')?.textContent).toBe(
      'No deadline',
    );

    selectCategory('gaming');
    expect(titles()).toEqual(['Gaming habits and favorite games!']);

    past.click();
    fixture.detectChanges();
    expect(category.value).toBe('');
    expect(titles()).toEqual([
      'Which wellness session would you join?',
      'Where should we go for team lunch?',
    ]);
    selectCategory('gaming');
    expect(titles()).toEqual([]);
    expect(root.querySelector('.survey-message')?.textContent).toBe(
      'No surveys match this filter.',
    );
    selectCategory('team-activities');
    expect(titles()).toEqual(['Where should we go for team lunch?']);

    active.click();
    fixture.detectChanges();
    expect(category.value).toBe('gaming');
    selectCategory('');
    expect(titles()).toHaveLength(4);

    past.click();
    fixture.detectChanges();
    expect(category.value).toBe('team-activities');
    selectCategory('');
    expect(titles()).toHaveLength(2);
  });
});
