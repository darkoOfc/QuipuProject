import type {Reporter, TestCase, TestError, TestResult} from '@playwright/test/reporter';

function safeError(error: TestError): TestError {
  const message = error.message ?? '';
  if (/^(Error: )?PARABANK_(USERNAME|PASSWORD)_PREFIX must be at most 12 characters to leave room for the 8-character suffix\.$/.test(message)) {
    return {message};
  }
  if (/^(Error: )?(Missing secret PARABANK_[A-Z_]+\. Set it in \.env or the environment\.|No valid login\. Run registration first or set PARABANK_USERNAME and PARABANK_PASSWORD\.)$/.test(message)) {
    return {message};
  }
  const at = error.location ? ` at line ${error.location.line}` : '';
  return {message: `Test failed${at}. Details hidden to protect ParaBank data.`, location: error.location};
}

export default class PrivateReporter implements Reporter {
  onTestEnd(_test: TestCase, result: TestResult) {
    // Automatic step titles can include fill values. Keep only our named steps.
    result.steps = result.steps.filter(step => step.category === 'test.step');
    for (const step of result.steps) {
      step.steps = [];
      if (step.error) step.error = safeError(step.error);
    }
    result.errors = result.errors.map(safeError);
    result.error = result.errors[0];
    result.attachments = [];
  }
}
