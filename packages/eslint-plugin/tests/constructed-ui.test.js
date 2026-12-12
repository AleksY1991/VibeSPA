import { describe, it, expect } from 'vitest';
import { ESLint, RuleTester } from 'eslint';
import tseslint from 'typescript-eslint';
import plugin, { constructedUiLockProblems, createArchitectureConfig } from '../src/index.js';

RuleTester.describe = describe;
RuleTester.it = it;
RuleTester.itOnly = it.only;

const tester = new RuleTester({
  languageOptions: { parser: tseslint.parser, ecmaVersion: 'latest', sourceType: 'module', parserOptions: { ecmaFeatures: { jsx: true } } },
});
const filename = '/repo/src/ui/view.tsx';
const error = messageId => ({ messageId });

tester.run('constructed-ui', plugin.rules['constructed-ui'], {
  valid: [
    { filename, code: '<Stack gap="s"><Text>Kept</Text></Stack>' },
    { filename, code: '<ui.Stack />' },
    { filename, code: '<Dynamic component={View} />' },
    { filename, code: '/** @jsxImportSource @vibespa/eslint-plugin/jsx */\nconst view = <Stack />;' },
    { filename: '/repo/src/ui/download.ts', code: "document.createElement('a')" },
  ],
  invalid: [
    { filename, code: '<div />', errors: [error('raw')] },
    { filename, code: '<Stack><span>text</span></Stack>', errors: [error('raw')] },
    { filename, code: '<my-widget />', errors: [error('raw')] },
    { filename, code: '<svg:rect />', errors: [error('raw')] },
    { filename, code: '<Dynamic component="div" />', errors: [error('dynamic')] },
    { filename, code: '<Dynamic component={`p`} />', errors: [error('dynamic')] },
    { filename, code: "document.createElement('div')", errors: [error('dom')] },
    { filename, code: "host.insertAdjacentHTML('beforeend', html)", errors: [error('dom')] },
    { filename, code: "element.innerHTML = '<b>x</b>'", errors: [error('dom')] },
    { filename, code: '/** @jsxImportSource @solidjs/web */\nconst view = <Stack />;', errors: [error('source')] },
  ],
});

describe('constructedUiLockProblems', () => {
  const file = 'src/ui/view.tsx';
  const locked = [...createArchitectureConfig({ rootDir: process.cwd() }), { linterOptions: { noInlineConfig: true } }];
  const problems = overrideConfig => constructedUiLockProblems(new ESLint({ overrideConfigFile: true, overrideConfig }), [file]);

  it('accepts the architecture preset with inline config disabled', async () => {
    expect(await problems(locked)).toEqual([]);
  });

  it.each([
    ['switched off', [...locked, { rules: { 'vibespa/constructed-ui': 'off' } }], 'is not an error'],
    ['lowered to a warning', [...locked, { rules: { 'vibespa/constructed-ui': 'warn' } }], 'is not an error'],
    ['ignored', [...locked, { ignores: ['src/ui/**'] }], 'ignored by ESLint'],
    ['open to inline comments', createArchitectureConfig({ rootDir: process.cwd() }), 'inline comments'],
    ['replaced by another rule', [{ files: ['**/*.tsx'], plugins: { vibespa: { rules: { 'constructed-ui': { create: () => ({}) } } } },
      rules: { 'vibespa/constructed-ui': 'error' }, linterOptions: { noInlineConfig: true } }], "not this plugin's rule"],
  ])('reports the lock %s', async (_, config, reason) => {
    const [problem, ...rest] = await problems(config);
    expect(rest).toEqual([]);
    expect(problem).toContain(reason);
  });
});
