// The rules behind `check`. Every fact about Patine (what it exports, each component's props, which are required, the theme's
// colors) is read from the installed package's own types through TypeScript, so nothing here has to be kept up to date with it.
// What is written down here is only what other platforms call things: the web's tags and props, and React Native's own rules.
const { PRO_NOTE, addCommand, importOf, proPageOf } = require('./pro');

const RULE = {
  deadControl: 'dead-control',
  genericLook: 'generic-look',
  noToaster: 'no-toaster',
  missingName: 'missing-name',
  notImported: 'not-imported',
  notInstalled: 'not-installed',
  proNotInstalled: 'pro-not-installed',
  rawText: 'raw-text',
  hardCodedColor: 'hard-coded-color',
  badValue: 'bad-value',
  missingProp: 'missing-prop',
  unknownExport: 'unknown-export',
  unknownProp: 'unknown-prop',
  webHabit: 'web-habit',
  wrongPath: 'wrong-path',
};

const PATINE = 'patine-ui';
const ICONS = '@patine-ui/icons';
const PRO_PATH = /^@patine-ui\/pro(\/|$)|(^|\/)components\/patine(\/|$)/;
const SHADCN_PATH = /(^|\/)components\/ui(\/|$)|^@radix-ui\/|^@shadcn\//;
const REACT_NATIVE_FILE = /[/\\]node_modules[/\\]react-native[/\\]/;
const ICON_PACKAGE = /vector-icons|lucide/;

/** What people coming from the web write, and the props to offer instead: only those the component really has are offered. */
const WEB_PROPS = {
  className: ['style'],
  class: ['style'],
  onClick: ['onPress'],
  onChange: ['onValueChange', 'onCheckedChange', 'onPressedChange'],
  leftIcon: ['startIcon', 'icon'],
  rightIcon: ['endIcon', 'icon'],
};

/** Web tags, and the components to offer instead: only those the library exports are offered. */
const WEB_TAGS = {
  div: ['Box', 'VStack'],
  section: ['Box', 'VStack'],
  main: ['Box', 'VStack'],
  span: ['Text'],
  p: ['Text'],
  label: ['Text'],
  h1: ['Heading'],
  h2: ['Heading'],
  h3: ['Heading'],
  h4: ['Heading'],
  button: ['Button'],
  a: ['Link'],
  img: ['Image'],
  input: ['TextField'],
  textarea: ['TextArea'],
  select: ['Select'],
  ul: ['List'],
  li: ['ListItem'],
  table: ['Table'],
  hr: ['Separator'],
};

/** The theme colors to offer for a style property, best first: only those the theme really has are offered. */
const TOKENS = [
  [/background/i, ['background', 'surface', 'primary']],
  [/border|outline/i, ['border', 'outline']],
  [/./, ['text', 'textSecondary', 'primary']],
];

