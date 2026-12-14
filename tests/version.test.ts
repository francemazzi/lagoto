import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { APP_VERSION } from '../runtime/version.js';

// A release carries one version. Every place that states it must agree with package.json,
// so a bump that forgets the app bundle, a handshake or the changelog fails here instead of in a shipped DMG.
const read = (path: string) => readFileSync(path, 'utf8');
const version = (JSON.parse(read('package.json')) as { version: string }).version;

describe('release version', () => {
  it('package.json, the runtime constant and the app bundle declare the same version', () => {
    expect(APP_VERSION).toBe(version);
    expect([...read('macos/project.yml').matchAll(/MARKETING_VERSION:\s*'([^']+)'/g)].map(m => m[1])).toEqual([version]);
    const pbx = [...read('macos/Lagoto.xcodeproj/project.pbxproj').matchAll(/MARKETING_VERSION = ([^;]+);/g)].map(m => m[1]);
    expect(pbx.length).toBeGreaterThan(0);
    expect(new Set(pbx)).toEqual(new Set([version]));
  });

  it('handshakes that still spell the version literally use the same version', () => {
    for (const file of ['runtime/adapters.ts', 'runtime/service.ts', 'scripts/probe.ts']) {
      const literals = [...read(file).matchAll(/\bversion: '(\d+\.\d+\.\d+[^']*)'/g)].map(m => m[1]);
      expect(literals.length, file).toBeGreaterThan(0);
      expect(new Set(literals), file).toEqual(new Set([version]));
    }
  });

  it('the changelog has a section for the current version', () => {
    expect(read('CHANGELOG.md')).toMatch(new RegExp(`^## \\[${version.replaceAll('.', '\\.')}\\]`, 'm'));
  });
});
