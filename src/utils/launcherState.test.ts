import test from 'node:test';
import assert from 'node:assert/strict';
import { INSTALLED_APPS } from '../data/apps';
import { CURATED_QUOTES } from '../data/quotes';
import { formatClockParts, mapWmoCodeToWeather } from './weather';
import {
  cycleQuoteState,
  filterInstalledApps,
  INITIAL_SUITE_STATE,
  remapSlot,
  resetSlotMappings,
  toggleDndSafe,
  toggleFullBentoMode,
} from './launcherState';
import { buildZipArchive, crc32 } from './zipBuilder';

test('toggling full bento mode updates launcher and default home state', () => {
  const off = toggleFullBentoMode(INITIAL_SUITE_STATE, false);
  assert.equal(off.fullBentoModeEnabled, false);
  assert.equal(off.isDefaultHomeGranted, false);

  const on = toggleFullBentoMode(off, true);
  assert.equal(on.fullBentoModeEnabled, true);
});

test('remapping and resetting app slots validates installed apps', () => {
  const updated = remapSlot(INITIAL_SUITE_STATE, 'dock_3', 'terminal');
  assert.equal(updated.slotMappings.dock_3, 'terminal');

  const invalid = remapSlot(updated, 'dock_3', 'nonexistent_app');
  assert.equal(invalid.slotMappings.dock_3, 'terminal');

  const reset = resetSlotMappings(updated);
  assert.equal(reset.slotMappings.dock_3, INITIAL_SUITE_STATE.slotMappings.dock_3);
});

test('app drawer filtering matches name, category, and package name', () => {
  const byName = filterInstalledApps(INSTALLED_APPS, 'spotify');
  assert.equal(byName.length, 1);
  assert.equal(byName[0].id, 'spotify');

  const byCategory = filterInstalledApps(INSTALLED_APPS, 'AI & Notes');
  assert.equal(byCategory.length, 4);

  const empty = filterInstalledApps(INSTALLED_APPS, '   ');
  assert.equal(empty.length, INSTALLED_APPS.length);
});

test('quote cycling wraps around curated list starting with binary quote', () => {
  assert.match(CURATED_QUOTES[0].text, /10 kinds of people/);
  let s = INITIAL_SUITE_STATE;
  for (let i = 0; i < CURATED_QUOTES.length; i++) {
    s = cycleQuoteState(s);
  }
  assert.equal(s.quoteIndex, 0);
});

test('DND toggle blocks when notification policy permission is missing', () => {
  const blocked = toggleDndSafe(INITIAL_SUITE_STATE);
  assert.equal(blocked.requiresPermissionPrompt, true);
  assert.equal(blocked.nextState.dndEnabled, false);

  const granted = { ...INITIAL_SUITE_STATE, dndPermissionGranted: true };
  const toggled = toggleDndSafe(granted);
  assert.equal(toggled.requiresPermissionPrompt, false);
  assert.equal(toggled.nextState.dndEnabled, true);
});

test('WMO weather mapper and clock formatter produce valid outputs', () => {
  assert.equal(mapWmoCodeToWeather(0).label, 'Clear Sky');
  assert.equal(mapWmoCodeToWeather(61).key, 'rain');
  assert.equal(mapWmoCodeToWeather(95).key, 'storm');

  const parts = formatClockParts(new Date('2026-12-07T09:49:00.000Z'), 'UTC');
  assert.equal(parts.hhmm, '09:49');
  assert.equal(parts.ampm, 'AM');
});

test('ZIP archive builder generates valid PKZIP headers and CRC32', () => {
  const crc = crc32(new TextEncoder().encode('123456789'));
  assert.equal(crc, 0xcbf43926);

  const zip = buildZipArchive([
    { path: 'AndroidManifest.xml', content: '<manifest/>' },
    { path: 'src/MainActivity.kt', content: 'class MainActivity {}' },
  ]);
  // Check PK\x03\x04 local header magic
  assert.equal(zip[0], 0x50);
  assert.equal(zip[1], 0x4b);
  assert.equal(zip[2], 0x03);
  assert.equal(zip[3], 0x04);
  // Check PK\x05\x06 EOCD magic at end - 22
  const eocdOffset = zip.length - 22;
  assert.equal(zip[eocdOffset], 0x50);
  assert.equal(zip[eocdOffset + 1], 0x4b);
  assert.equal(zip[eocdOffset + 2], 0x05);
  assert.equal(zip[eocdOffset + 3], 0x06);
});
