import { build } from 'esbuild';
import postcss from 'postcss';

export async function bundleCss(entryFile, minify = false) {
  const result = await build({
    entryPoints: [entryFile],
    bundle: true,
    minify,
    write: false,
    logLevel: 'silent'
  });
  return result.outputFiles[0].text;
}

// Prefix each selector separately, including rules inside @media. :where()
// keeps the original specificity, so host styles can still override defaults.
function scopeSelector(selector) {
  const scope = ':where([nbtl])';
  switch (selector) {
    case ':root':
    case 'body':
      return [scope];
    case '*':
      return [scope, scope + ' *'];
    case '.dark-mode':
      return [scope + '.dark-mode', '.dark-mode ' + scope, scope + ' .dark-mode'];
    case 'img[nbtl]':
      return [selector];
    default:
      return [scope + ' ' + selector];
  }
}

export function scopeCss(css) {
  const root = postcss.parse(css);
  // The host owns the document's fonts and page margins.
  root.walkAtRules('import', rule => rule.remove());
  root.walkRules(rule => {
    if (rule.parent.type === 'atrule' && rule.parent.name.endsWith('keyframes')) return;
    if (rule.selector === 'body') rule.walkDecls('margin', decl => decl.remove());
    rule.selectors = rule.selectors.flatMap(scopeSelector);
  });
  return root.toString();
}
