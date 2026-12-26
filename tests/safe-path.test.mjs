import assert from 'node:assert/strict';
import test from 'node:test';
import { safePath } from '../lib/safe-path.mjs';
test('chemins internes acceptés', () => { for (const p of ['/admin', '/espace-membre?x=1', '/academie#cours']) assert.equal(safePath(p), p); });
test('sorties du site refusées', () => { for (const p of ['//evil.com', '/\\evil.com', '/\t/evil.com', '/\n/evil.com', 'https://evil.com', 'javascript:1', '', undefined]) assert.equal(safePath(p), ''); });
