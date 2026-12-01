import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { appRoutes } from './app.routes';

@Component({ template: 'stub' })
class StubComponent {}

describe('appRoutes', () => {
  async function setup() {
    const routes = appRoutes.map((route) =>
      route.path === '' || route.path === 'challenges'
        ? { path: route.path, component: StubComponent }
        : route,
    );
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
    const harness = await RouterTestingHarness.create();
    return { harness, router: TestBed.inject(Router) };
  }

  it.each(['/sports', '/architecture', '/geocaching', '/sports/x', '/geocaching?foo=1'])(
    'redirects disabled url %s to home',
    async (url) => {
      const { harness, router } = await setup();
      await harness.navigateByUrl(url);
      // redirectTo preserves query params, so compare the path only
      expect(router.url.split('?')[0]).toBe('/');
    },
  );

  it('keeps the challenges route reachable', async () => {
    const { harness, router } = await setup();
    await harness.navigateByUrl('/challenges?room=ABC123&game=maze');
    expect(router.url).toBe('/challenges?room=ABC123&game=maze');
  });
});
