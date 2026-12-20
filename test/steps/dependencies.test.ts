import assert from 'node:assert/strict';
import { promises as fs } from 'node:fs';
import { describe, it } from 'node:test';

import { buildContext } from '../../cli/project.js';
import { dependenciesStep } from '../../cli/steps/dependencies.js';
import { buildCtx } from '../helpers/project.js';

const WANT = '4.0.0';

const ctxWith = (dependencies: Record<string, string>) =>
  buildCtx('/unused', {
    pkg: { name: 'fixture', dependencies },
    requiredZodVersion: WANT,
  });

describe('dependencies step', () => {
  it('passes when zod matches the peer version exactly', async () => {
    const result = await dependenciesStep.check(
      ctxWith({ 'docker-react': '1.1.0', zod: WANT }),
    );
    assert.equal(result.ok, true);
  });

  it('fails with the pin command when zod differs', async () => {
    const result = await dependenciesStep.check(
      ctxWith({ 'docker-react': '1.1.0', zod: '3.0.0' }),
    );
    assert.equal(result.ok, false);
    assert.match(result.detail!, /zod@4\.0\.0/);
  });

  it('fails when zod is missing', async () => {
    const result = await dependenciesStep.check(
      ctxWith({ 'docker-react': '1.1.0' }),
    );
    assert.equal(result.ok, false);
    assert.match(result.message, /zod@4\.0\.0/);
  });
});

// `npm install zod@x` silently drops the duplicate peerDependencies entry, which
// would leave init/check with no version to require.
describe('zod version pin', () => {
  it('is exact and consistent across package.json, the CLI and the README', async () => {
    const pkg = JSON.parse(await fs.readFile('package.json', 'utf8'));
    const version = pkg.dependencies.zod;

    assert.match(version, /^\d+\.\d+\.\d+$/);
    assert.equal(pkg.peerDependencies?.zod, version);
    assert.equal((await buildContext({})).requiredZodVersion, version);
    const readme = await fs.readFile('README.md', 'utf8');
    assert.ok(readme.includes(`npm i -S docker-react zod@${version}`));
  });
});
