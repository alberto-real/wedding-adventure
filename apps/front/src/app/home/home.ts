import { Component, ChangeDetectionStrategy } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterModule } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { CelebrationComponent } from '../shared/ui/celebration/celebration';
import type { HomeSection } from './home.types';

@Component({
  selector: 'app-home',
  imports: [NgTemplateOutlet, RouterModule, TranslateModule, CelebrationComponent],
  templateUrl: './home.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent {
  sections: HomeSection[] = [
    {
      id: 'sports',
      icon: '🏆', // Representing Olympic rings/sports
      title: 'HOME.SECTIONS.SPORTS',
      description: 'HOME.SECTIONS.SPORTS_DESC',
      route: '/sports',
      enabled: false
    },
    {
      id: 'architecture',
      icon: '🏛️',
      title: 'HOME.SECTIONS.ARCHITECTURE',
      description: 'HOME.SECTIONS.ARCHITECTURE_DESC',
      route: '/architecture',
      enabled: false
    },
    {
      id: 'geocaching',
      icon: '📍',
      title: 'HOME.SECTIONS.GEOCACHING',
      description: 'HOME.SECTIONS.GEOCACHING_DESC',
      route: '/geocaching',
      enabled: false
    },
    {
      id: 'challenges',
      icon: '🤝',
      title: 'HOME.SECTIONS.CHALLENGES',
      description: 'HOME.SECTIONS.CHALLENGES_DESC',
      route: '/challenges',
      enabled: true
    }
  ];
}
