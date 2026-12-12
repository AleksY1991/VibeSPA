import type { ESLint, Linter } from 'eslint';

export interface ArchitectureOptions {
  files?: string[];
  rootDir?: string;
  /** Prefix-to-directory mappings, relative to rootDir. Longest prefix wins. */
  aliases?: Record<string, string>;
  /** Directories containing named micro-modules. Supports * and **. */
  moduleRoots?: string[];
  packageRoots?: string[];
  domainRoots?: string[];
  uiRoots?: string[];
  contractRoots?: string[];
  /** Exact files or patterns that may bind a module to UI rendering. */
  uiAdapters?: string[];
  allowedUiImports?: string[];
  forbiddenUiImports?: string[];
  declarationFactories?: string[];
  /** Additional inert metadata imports allowed in definition.ts. */
  definitionImports?: string[];
}

export function createArchitectureConfig(options?: ArchitectureOptions): Linter.Config[];

export interface ApplicationModulePolicyOptions {
  /** Production application-module files. */
  files: string[];
  /** Files exempt from the policy, such as module tests. */
  ignores?: string[];
  /** Directory of the tsconfig used by the type-aware promise rule. */
  tsconfigRootDir: string;
}

/** Managed Solid helpers and type-aware promise handling for application modules. */
export function createApplicationModulePolicy(options: ApplicationModulePolicyOptions): Linter.Config[];

/** The JSX import source whose tag list is empty: set it as tsconfig `jsxImportSource`. */
export const CONSTRUCTED_JSX: '@vibespa/eslint-plugin/jsx';

/** Why each of `files` escapes the constructed-UI lock; empty when every file is locked. */
export function constructedUiLockProblems(eslint: ESLint, files: string[]): Promise<string[]>;
declare const plugin: ESLint.Plugin;
export default plugin;
