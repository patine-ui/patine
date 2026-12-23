// Writes an item's files without losing anyone's work.
const fs = require('node:fs');
const path = require('node:path');

const { Failure } = require('./errors');

/** What each file would do: `new`, `same` (whatever its line endings) or `differs`. */
const planFiles = (files) =>
  files.map(({ file, content }) => {
    if (!fs.existsSync(file))
      return {
        file,
        content,
        state: 'new',
      };
    const current = fs.readFileSync(file, 'utf8');
    const crlf = current.includes('\r\n');
    return {
      file,
      content: crlf ? content.replace(/\r?\n/g, '\r\n') : content,
      state: current.replace(/\r\n/g, '\n') === content.replace(/\r\n/g, '\n') ? 'same' : 'differs',
    };
  });

const writeFiles = (plan, show) => {
  plan.forEach(({ file, content }, at) => {
    try {
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, content);
    } catch (error) {
      const list = (part) => part.map((each) => `  ${show(each.file)}`).join('\n') || '  nothing';
      throw new Failure(
        `Couldn't write ${show(file)} (${error.code}).\nWritten:\n${list(plan.slice(0, at))}\nNot written:\n${list(plan.slice(at))}`
      );
    }
  });
};

module.exports = { planFiles, writeFiles };
