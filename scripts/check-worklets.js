// Fails on a function called on the UI thread that isn't a worklet. In a browser and in Jest there is one thread and it works; on a phone
// it closes the app. Fails too on a style that reads a shared value only inside a function of its component: Reanimated listens to what
// the style itself names, so it would never move. `node scripts/check-worklets.js <tsconfig>`
const path = require('node:path');
const ts = require('typescript');

/** Hooks and helpers whose callbacks the worklets plugin sends to the UI thread by itself. */
const AUTO =
  /^(useAnimatedStyle|useDerivedValue|useAnimatedReaction|useFrameCallback|useAnimatedProps|useAnimatedScrollHandler|runOnUI|scheduleOnUI|with(Timing|Spring|Decay|Repeat|Sequence|Delay))$/;
const GESTURE = /^on(Begin|Start|Update|Change|End|Finalize|Touches(Down|Move|Up|Cancelled))$/;
/** They call what they are given at once, on the thread they are on. */
const INLINE = /^(map|forEach|filter|reduce|some|every|find|findIndex|flatMap|sort)$/;

/** Hooks that run again when a shared value they name changes. */
const LISTENS = /^(useAnimatedStyle|useDerivedValue|useAnimatedReaction|useAnimatedProps)$/;

const isFunction = (node) => ts.isArrowFunction(node) || ts.isFunctionExpression(node) || ts.isFunctionDeclaration(node);

const isMarked = ({ body }) =>
  !!body &&
  ts.isBlock(body) &&
  body.statements.some(
    (each) => ts.isExpressionStatement(each) && ts.isStringLiteral(each.expression) && each.expression.text === 'worklet'
  );

/** The call a function is an argument of, on its own or as a handler in an object. */
const callOf = (node) => {
  const at = ts.isPropertyAssignment(node.parent) ? node.parent.parent : node;
  return ts.isCallExpression(at.parent) && at.parent.arguments.includes(at) ? at.parent : undefined;
};

const isAuto = (node) => {
  const callee = callOf(node)?.expression;
  if (!callee) return false;
  if (ts.isIdentifier(callee)) return AUTO.test(callee.text);
  return ts.isPropertyAccessExpression(callee) && GESTURE.test(callee.name.text) && /gesture|\bpan\b|\btap\b/i.test(callee.getText());
};

const isWorklet = (node) => isMarked(node) || isAuto(node);

const isInline = (node) => {
  const callee = callOf(node)?.expression;
  return !!callee && ts.isPropertyAccessExpression(callee) && INLINE.test(callee.name.text);
};

const isWithin = (node, outer) => {
  let at = node;
  while (at && at !== outer) at = at.parent;
  return at === outer;
};

const check = (config) => {
  const { fileNames, options } = ts.getParsedCommandLineOfConfigFile(
    config,
    {},
    { ...ts.sys, onUnRecoverableConfigFileDiagnostic: () => {} }
  );
  const program = ts.createProgram(fileNames, options);
  const checker = program.getTypeChecker();
  const found = new Set();

  /** The function of ours a name stands for, through imports and `useCallback`. */
  const functionOf = (name) => {
    const symbol = checker.getSymbolAtLocation(name);
    const from = symbol && symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
    const made = from?.valueDeclaration;
    if (!made || made.getSourceFile().isDeclarationFile) return undefined;
    if (ts.isFunctionDeclaration(made)) return made;
    if (!ts.isVariableDeclaration(made) || !made.initializer) return undefined;
    const value =
      ts.isCallExpression(made.initializer) && /useCallback$/.test(made.initializer.expression.getText())
        ? made.initializer.arguments[0]
        : made.initializer;
    return isFunction(value) ? value : undefined;
  };

  const mark = (node, what) => {
    const file = node.getSourceFile();
    const line = file.getLineAndCharacterOfPosition(node.getStart()).line + 1;
    found.add(`${path.relative(process.cwd(), file.fileName)}:${line}  ${what}`);
  };

  /** What `within` reads with `.get()` from outside itself, by name, with what the functions beside it that it calls read. */
  const readBy = (within, seen = new Set([within])) => {
    const names = [];
    const look = (node) => {
      if (ts.isPropertyAccessExpression(node) && node.name.text === 'get' && ts.isCallExpression(node.parent)) {
        let root = node.expression;
        while (ts.isPropertyAccessExpression(root)) root = root.expression;
        const made = ts.isIdentifier(root) && checker.getSymbolAtLocation(root)?.valueDeclaration;
        if (made && !isWithin(made, within)) names.push(root.text);
      }
      const called = ts.isCallExpression(node) && ts.isIdentifier(node.expression) && functionOf(node.expression);
      if (called && !seen.has(called) && !ts.isSourceFile(called.parent.parent.parent.parent)) {
        seen.add(called);
        names.push(...readBy(called, seen));
      }
      ts.forEachChild(node, look);
    };
    look(within.body);
    return names;
  };

  const listen = (node) => {
    const [run] = node.arguments;
    if (!LISTENS.test(node.expression.getText()) || !run || !isFunction(run)) return;
    const named = new Set();
    const name = (at) => {
      if (ts.isIdentifier(at)) named.add(at.text);
      ts.forEachChild(at, name);
    };
    name(run.body);
    const missed = [...new Set(readBy(run))].filter((each) => !named.has(each));
    if (missed.length) mark(node, `${node.expression.getText()} never hears of ${missed.join(', ')}`);
  };

  const visit = (node, worklet) => {
    if (ts.isCallExpression(node)) listen(node);
    const inside = !isFunction(node) || (worklet && isInline(node)) ? worklet : isWorklet(node) ? node : undefined;
    if (inside && ts.isCallExpression(node) && ts.isIdentifier(node.expression)) {
      const called = functionOf(node.expression);
      if (called && !isWorklet(called) && !isWithin(called, inside)) mark(node, `${node.expression.text}()`);
    }
    ts.forEachChild(node, (child) => visit(child, inside));
  };

  for (const file of program.getSourceFiles())
    if (!file.isDeclarationFile && !/node_modules|\.test\.|\.web\./.test(file.fileName)) visit(file, undefined);
  return [...found];
};

if (require.main === module) {
  const found = process.argv.slice(2).flatMap((config) => check(path.resolve(config)));
  if (found.length) {
    console.error(
      `Called on the UI thread without a 'worklet' directive of its own, or a style that never hears of a value it reads:\n  ${found.join('\n  ')}`
    );
    process.exit(1);
  }
}

module.exports = { check };
