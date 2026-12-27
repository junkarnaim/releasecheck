
import { GraphQLError } from "graphql";
import prisma from "../services/prisma.js";
import {
  RELEASE_STEPS,
  getReleaseStatus,
} from "../services/releaseSteps.js";

const validStepIds = new Set(
  RELEASE_STEPS.map((step) => step.id)
);

const validateSteps = (completedSteps) => {
  if (!Array.isArray(completedSteps)) {
    throw new GraphQLError("Completed steps must be an array.");
  }

  if (new Set(completedSteps).size !== completedSteps.length) {
    throw new GraphQLError("Duplicate checklist steps are not allowed.");
  }

  const invalidSteps = completedSteps.filter(
    (id) => !validStepIds.has(id)
  );

  if (invalidSteps.length > 0) {
    throw new GraphQLError("One or more checklist steps are invalid.");
  }
};

const formatRelease = (release) => ({
  ...release,
  date: release.date.toISOString(),
  status: getReleaseStatus(release.completedSteps),
  steps: RELEASE_STEPS.map((step) => ({
    ...step,
    completed: release.completedSteps.includes(step.id),
  })),
  progress: Math.round(
    (release.completedSteps.length / RELEASE_STEPS.length) * 100
  ),
});

export const resolvers = {
  Query: {
    releases: async () => {
      const releases = await prisma.release.findMany({
        orderBy: { date: "asc" },
      });

      return releases.map(formatRelease);
    },

    release: async (_, { id }) => {
      const release = await prisma.release.findUnique({
        where: { id },
      });

      return release ? formatRelease(release) : null;
    },
  },

  Mutation: {
    createRelease: async (_, { name, date, additionalInfo }) => {
      if (!name.trim()) {
        throw new GraphQLError("Release name is required.");
      }

      const parsedDate = new Date(date);

      if (Number.isNaN(parsedDate.getTime())) {
        throw new GraphQLError("Please provide a valid release date.");
      }

      const release = await prisma.release.create({
        data: {
          name: name.trim(),
          date: parsedDate,
          additionalInfo: additionalInfo?.trim() || null,
          completedSteps: [],
        },
      });

      return formatRelease(release);
    },

    updateRelease: async (_, { id, completedSteps, additionalInfo }) => {
      const existing = await prisma.release.findUnique({
        where: { id },
      });

      if (!existing) {
        throw new GraphQLError("Release not found.");
      }

      if (completedSteps !== undefined) {
        validateSteps(completedSteps);
      }

      const release = await prisma.release.update({
        where: { id },
        data: {
          ...(completedSteps !== undefined && { completedSteps }),
          ...(additionalInfo !== undefined && {
            additionalInfo: additionalInfo?.trim() || null,
          }),
        },
      });

      return formatRelease(release);
    },

    deleteRelease: async (_, { id }) => {
      const existing = await prisma.release.findUnique({
        where: { id },
      });

      if (!existing) {
        return false;
      }

      await prisma.release.delete({
        where: { id },
      });

      return true;
    },
  },
};

