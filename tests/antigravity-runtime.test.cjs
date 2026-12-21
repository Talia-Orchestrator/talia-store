const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const dir = __dirname + '/../runtimes/antigravity';
const files = fs.readdirSync(dir);
assert.ok(files.includes('1.5.32.json'));
for (const file of files) test('Manifesto ACP ' + file, () => {
  const agent = JSON.parse(fs.readFileSync(dir + '/' + file, 'utf8'));
  assert.equal(agent.id, 'antigravity-acp');
  assert.equal(agent.license, 'proprietary');
  assert.equal(agent.license_url, 'https://antigravity.google/terms');
  assert.match(agent.version, /^\d+\.\d+\.\d+$/);
  assert.equal(file, agent.version + '.json');
  const releases = agent.distribution.binary;
  const targets = ['darwin', 'linux', 'windows'].flatMap(os => ['aarch64', 'x86_64'].map(cpu => os + '-' + cpu));
  assert.deepEqual(Object.keys(releases).sort(), targets);
  for (const {archive, sha256} of Object.values(releases)) {
    assert.ok(archive.startsWith('https://storage.googleapis.com/antigravity-public/antigravity-cli/' + agent.version + '-'));
    assert.equal(new URL(archive).href, archive);
    assert.match(sha256, /^[a-f0-9]{64}$/);
  }
});
