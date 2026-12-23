/** Something went wrong and the message says what to do about it: exit code 1. */
class Failure extends Error {
  code = 1;
}

/** The command itself is wrong or lacks a flag: exit code 2. */
class UsageError extends Failure {
  code = 2;
}

module.exports = { Failure, UsageError };
