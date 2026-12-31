// The old test registered non-deliverable addresses. Use the local-only security
// harness instead; it never contacts an email provider.
console.error('This pre-verification test is retired. Use tests/auth-hardening.cjs without an email provider configured.');
process.exitCode = 1;
