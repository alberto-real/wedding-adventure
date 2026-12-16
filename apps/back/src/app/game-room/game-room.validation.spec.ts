import {
  isValidGameEvent,
  isValidGameType,
  isValidRoomId,
  sanitizePlayerName,
} from './game-room.validation';

describe('game-room validation', () => {
  describe('sanitizePlayerName', () => {
    it('trims valid names', () => {
      expect(sanitizePlayerName('  Ana  ')).toBe('Ana');
    });

    it.each(['', '   ', 42, undefined, 'a'.repeat(25)])(
      'rejects %p',
      (value) => {
        expect(sanitizePlayerName(value)).toBeNull();
      },
    );

    it('accepts 24 characters', () => {
      expect(sanitizePlayerName('a'.repeat(24))).toBe('a'.repeat(24));
    });
  });

  describe('isValidGameType', () => {
    it('accepts ski', () => expect(isValidGameType('ski')).toBe(true));
    it.each(['a b', '', undefined])('rejects %p', (value) => {
      expect(isValidGameType(value)).toBe(false);
    });
  });

  describe('isValidRoomId', () => {
    it('accepts ABC234', () => expect(isValidRoomId('ABC234')).toBe(true));
    it.each(['abc234', 'ABC10O', 'ABC23'])('rejects %p', (value) => {
      expect(isValidRoomId(value)).toBe(false);
    });
  });

  describe('isValidGameEvent', () => {
    it('accepts a normal event', () => {
      expect(isValidGameEvent('ski-move', { x: 1 })).toBe(true);
    });
    it('rejects empty and non-string names', () => {
      expect(isValidGameEvent('', {})).toBe(false);
      expect(isValidGameEvent(5, {})).toBe(false);
    });
    it('rejects oversized payloads', () => {
      expect(isValidGameEvent('ski-move', 'x'.repeat(5000))).toBe(false);
    });
  });
});
