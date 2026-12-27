// `plugins: ['patine-ui/babel']`: `import { Button } from 'patine-ui'` is written as `from 'patine-ui/button'`, so a native bundle,
// which Metro doesn't tree-shake, holds only the components it uses. A name it can't place stays on the root.
// names.json is written from the sources (`pnpm sync:exports`).
const SUBPATHS = require('./names.json');

const ROOT = 'patine-ui';
const PLACES = new Map(Object.entries(SUBPATHS).flatMap(([subpath, names]) => names.map((name) => [name, `${ROOT}/${subpath}`])));

module.exports = ({ types: t }) => {
  /** One declaration for each place its names live, or nothing when no name moves. */
  const split = (node, nameOf, build) => {
    const places = new Map();
    for (const specifier of node.specifiers) {
      const name = nameOf(specifier);
      const place = (name && PLACES.get(name.name ?? name.value)) || ROOT;
      places.set(place, [...(places.get(place) ?? []), specifier]);
    }
    if (!node.specifiers.length || (places.size === 1 && places.has(ROOT))) return null;
    const made = [...places].map(([place, specifiers]) => {
      const each = build(specifiers, t.stringLiteral(place));
      each.loc = node.loc;
      each.source.loc = node.source.loc;
      return each;
    });
    t.inheritLeadingComments(made[0], node);
    t.inheritTrailingComments(made[made.length - 1], node);
    return made;
  };

  return {
    name: 'patine-ui',
    visitor: {
      ImportDeclaration(path) {
        const { node } = path;
        // `import type` is erased anyway.
        if (node.source.value !== ROOT || node.importKind === 'type' || node.importKind === 'typeof') return;
        const made = split(
          node,
          // A default or `* as` import has no name to place.
          (specifier) => (t.isImportSpecifier(specifier) ? specifier.imported : null),
          (specifiers, source) => t.importDeclaration(specifiers, source)
        );
        if (made) path.replaceWithMultiple(made);
      },
      ExportNamedDeclaration(path) {
        const { node } = path;
        if (node.source?.value !== ROOT || node.exportKind === 'type') return;
        const made = split(
          node,
          (specifier) => (t.isExportSpecifier(specifier) ? specifier.local : null),
          (specifiers, source) => t.exportNamedDeclaration(null, specifiers, source)
        );
        if (made) path.replaceWithMultiple(made);
      },
    },
  };
};
