import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-home-intro',
  templateUrl: './home-intro.html',
  styleUrl: './home-intro.css',
})
export class HomeIntro {
  readonly disabled = input.required<boolean>();
  readonly newSurvey = output<void>();
}
