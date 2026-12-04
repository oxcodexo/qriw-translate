import { zip } from 'wxt';

const artifacts = await zip({
  browser: 'firefox',
  manifestVersion: 2,
  mode: 'production',
  zip: {
    artifactTemplate: 'qriw-firefox.xpi',
    zipSources: false,
  },
});

const artifact = artifacts[0];
if (!artifact) {
  throw new Error('WXT did not produce a Firefox artifact.');
}

console.log(`Firefox XPI: ${artifact}`);
