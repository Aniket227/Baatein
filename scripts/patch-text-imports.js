/**
 * Codemod: use App Text/TextInput that apply Hindi → Inter font mapping.
 * Run: node scripts/patch-text-imports.js
 */
const fs = require('fs');
const path = require('path');

const SRC = path.join(__dirname, '../src');
const SKIP = new Set(['AppText.tsx', 'AppTextInput.tsx']);

function relImport(fromFile, toBasename) {
  const toFile = path.join(SRC, 'components', toBasename);
  let r = path.relative(path.dirname(fromFile), toFile).replace(/\\/g, '/').replace(/\.tsx$/, '');
  if (!r.startsWith('.')) r = `./${r}`;
  return r;
}

function stripTextImports(inner) {
  const names = inner
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  let hadText = false;
  let hadTextInput = false;
  const kept = [];
  for (const n of names) {
    const base = n.split(/\s+as\s+/)[0].trim();
    if (base === 'Text') {
      hadText = true;
      continue;
    }
    if (base === 'TextInput') {
      hadTextInput = true;
      continue;
    }
    kept.push(n);
  }
  return { kept, hadText, hadTextInput };
}

function processFile(filePath) {
  const base = path.basename(filePath);
  if (SKIP.has(base)) return false;

  let content = fs.readFileSync(filePath, 'utf8');
  if (!content.includes('react-native')) return false;

  // [^}]* avoids matching an earlier `import { ... } from "react"` before `from "react-native"`.
  const importRe = /import\s*\{([^}]*)\}\s*from\s*(['"])react-native\2/g;

  let hadAny = false;
  const newContent = content.replace(importRe, (full, inner, quote) => {
    if (!/\bText\b/.test(inner) && !/\bTextInput\b/.test(inner)) {
      return full;
    }
    const { kept, hadText, hadTextInput } = stripTextImports(inner);
    if (!hadText && !hadTextInput) return full;
    hadAny = true;

    if (kept.length === 0) {
      throw new Error(`${filePath}: cannot remove all names from react-native import`);
    }

    const newRnImport = `import { ${kept.join(', ')} } from ${quote}react-native${quote}`;
    const extra = [];
    if (hadText) {
      extra.push(`import { Text } from '${relImport(filePath, 'AppText.tsx')}';`);
    }
    if (hadTextInput) {
      extra.push(`import { TextInput } from '${relImport(filePath, 'AppTextInput.tsx')}';`);
    }
    return `${newRnImport}\n${extra.join('\n')}`;
  });

  if (!hadAny || newContent === content) return false;
  fs.writeFileSync(filePath, newContent, 'utf8');
  return true;
}

function walk(dir) {
  let n = 0;
  for (const name of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, name.name);
    if (name.isDirectory()) n += walk(full);
    else if (/\.(tsx|ts)$/.test(name.name) && !name.name.endsWith('.d.ts')) {
      if (processFile(full)) {
        n += 1;
        console.log('updated', path.relative(SRC, full));
      }
    }
  }
  return n;
}

console.log('patched files:', walk(SRC));
