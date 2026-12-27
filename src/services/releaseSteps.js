
export const RELEASE_STEPS = [
  { id: "code-review", title: "Code review completed" },
  { id: "unit-tests", title: "Unit tests passed" },
  { id: "integration-tests", title: "Integration tests passed" },
  { id: "qa-approval", title: "QA approval received" },
  { id: "security-checks", title: "Security checks completed" },
  { id: "database-migrations", title: "Database migrations verified" },
  { id: "staging-deployment", title: "Staging deployment completed" },
  { id: "production-environment", title: "Production environment verified" },
  { id: "production-deployment", title: "Production deployment completed" },
  { id: "post-deployment", title: "Post-deployment monitoring completed" },
];

export const getReleaseStatus = (completedSteps) => {
  if (completedSteps.length === 0) return "PLANNED";

  if (completedSteps.length === RELEASE_STEPS.length) {
    return "DONE";
  }

  return "ONGOING";
};

