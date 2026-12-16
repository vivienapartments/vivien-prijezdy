import { describe, expect, it } from 'vitest';
import { HOUSE_GOOGLE_URL, PARKING_DRIVE_GOOGLE_URL, WALK_BACK_GOOGLE_URL } from './constants';
import { V6_NAV_AUTEM, V6_NAV_PESKY, V6_NAV_ZASTAVKA } from './lokalita';
import { appleProDruh, googleProDruh, hlavniNav, jeIosKlient } from './mapy-odkaz';

describe('výběr map podle zařízení', () => {
  it('na iPhonu bere Apple, na Androidu Google i s průjezdním bodem', () => {
    expect(jeIosKlient('Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X)', 5)).toBe(true);
    expect(jeIosKlient('Mozilla/5.0 (iPad; CPU OS 17_5 like Mac OS X)', 5)).toBe(true);
    expect(jeIosKlient('Mozilla/5.0 (iPod touch; CPU iPhone OS 15_0 like Mac OS X)', 5)).toBe(true);
    expect(jeIosKlient('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 5)).toBe(true);
    expect(jeIosKlient('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 0)).toBe(false);
    expect(jeIosKlient('Mozilla/5.0 (Linux; Android 14; Pixel 7)', 5)).toBe(false);

    expect(appleProDruh('v6-auto')).toBe('https://maps.apple.com/?daddr=48.969213,14.467438&dirflg=d');
    expect(appleProDruh('v6-pesky')).toBe('https://maps.apple.com/?daddr=48.969502,14.467549&dirflg=w');
    expect(appleProDruh('v6-mhd')).toBe('https://maps.apple.com/?daddr=48.969502,14.467549&dirflg=r');
    expect(googleProDruh('v6-auto')).toBe(V6_NAV_AUTEM);
    expect(googleProDruh('v6-auto')).toContain('waypoints=48.972002,14.465709');
    expect(googleProDruh('v6-pesky')).toBe(V6_NAV_PESKY);
    expect(googleProDruh('v6-mhd')).toBe(V6_NAV_ZASTAVKA);

    expect(hlavniNav('v6-auto', true)).toBe(appleProDruh('v6-auto'));
    expect(hlavniNav('v6-auto', false)).toBe(V6_NAV_AUTEM);
    expect(hlavniNav('v6-mhd', false)).toContain('travelmode=transit');
  });

  it('V1 až V5 bere souřadnice z dnešních Google odkazů', () => {
    expect(googleProDruh('park-auto')).toBe(PARKING_DRIVE_GOOGLE_URL);
    expect(googleProDruh('z-parkoviste')).toBe(WALK_BACK_GOOGLE_URL);
    expect(googleProDruh('k-domu')).toBe(HOUSE_GOOGLE_URL);
    expect(appleProDruh('park-auto')).toBe(
      'https://maps.apple.com/?daddr=48.9754181,14.4862944&dirflg=d',
    );
    expect(appleProDruh('z-parkoviste')).toBe(
      'https://maps.apple.com/?saddr=48.9754181,14.4862944&daddr=48.976077,14.486864&dirflg=w',
    );
    expect(appleProDruh('k-domu')).toBe('https://maps.apple.com/?daddr=48.976077,14.486864&dirflg=w');
    expect(hlavniNav('park-auto', false)).toContain('travelmode=driving');
    expect(hlavniNav('park-auto', true)).toContain('maps.apple.com');
  });
});
