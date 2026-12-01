import { TestBed } from '@angular/core/testing';
import { HomeComponent } from './home';
import { TranslateModule } from '@ngx-translate/core';
import { provideRouter } from '@angular/router';

vi.mock('canvas-confetti', () => ({
  default: vi.fn()
}));

describe('HomeComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomeComponent, TranslateModule.forRoot()],
      providers: [provideRouter([])]
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(HomeComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should have the expected sections', () => {
    const fixture = TestBed.createComponent(HomeComponent);
    const component = fixture.componentInstance;
    expect(component.sections.length).toBe(4);
    expect(component.sections.map(s => s.id)).toContain('sports');
    expect(component.sections.map(s => s.id)).toContain('architecture');
  });

  it('should enable only the challenges section', () => {
    const fixture = TestBed.createComponent(HomeComponent);
    const enabled = fixture.componentInstance.sections.filter(s => s.enabled).map(s => s.id);
    expect(enabled).toEqual(['challenges']);
  });

  it('should render a link only for the enabled section', () => {
    const fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();
    const els = fixture.nativeElement.querySelectorAll('[data-qa^="home-section-"]') as NodeListOf<HTMLElement>;
    expect(els.length).toBe(4);
    els.forEach(el => {
      if (el.getAttribute('data-qa') === 'home-section-challenges') {
        expect(el.tagName).toBe('A');
        expect(el.getAttribute('href')).toBe('/challenges');
      } else {
        expect(el.hasAttribute('href')).toBe(false);
      }
    });
  });

  it('should mark disabled sections as aria-disabled', () => {
    const fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();
    const els = fixture.nativeElement.querySelectorAll('[data-qa^="home-section-"]') as NodeListOf<HTMLElement>;
    let disabled = 0;
    els.forEach(el => {
      if (el.getAttribute('data-qa') === 'home-section-challenges') {
        expect(el.getAttribute('aria-disabled')).not.toBe('true');
      } else {
        disabled++;
        expect(el.getAttribute('aria-disabled')).toBe('true');
        expect(el.getAttribute('role')).toBe('group');
        expect([null, '-1']).toContain(el.getAttribute('tabindex'));
      }
    });
    expect(disabled).toBe(3);
  });
});
