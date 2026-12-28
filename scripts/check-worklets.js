// Fails on a function called on the UI thread that isn't a worklet. In a browser and in Jest there is one thread and it works; on a phone
// it closes the app. Fails too on a style that reads a shared value only inside a function of its component: Reanimated listens to what
// the style itself names, so it would never move. And on a worklet's default (`grow = WORDS`) that names something from outside it: the
// Worklets versions Expo SDK 58 and 59 install read the default before they unpack the closure, and the app closes. Write it in the body.
// And on a component's own function handed to `scheduleOnRN`, `runOnJS` or `onJS` as it is: the UI thread never lets go of it, nor of all
// the component drew. `useCalls` makes ones that let go. One made in an effect goes with its animation.
// `node scripts/check-worklets.js <tsconfig>`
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

/** Hand a function to the UI thread, to be called back on the JS thread. */
const HANDS_BACK = /^(scheduleOnRN|runOnJS|onJS)$/;
const KEEPS_ITS_CALLS = /^(use[A-Z]|[A-Z])/;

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

  /** A default's names from outside `worklet`. A global, such as `Math`, is there already. */
  const defaults = (worklet) => {
    const look = (node) => {
      if (ts.isTypeNode(node)) return;
      if (ts.isPropertyAccessExpression(node)) return look(node.expression);
      if (ts.isPropertyAssignment(node)) return look(node.initializer);
      if (ts.isIdentifier(node)) {
        const symbol = ts.isShorthandPropertyAssignment(node.parent)
          ? checker.getShorthandAssignmentValueSymbol(node.parent)
          : checker.getSymbolAtLocation(node);
        const made = symbol?.declarations?.[0];
        if (made && !isWithin(made, worklet) && !made.getSourceFile().isDeclarationFile) mark(node, `a worklet's default is ${node.text}`);
      }
      ts.forEachChild(node, look);
    };
    const each = (name) => {
      if (ts.isIdentifier(name)) return;
      for (const element of name.elements) if (ts.isBindingElement(element)) defaultOf(element);
    };
    const defaultOf = (made) => {
      if (made.initializer) look(made.initializer);
      each(made.name);
    };
    worklet.parameters.forEach(defaultOf);
  };

  /** The function a name was made in, or takes it from its caller by. */
  const homeOf = (made) => {
    let at = made.parent;
    while (at && !isFunction(at)) at = at.parent;
    return at;
  };

  const handBack = (node) => {
    const [given] = node.arguments;
    if (!HANDS_BACK.test(node.expression.getText()) || !given) return;
    const owner = ts.isPropertyAccessExpression(given) ? given.expression : given;
    const made = ts.isIdentifier(owner) ? checker.getSymbolAtLocation(owner)?.valueDeclaration : undefined;
    let named = made && homeOf(made)?.parent;
    // `memo` and `forwardRef` stand between a component and its name.
    while (named && ts.isCallExpression(named)) named = named.parent;
    if (!named || !ts.isVariableDeclaration(named) || !KEEPS_ITS_CALLS.test(named.name.getText())) return;
    let source = made;
    while (ts.isBindingElement(source) || ts.isObjectBindingPattern(source)) source = source.parent;
    const from = source.initializer?.getText() ?? '';
    // One of an object's: only where the object is seen to be made, as a prop's may well come from `useCalls`.
    if (from.startsWith('useCalls(') || (owner !== given && !/^(useMemo\(|\{)/.test(from))) return;
    mark(node, `${given.getText()} is handed over as it is, without useCalls`);
  };

  const visit = (node, worklet) => {
    if (ts.isCallExpression(node)) {
      listen(node);
      handBack(node);
    }
    if (isFunction(node) && isWorklet(node)) defaults(node);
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
      `Called on the UI thread without a 'worklet' directive of its own, a style that never hears of a value it reads, a default from outside its worklet, or a function the UI thread would never let go of:\n  ${found.join('\n  ')}`
    );
    process.exit(1);
  }
}

module.exports = { check };
