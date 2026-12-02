import {
  MAX_EVENT_NAME_LENGTH,
  MAX_EVENT_PAYLOAD_BYTES,
  MAX_GAME_TYPE_LENGTH,
  MAX_PLAYER_NAME_LENGTH,
  ROOM_ID_ALPHABET,
  ROOM_ID_LENGTH,
} from './game-room.constants';

export function sanitizePlayerName(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const name = value.trim();
  if (name.length < 1 || name.length > MAX_PLAYER_NAME_LENGTH) return null;
  return name;
}

const GAME_TYPE_PATTERN = new RegExp(`^[a-z0-9-]{1,${MAX_GAME_TYPE_LENGTH}}$`, 'i');

export function isValidGameType(value: unknown): value is string {
  return typeof value === 'string' && GAME_TYPE_PATTERN.test(value);
}

const ROOM_ID_PATTERN = new RegExp(`^[${ROOM_ID_ALPHABET}]{${ROOM_ID_LENGTH}}$`);

export function isValidRoomId(value: unknown): value is string {
  return typeof value === 'string' && ROOM_ID_PATTERN.test(value);
}

export function isValidGameEvent(event: unknown, payload: unknown): boolean {
  if (
    typeof event !== 'string' ||
    event.length < 1 ||
    event.length > MAX_EVENT_NAME_LENGTH
  ) {
    return false;
  }
  try {
    const json = JSON.stringify(payload ?? null);
    return (
      json !== undefined &&
      Buffer.byteLength(json, 'utf8') <= MAX_EVENT_PAYLOAD_BYTES
    );
  } catch {
    return false;
  }
}
