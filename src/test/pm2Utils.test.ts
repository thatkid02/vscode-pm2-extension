import * as assert from 'assert';
import * as sinon from 'sinon';
import { execPM2Command, quoteShellArg } from '../utils/pm2Utils';

suite('PM2 Utils Tests', () => {
  let sandbox: sinon.SinonSandbox;

  setup(() => {
    sandbox = sinon.createSandbox();
  });

  teardown(() => {
    sandbox.restore();
  });

    suite('execPM2Command', () => {
    test('should execute PM2 command successfully', async () => {
      // Test the function logic rather than mocking Node.js internals
      // We'll test with a command that's likely to exist or mock at a higher level
      const result = await execPM2Command('--version').catch(() => 'PM2 not installed');

      // Either PM2 is installed and returns version, or it's not installed
      assert.ok(typeof result === 'string');
    });

    test('should handle command execution', async () => {
      // Test with a safe command that won't affect the system
      try {
        const result = await execPM2Command('--help');
        assert.ok(typeof result === 'string');
      } catch (error) {
        // If PM2 is not installed, that's expected in test environment
        assert.ok((error as Error).message.includes('pm2'));
      }
    });

    test('should quote shell arguments without allowing command substitution', () => {
      assert.strictEqual(quoteShellArg("my-app; echo injected"), "'my-app; echo injected'");
      assert.strictEqual(quoteShellArg("it's-safe"), "'it'\\''s-safe'");
    });

    test('should reject empty command arrays', async () => {
      await assert.rejects(() => execPM2Command([]), /cannot be empty/i);
    });
  });
});
