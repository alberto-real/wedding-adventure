import { TestBed } from '@angular/core/testing';
import { AdminComponent } from './admin';

const LOGIN_LINK = 'a[href="/oauth2/start?rd=/admin"]';

describe('AdminComponent', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    fetchMock.mockReset();
    vi.unstubAllGlobals();
  });

  async function setup() {
    const fixture = TestBed.createComponent(AdminComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture;
  }

  const rooms = {
    rooms: [
      { id: 'ABCD', gameType: 'quiz', players: ['A'], playerCount: 1, createdAt: 1, age: 5 },
    ],
    total: 1,
    waitingCount: 1,
  };

  it('shows a login link when the rooms request returns 401', async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 401 });
    const fixture = await setup();
    expect(fixture.componentInstance.error()).toBe('UNAUTHORIZED');
    expect(fixture.nativeElement.querySelector(LOGIN_LINK)).not.toBeNull();
  });

  it('treats 403 as unauthorized', async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 403 });
    const fixture = await setup();
    expect(fixture.componentInstance.error()).toBe('UNAUTHORIZED');
  });

  it('keeps a generic error without login link for other failures', async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 500 });
    const fixture = await setup();
    expect(fixture.componentInstance.error()).toBe('HTTP 500');
    expect(fixture.nativeElement.querySelector(LOGIN_LINK)).toBeNull();
  });

  it('populates rooms and shows no login link on 200', async () => {
    fetchMock.mockResolvedValue({ ok: true, status: 200, json: async () => rooms });
    const fixture = await setup();
    expect(fixture.componentInstance.rooms()).toEqual(rooms.rooms);
    expect(fixture.nativeElement.querySelector(LOGIN_LINK)).toBeNull();
  });

  it('flags UNAUTHORIZED when closing a room returns 401', async () => {
    fetchMock.mockResolvedValueOnce({ ok: true, status: 200, json: async () => rooms });
    const fixture = await setup();
    fetchMock.mockResolvedValueOnce({ ok: false, status: 401 });
    await fixture.componentInstance.closeRoom('ABCD');
    fixture.detectChanges();
    expect(fixture.componentInstance.error()).toBe('UNAUTHORIZED');
    expect(fixture.nativeElement.querySelector(LOGIN_LINK)).not.toBeNull();
  });
});