const NAME_PROPS = ['aria-label', 'aria-labelledby', 'accessibilityLabel', 'accessibilityLabelledBy', 'label', 'title'];
/** Opaque colors only: a see-through one tints whatever theme color is under it. */
const COLOR = /^(#[0-9a-f]{3}|#[0-9a-f]{6}|(rgb|hsl)\([^/]*\)|white|black|gr[ae]y|red|green|blue|yellow|orange|purple|pink)$/i;
const ANY_COLOR = new RegExp(`${COLOR.source}|^#[0-9a-f]{4}$|^#[0-9a-f]{8}$|^(rgb|hsl)a?\\(.*\\)$`, 'i');
const WHITE = /^(#fff|#ffffff|white)$/i;

/** What a press must do something in. */
const PRESS_PROPS = ['onPress', 'onConfirm'];
const NOT_BUILT = /coming soon|not (yet )?(implemented|available|built)|\btodo\b|placeholder/i;
/** What a switch or a row for the app's look is called. */
const LOOK_SETTING = /dark ?mode|dark theme|appearance|night mode/i;
/** From this size, an icon alone on a round plate is an illustration, not a control or a row's mark. */
const PLATE_ICON = 32;

const squash = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

const distance = (a, b) => {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    row = next;
  }
  return row[b.length];
};

/** The closest real name to a wrong one, or null when nothing is close enough to be what was meant. */
const nearest = (name, candidates) => {
  const wanted = squash(name);
  const bare = squash(name.replace(/^(is|has)(?=[A-Z])/, ''));
  let best = null;
  let bestScore = Math.floor(wanted.length / 3) + 0.5;
  for (const candidate of candidates) {
    const score = Math.min(distance(wanted, squash(candidate)), squash(candidate) === bare ? 0 : Number.POSITIVE_INFINITY);
    if (score < bestScore) {
      best = candidate;
      bestScore = score;
    }
  }
  return best;
};

const list = (names, max = 8) => `${names.slice(0, max).join(', ')}${names.length > max ? ', …' : ''}`;

/** How to have the Pro item a name or an import path stands for. */
const proFix = (names, specifier = '') => {
  const page = [specifier.split('/patine/')[1]?.split('/')[0], ...names].filter(Boolean).map(proPageOf).find(Boolean);
  return page
    ? `Add it: \`${addCommand(page)}\`, then \`${importOf(page)}\`. It needs a Patine Pro license: https://patine.dev/pricing.`
    : PRO_NOTE;
};

/**
 * The checker for one TypeScript program.
 * `library`: `{ symbol, subpaths }`, the module symbol of the installed `patine-ui` and the import paths its package.json opens.
 */
const createChecker = (ts, program, library) => {
  const types = program.getTypeChecker();
  const libraryExports = new Map(types.getExportsOfModule(library.symbol).map((symbol) => [symbol.name, symbol]));

  const themeColors = () => {
    const theme = libraryExports.get('Theme');
    const colors = theme && types.getDeclaredTypeOfSymbol(resolve(theme)).getProperty('colors');
    return colors
      ? types
          .getTypeOfSymbol(colors)
          .getProperties()
          .map((p) => p.name)
      : [];
  };

  const resolve = (symbol) => (symbol.flags & ts.SymbolFlags.Alias ? types.getAliasedSymbol(symbol) : symbol);
  const components = [...libraryExports]
    .filter(([name, symbol]) => /^[A-Z][A-Za-z]*[a-z]/.test(name) && resolve(symbol).flags & ts.SymbolFlags.Value)
    .map(([name]) => name);
  const partsOf = (type) => (type.isUnion() ? type.types.flatMap(partsOf) : [type]);

  const kindOf = (specifier) => {
    if (specifier === PATINE || specifier.startsWith(`${PATINE}/`)) return 'patine';
    if (specifier === ICONS) return 'icons';
    if (PRO_PATH.test(specifier)) return 'pro';
    return specifier === 'react-native' ? 'rn' : 'other';
  };

  /** Where a JSX tag was imported from, or null when the file made it itself. */
  const originOf = (tag) => {
    let left = tag;
    while (ts.isPropertyAccessExpression(left)) left = left.expression;
    if (!ts.isIdentifier(left)) return null;
    let node = types.getSymbolAtLocation(left)?.declarations?.[0];
    while (node && !ts.isImportDeclaration(node)) node = node.parent;
    if (!node) return null;
    return {
      kind: kindOf(node.moduleSpecifier.text),
      specifier: node.moduleSpecifier.text,
    };
  };

  /** Every shape a component's props can take, or null when TypeScript can't tell. */
  const propShapes = (tag) => {
    const shapes = types
      .getTypeAtLocation(tag)
      .getCallSignatures()
      .filter((signature) => signature.parameters.length > 0)
      .flatMap((signature) => partsOf(types.getApparentType(types.getTypeOfSymbolAtLocation(signature.parameters[0], tag))));
    const unclear = shapes.some((s) => s.flags & (ts.TypeFlags.Any | ts.TypeFlags.Unknown) || types.getIndexInfosOfType(s).length > 0);
    return shapes.length === 0 || unclear ? null : shapes;
  };

  const propNames = (shapes) => [...new Set(shapes.flatMap((shape) => types.getPropertiesOfType(shape).map((p) => p.name)))];
  const findProp = (shapes, name) => shapes.map((shape) => types.getPropertyOfType(shape, name)).filter(Boolean);

  /**
   * A component that takes React Native's own `children` for a view hands them to a view, where text crashes. One that draws text
   * declares `children` itself, or takes Text's.
   */
  const rejectsText = (shapes) => {
    const files = findProp(shapes, 'children').flatMap((prop) => (prop.declarations ?? []).map((d) => d.getSourceFile().fileName));
    return files.length > 0 && files.every((file) => REACT_NATIVE_FILE.test(file) && !/[/\\]Text[/\\]/.test(file));
  };

  const literalOf = (node) => {
    const inner = node && ts.isJsxExpression(node) ? node.expression : node;
    return inner && ts.isStringLiteralLike(inner) ? inner.text : null;
  };

  /** What an element really renders: fragments opened, blank text and comments dropped. */
  const childrenOf = (element) =>
    element.children.flatMap((child) => {
      if (ts.isJsxFragment(child)) return childrenOf(child);
      if (ts.isJsxText(child)) return child.containsOnlyTriviaWhiteSpaces ? [] : [child];
      if (ts.isJsxExpression(child) && !child.expression) return [];
      return [child];
    });

  const openingOf = (node) => (ts.isJsxElement(node) ? node.openingElement : ts.isJsxSelfClosingElement(node) ? node : null);
  const attributeNames = (opening) => opening.attributes.properties.filter(ts.isJsxAttribute).map((a) => a.name.getText());

  const isUnnamedIcon = (node) => {
    if (ts.isJsxText(node)) return !/[\p{L}\p{N}]/u.test(node.text);
    if (ts.isJsxExpression(node) && node.expression) {
      let inner = node.expression;
      while (ts.isParenthesizedExpression(inner)) inner = inner.expression;
      if (ts.isConditionalExpression(inner)) return [inner.whenTrue, inner.whenFalse].every(isUnnamedIcon);
      return isUnnamedIcon(inner);
    }
    const opening = openingOf(node);
    if (!opening || opening.attributes.properties.some(ts.isJsxSpreadAttribute)) return false;
    if (attributeNames(opening).some((name) => NAME_PROPS.includes(name))) return false;
    const origin = originOf(opening.tagName);
    return origin?.kind === 'icons' || ICON_PACKAGE.test(origin?.specifier ?? '') || /(^|\.)(Icon|Glyph)$/.test(opening.tagName.getText());
  };

  /** Whether an expression child can put a bare string or number on screen. A `ReactNode` could hold anything, so it's left alone. */
  const drawsText = (expression) => {
    const parts = partsOf(types.getTypeAtLocation(expression));
    const { StringLike, NumberLike, BooleanLike, Null, Undefined, Void } = ts.TypeFlags;
    const isText = (t) => (t.flags & StringLike && !(t.isStringLiteral() && t.value === '')) || t.flags & NumberLike;
    const isKnown = (t) =>
      t.flags & (StringLike | NumberLike | BooleanLike | Null | Undefined | Void) || (t.getProperty('props') && t.getProperty('type'));
    return parts.every(isKnown) && parts.some(isText);
  };

  const checkFile = (source, { native, hasToaster }) => {
    const problems = [];
    const lines = source.text.split(/\r?\n/);
    const add = (node, rule, message, fix, severity = 'error') => {
      const start = source.getLineAndCharacterOfPosition(node.getStart(source));
      if (/@ts-(expect-error|ignore)/.test(lines[start.line - 1] ?? '')) return;
      problems.push({
        file: source.fileName,
        line: start.line + 1,
        column: start.character + 1,
        rule,
        severity,
        message,
        fix,
      });
    };
    /** Nodes already explained here, so TypeScript's own message about them isn't repeated. */
    const explained = new Set();

    const adviseName = (name) => {
      const pro = proPageOf(name);
      if (pro) return `It's Patine Pro's ${pro.name}. ${proFix([name])}`;
      const owner = components.filter((c) => name !== c && name.startsWith(c)).sort((a, b) => b.length - a.length)[0];
      const slot = owner && name.slice(owner.length, owner.length + 1).toLowerCase() + name.slice(owner.length + 1);
      if (owner && slotsOf(owner).includes(slot)) return `\`${owner}\` takes it as a prop: \`<${owner} ${slot}={…}>\`.`;
      const close = nearest(name, components);
      if (close) return `Did you mean \`${close}\`?`;
      return owner
        ? `\`${owner}\` exists, without that part. Look it up with get_component_docs("${owner}").`
        : 'Look for what you need with search_docs, or at https://patine.dev/docs.';
    };

    const slotsOf = (component) => {
      const type = types.getTypeOfSymbol(resolve(libraryExports.get(component)));
      return type.getCallSignatures().flatMap((s) =>
        s.parameters[0]
          ? types
              .getTypeOfSymbol(s.parameters[0])
              .getProperties()
              .map((p) => p.name)
          : []
      );
    };

    const checkImport = (node) => {
      const specifier = node.moduleSpecifier.text;
      const kind = kindOf(specifier);
      const bindings = node.importClause?.namedBindings;
      const named = bindings && ts.isNamedImports(bindings) ? [...bindings.elements] : [];
      const nameOf = (element) => (element.propertyName ?? element.name).text;
      const names = named.map(nameOf);
      const symbol = types.getSymbolAtLocation(node.moduleSpecifier);

      if (!symbol) {
        const known = names.length > 0 && names.every((name) => libraryExports.has(name));
        const fromRoot = `import { ${names.join(', ')} } from '${PATINE}'`;
        if (kind === 'icons') {
          add(
            node,
            RULE.notInstalled,
            `\`${ICONS}\` isn't installed.`,
            `Install it with its peer: \`npm install ${ICONS} react-native-svg\`.`
          );
        } else if (kind === 'patine') {
          if (library.subpaths.includes(specifier.slice(PATINE.length + 1))) return;
          const path = nearest(specifier.slice(PATINE.length + 1), library.subpaths);
          add(
            node,
            RULE.wrongPath,
            `\`${specifier}\` isn't a path the package opens.`,
            known ? `\`${fromRoot}\`` : path ? `Did you mean \`${PATINE}/${path}\`?` : `Import from \`${PATINE}\`.`
          );
        } else if (kind === 'pro') {
          add(
            node,
            RULE.proNotInstalled,
            `\`${specifier}\` isn't in this project: it's where a Patine Pro item goes once installed. Until then its props aren't checked.`,
            proFix(names, specifier)
          );
        } else if (/patine/i.test(specifier) || SHADCN_PATH.test(specifier)) {
          const unknown = names.find((name) => !libraryExports.has(name));
          add(
            node,
            RULE.wrongPath,
            `\`${specifier}\` doesn't exist here. Patine's components come from \`${PATINE}\`.`,
            known ? `\`${fromRoot}\`` : unknown ? adviseName(unknown) : `Import by name from \`${PATINE}\`.`
          );
        }
        return;
      }

      if (kind === 'other') return;
      const exported = new Set(types.getExportsOfModule(symbol).map((s) => s.name));
      if (kind !== 'rn' && node.importClause?.name && !exported.has('default')) {
        const name = node.importClause.name.text;
        add(node, RULE.unknownExport, `\`${specifier}\` has no default export.`, `\`import { ${name} } from '${specifier}'\``);
      }
      for (const element of named) {
        const name = nameOf(element);
        if (exported.has(name)) continue;
        if (libraryExports.has(name)) {
          add(element, RULE.wrongPath, `\`${specifier}\` doesn't export \`${name}\`.`, `\`import { ${name} } from '${PATINE}'\``);
        } else if (kind === 'icons') {
          const close = nearest(name, exported);
          add(
            element,
            RULE.unknownExport,
            `\`${ICONS}\` has no \`${name}\`.`,
            close ? `Did you mean \`${close}\`?` : 'Find the name with search_icons.'
          );
        } else if (kind !== 'rn') {
          add(element, RULE.unknownExport, `\`${specifier}\` has no \`${name}\`.`, adviseName(name));
        }
      }
    };

    const checkTag = (opening) => {
      const tag = opening.tagName;
      if (!ts.isIdentifier(tag) || !/^[a-z]/.test(tag.text) || !native) return;
      const offers = (WEB_TAGS[tag.text] ?? []).filter((name) => libraryExports.has(name));
      const fix =
        offers.length > 0 ? `Use \`${offers.join('` or `')}\` from \`${PATINE}\`.` : `Use a \`${PATINE}\` or React Native component.`;
      add(tag, RULE.webHabit, `\`<${tag.text}>\` is a web tag: React Native has none, so this crashes on iOS and Android.`, fix);
    };

    const checkProps = (opening, shapes, ours) => {
      const tag = opening.tagName.getText();
      const all = propNames(shapes);
      const attributes = opening.attributes.properties;
      for (const attribute of attributes.filter(ts.isJsxAttribute)) {
        const name = attribute.name.getText();
        const exists = findProp(shapes, name).length > 0;
        const offers = Object.hasOwn(WEB_PROPS, name) ? WEB_PROPS[name].filter((prop) => all.includes(prop)) : [];
        // React Native types `onClick` on every view, so TypeScript lets it through, and a press then does nothing on a phone.
        const deadClick = name === 'onClick' && all.includes('onPress');
        if (deadClick || (!exists && offers.length > 0)) {
          explained.add(attribute);
          const fix = name.startsWith('class')
            ? 'Use `style`, or a prop such as `variant`, `size` or `padding`.'
            : `Use \`${offers.join('` or `')}\`.`;
          add(attribute, RULE.webHabit, `\`${name}\` is a web prop: \`${tag}\` doesn't act on it.`, fix);
          continue;
        }
        if (!ours || name === 'key' || name === 'ref' || name.includes('-')) continue;
        if (!exists) {
          explained.add(attribute);
          const close = nearest(name, all);
          const own = all.filter(
            (prop) => !REACT_NATIVE_FILE.test(findProp(shapes, prop)[0]?.declarations?.[0]?.getSourceFile().fileName ?? '')
          );
          add(
            attribute,
            RULE.unknownProp,
            `\`${tag}\` has no \`${name}\` prop.`,
            close ? `Did you mean \`${close}\`?` : `It takes: ${list(own, 40)}.`
          );
          continue;
        }
        const value = literalOf(attribute.initializer);
        if (value === null) continue;
        const allowed = findProp(shapes, name)
          .flatMap((prop) => partsOf(types.getTypeOfSymbolAtLocation(prop, attribute)))
          .filter((t) => !(t.flags & (ts.TypeFlags.Undefined | ts.TypeFlags.Null)));
        if (allowed.length === 0 || !allowed.every((t) => t.isStringLiteral()) || allowed.some((t) => t.value === value)) continue;
        explained.add(attribute);
        const values = [...new Set(allowed.map((t) => t.value))];
        const close = nearest(value, values);
        add(
          attribute,
          RULE.badValue,
          `\`${tag}\` has no \`${name}="${value}"\`.`,
          `${close ? `Did you mean \`${close}\`? ` : ''}It takes: ${list(values, 12)}.`
        );
      }

      if (!ours || attributes.some(ts.isJsxSpreadAttribute)) return;
      const given = new Set(attributeNames(opening));
      if (ts.isJsxElement(opening.parent) && childrenOf(opening.parent).length > 0) given.add('children');
      const missing = shapes
        .map((shape) => types.getPropertiesOfType(shape).filter((p) => !(p.flags & ts.SymbolFlags.Optional) && !given.has(p.name)))
        .sort((a, b) => a.length - b.length)[0]
        .map((p) => p.name);
      if (missing.length === 0) return;
      explained.add(opening);
      const props = `\`${missing.join('`, `')}\``;
      // A misspelt prop is one mistake: its own line already says which name is right.
      const misspelt = [...explained].some(
        (node) => ts.isJsxAttribute(node) && node.parent.parent === opening && nearest(node.name.getText(), missing)
      );
      if (!misspelt) add(opening.tagName, RULE.missingProp, `\`${tag}\` needs ${props}.`, `Add ${props}.`);
    };

    const checkText = (element, shapes) => {
      const tag = element.openingElement.tagName.getText();
      const children = childrenOf(element);
      const isBare = (child) => ts.isJsxText(child) || (ts.isJsxExpression(child) && !child.dotDotDotToken && drawsText(child.expression));
      if (rejectsText(shapes)) {
        for (const child of children.filter(isBare)) {
          const guard =
            ts.isJsxExpression(child) && ts.isBinaryExpression(child.expression) && !ts.isStringLiteralLike(child.expression.right);
          add(
            child,
            RULE.rawText,
            guard
              ? `This draws a bare 0 or string in \`${tag}\` when its condition is one, which crashes on iOS and Android.`
              : `Text straight inside \`${tag}\` crashes on iOS and Android.`,
            guard ? 'Compare first: `count > 0 && …`, or `!!name && …`.' : 'Wrap it in `<Text>`.'
          );
        }
      } else if (findProp(shapes, 'startIcon').length > 0 && children.some(ts.isJsxText) && children.some((c) => openingOf(c))) {
        add(
          children.find(ts.isJsxText),
          RULE.rawText,
          `\`${tag}\` draws a label that is only text; beside an element, the text lands outside \`Text\` and crashes on iOS and Android.`,
          'Pass the icon as `startIcon` or `endIcon` and keep the text as the only child.'
        );
      }
    };

    const checkName = (opening, shapes) => {
      if (findProp(shapes, 'onPress').length === 0) return;
      if (opening.attributes.properties.some(ts.isJsxSpreadAttribute)) return;
      const names = attributeNames(opening);
      if (names.some((name) => NAME_PROPS.includes(name) || name === 'aria-hidden')) return;
      // A Text or a Card is only a control once it's given a press; a Button always is, a menu's trigger included.
      const pressable = findProp(shapes, 'android_ripple').length > 0 || names.some((name) => /^(onPress|onLongPress|href)$/.test(name));
      if (!pressable) return;
      const children = ts.isJsxElement(opening.parent) ? childrenOf(opening.parent) : [];
      const icon = names.find((name) => /^(start|end)?icon$/i.test(name));
      const iconOnly =
        children.length > 0
          ? children.every(isUnnamedIcon)
          : icon && !names.includes('children') && findProp(shapes, 'children').length > 0;
      if (!iconOnly) return;
      const tag = opening.tagName.getText();
      add(
        opening.tagName,
        RULE.missingName,
        `This \`${tag}\` shows only an icon, so a screen reader has nothing to say.`,
        'Add `aria-label="…"` that says what it does.'
      );
    };

    /** The fixed color a style property or a prop sets, see-through ones too, or null. */
    const fixedColorOf = (node) => {
      if (!ts.isJsxAttribute(node) && !ts.isPropertyAssignment(node)) return null;
      const name = node.name.getText().replace(/['"]/g, '');
      const value = literalOf(node.initializer);
      return /color$/i.test(name) && !/shadow/i.test(name) && value !== null && ANY_COLOR.test(value) ? { name, value } : null;
    };

    /** The fixed colors set inside a node, borders aside, without going into the elements in it. */
    const fixedColorsIn = (node) => {
      const found = [];
      const down = (child) => {
        const color = fixedColorOf(child);
        if (color && !/border/i.test(color.name)) found.push(color);
        if (!openingOf(child)) ts.forEachChild(child, down);
      };
      ts.forEachChild(node, down);
      return found;
    };

    /**
     * A color that ignores the theme. Not one that belongs to a fixed set: a fill and its label both fixed, or anything drawn on a
     * fixed fill, reads the same in light and dark. White text is left alone too, since it sits on a photo or a saturated fill.
     */
    const checkColor = (node) => {
      const color = fixedColorOf(node);
      if (!color || !COLOR.test(color.value) || explained.has(node)) return;
      const { name, value } = color;
      if (!/background|border/i.test(name) && WHITE.test(value)) return;
      if (ts.isJsxAttribute(node)) {
        const kind = originOf(node.parent.parent.tagName)?.kind;
        if (!kind || kind === 'other') return;
      } else {
        const isStyle = (n) =>
          (ts.isJsxAttribute(n) && /styles?$/i.test(n.name.getText())) ||
          (ts.isCallExpression(n) && /^(StyleSheet\.create|createStyles)$/.test(n.expression.getText()));
        let holder = node.parent;
        while (holder && !isStyle(holder)) holder = holder.parent;
        if (!holder) return;
        if (ts.isCallExpression(holder) && fixedColorsIn(node.parent).length > 1) return;
      }
      let element = node.parent;
      while (element && !ts.isJsxOpeningLikeElement(element)) element = element.parent;
      if (element && fixedColorsIn(element.attributes).length > 1) return;
      const own = element && ts.isJsxOpeningElement(element) ? element.parent : element;
      const fixedFill = (n) => fixedColorsIn(n.attributes).some((c) => /background/i.test(c.name));
      // The plate around something with a fill of its own, such as a QR code, has to match it.
      const hasOwnFill = (n) =>
        fixedFill(n) || findProp((originOf(n.tagName) && propShapes(n.tagName)) || [], 'backgroundColor').length > 0;
      if (own && ts.isJsxElement(own) && childrenOf(own).some((child) => openingOf(child) && hasOwnFill(openingOf(child)))) return;
      for (let above = own?.parent; above; above = above.parent) {
        if (ts.isJsxElement(above) && fixedFill(above.openingElement)) return;
      }
      const have = themeColors();
      const offers = TOKENS.find(([pattern]) => pattern.test(name))[1].filter((token) => have.includes(token));
      if (offers.length === 0) return;
      const tokens = offers.map((token) => `\`theme.colors.${token}\``).join(', ');
      add(
        node,
        RULE.hardCodedColor,
        `\`${value}\` stays the same in dark mode and under another theme.`,
        `Take it from \`useTheme()\`: ${tokens}.`,
        'warning'
      );
    };

    let toastSaid = false;
    const isToast = ({ expression }) => {
      const name = ts.isPropertyAccessExpression(expression) ? expression.expression : expression;
      return ts.isIdentifier(name) && name.text === 'toast' && originOf(name)?.kind === 'patine';
    };

    const attributeOf = (opening, name) =>
      opening.attributes.properties.find((each) => ts.isJsxAttribute(each) && each.name.getText() === name);
    const wordsOf = (opening) => ['title', 'label', 'aria-label'].map((name) => literalOf(attributeOf(opening, name)?.initializer));

    /** The only things a handler does, or null when it isn't written in place. */
    const deedsOf = (attribute) => {
      const handler = attribute.initializer && ts.isJsxExpression(attribute.initializer) ? attribute.initializer.expression : null;
      if (!handler || !(ts.isArrowFunction(handler) || ts.isFunctionExpression(handler))) return null;
      return ts.isBlock(handler.body) ? [...handler.body.statements] : [handler.body];
    };
    const callIn = (deed) => {
      const inner = ts.isExpressionStatement(deed) ? deed.expression : deed;
      return ts.isCallExpression(inner) ? inner : null;
    };

    /** A press that does nothing, or only says its own name back. */
    const checkPress = (opening) => {
      const own = wordsOf(opening);
      const parent = opening.parent;
      if (ts.isJsxElement(parent)) own.push(...childrenOf(parent).map((child) => (ts.isJsxText(child) ? child.text.trim() : null)));
      const isEmptyTalk = (deed) => {
        const call = callIn(deed);
        const what = call?.expression.getText() ?? '';
        if (/^console\./.test(what)) return true;
        if (!/^(toast(\.\w+)?|Alert\.alert|alert)$/.test(what)) return false;
        const said = call.arguments[0] && ts.isStringLiteralLike(call.arguments[0]) ? call.arguments[0].text : null;
        return said !== null && (NOT_BUILT.test(said) || own.some((word) => word && squash(word) === squash(said)));
      };
      for (const name of PRESS_PROPS) {
        const attribute = attributeOf(opening, name);
        const deeds = attribute && deedsOf(attribute);
        if (!deeds?.every(isEmptyTalk)) continue;
        add(
          attribute,
          RULE.deadControl,
          `Pressing this \`${opening.tagName.getText()}\` does nothing.`,
          "Make it do its thing, take it from the screen's props, or leave the control out until it exists.",
          'warning'
        );
      }
    };

    /** A dark mode switch whose value only the switch reads. */
    const checkLookSetting = (opening) => {
      const value = attributeOf(opening, 'checked')?.initializer;
      const name = value && ts.isJsxExpression(value) ? value.expression : null;
      if (!name || !ts.isIdentifier(name)) return;
      let row = opening.parent;
      while (row && !(openingOf(row) && wordsOf(openingOf(row)).some((word) => word && LOOK_SETTING.test(word)))) row = row.parent;
      if (!row) return;
      const symbol = types.getSymbolAtLocation(name);
      // State made here and used nowhere else. A prop has a reader outside this file.
      if (!symbol?.declarations?.some((d) => ts.isBindingElement(d) && ts.isArrayBindingPattern(d.parent))) return;
      let isRead = false;
      const down = (node) => {
        if (node === row) return;
        const isUse = ts.isIdentifier(node) && node.text === name.text && !ts.isBindingElement(node.parent);
        if (isUse && types.getSymbolAtLocation(node) === symbol) isRead = true;
        ts.forEachChild(node, down);
      };
      down(source);
      if (isRead) return;
      add(
        opening.tagName,
        RULE.deadControl,
        `Nothing reads \`${name.text}\`, so this switch does not change how the app looks.`,
        'Keep the choice beside the provider and pass it on: `<PatineProvider colorScheme={…}>` takes `auto`, `light` or `dark`.',
        'warning'
      );
    };

    /** A big icon alone on a round plate: what nearly every generated screen opens with. */
    const checkPlate = (element) => {
      const opening = element.openingElement;
      if (literalOf(attributeOf(opening, 'radius')?.initializer) !== 'full' || !attributeOf(opening, 'background')) return;
      const [only, ...others] = childrenOf(element);
      const icon = only && others.length === 0 ? openingOf(only) : null;
      if (!icon || originOf(icon.tagName)?.kind !== 'icons') return;
      const size = attributeOf(icon, 'size')?.initializer;
      if (!size || !ts.isJsxExpression(size) || !(Number(size.expression?.getText()) >= PLATE_ICON)) return;
      add(
        opening.tagName,
        RULE.genericLook,
        'A big icon in a circle says nothing about this app, and most generated screens open with one.',
        'Show the thing itself (a picture, a figure, a real row) or start with the words. get_design_guide("look") has more.',
        'warning'
      );
    };

    const visit = (node) => {
      if (ts.isImportDeclaration(node)) checkImport(node);
      const opening = openingOf(node);
      if (opening) {
        checkTag(opening);
        const origin = originOf(opening.tagName);
        const known = origin && origin.kind !== 'other';
        const shapes = known ? propShapes(opening.tagName) : null;
        const tag = opening.tagName;
        if (origin?.kind === 'patine' && ts.isPropertyAccessExpression(tag) && ts.isIdentifier(tag.expression)) {
          const joined = tag.expression.text + tag.name.text;
          if (!types.getTypeAtLocation(tag.expression).getProperty(tag.name.text) && !libraryExports.has(tag.name.text)) {
            explained.add(opening);
            add(
              tag,
              RULE.unknownExport,
              `\`${tag.getText()}\` doesn't exist: parts are exports of their own.`,
              libraryExports.has(joined) ? `Use \`${joined}\`.` : adviseName(joined)
            );
          }
        }
        if (shapes) {
          checkProps(opening, shapes, origin.kind !== 'rn');
          if (ts.isJsxElement(node)) checkText(node, shapes);
          checkName(opening, shapes);
          checkPress(opening);
          checkLookSetting(opening);
          if (ts.isJsxElement(node) && origin.kind === 'patine') checkPlate(node);
        }
      }
      if (ts.isJsxAttribute(node) || ts.isPropertyAssignment(node)) checkColor(node);
      if (!hasToaster && ts.isCallExpression(node) && !toastSaid && isToast(node)) {
        toastSaid = true;
        add(
          node,
          RULE.noToaster,
          'No `<Toaster />` in this project, so nobody sees this toast.',
          `Mount one, last inside \`PatineProvider\`: \`import { Toaster } from '${PATINE}'\`.`,
          'warning'
        );
      }
      ts.forEachChild(node, visit);
    };
    visit(source);

    /** The rest of what TypeScript says about our components: a wrong value, a wrong combination of props, a name never imported. */
    const nodeAt = (position) => {
      let found = source;
      const down = (node) => {
        if (position < node.getStart(source) || position >= node.end) return;
        found = node;
        ts.forEachChild(node, down);
      };
      ts.forEachChild(source, down);
      return found;
    };
    for (const diagnostic of program.getSemanticDiagnostics(source)) {
      if (diagnostic.start === undefined) continue;
      const node = nodeAt(diagnostic.start);
      const text = ts
        .flattenDiagnosticMessageText(diagnostic.messageText, '\n')
        .split('\n')
        .map((line) => line.trim());
      if (ts.isIdentifier(node) && /^Cannot find name '/.test(text[0]) && libraryExports.has(node.text)) {
        if (!ts.isJsxClosingElement(node.parent))
          add(node, RULE.notImported, `\`${node.text}\` is used but never imported.`, `\`import { ${node.text} } from '${PATINE}'\``);
        continue;
      }
      const isOurCall = (n) => ts.isCallExpression(n) && originOf(n.expression)?.kind === 'patine';
      const isHolder = (n) => ts.isJsxAttribute(n) || ts.isJsxOpeningLikeElement(n) || ts.isFunctionLike(n) || isOurCall(n);
      let holder = node;
      while (holder && !isHolder(holder)) holder = holder.parent;
      if (!holder || ts.isFunctionLike(holder)) continue;
      if (ts.isCallExpression(holder)) {
        const name = holder.expression.getText();
        add(node, RULE.badValue, `\`${name}()\`: ${text[text.length - 1]}`, `Check what it takes with get_component_docs("${name}").`);
        continue;
      }
      const opening = ts.isJsxAttribute(holder) ? holder.parent.parent : holder;
      const kind = originOf(opening.tagName)?.kind;
      if (!kind || kind === 'rn' || kind === 'other' || explained.has(holder) || !propShapes(opening.tagName)) continue;
      explained.add(holder);
      const reason = text.length > 1 ? text[text.length - 1] : text[0];
      const what = ts.isJsxAttribute(holder)
        ? `\`${holder.name.getText()}\` on \`${opening.tagName.getText()}\``
        : `\`${opening.tagName.getText()}\``;
      add(node, RULE.badValue, `${what}: ${reason}`, `Check its type with get_component_docs("${opening.tagName.getText()}").`);
    }
    return problems.sort((a, b) => a.line - b.line || a.column - b.column);
  };

  return { checkFile };
};

module.exports = {
  RULE,
  createChecker,
  nearest,
};
