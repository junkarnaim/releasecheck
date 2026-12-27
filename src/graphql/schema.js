
export const typeDefs = `#graphql

  enum ReleaseStatus {
    PLANNED
    ONGOING
    DONE
  }

  type ReleaseStep {
    id: ID!
    title: String!
    completed: Boolean!
  }

  type Release {
    id: ID!
    name: String!
    date: String!
    status: ReleaseStatus!
    additionalInfo: String
    completedSteps: [String!]!
    steps: [ReleaseStep!]!
    progress: Int!
  }

  type Query {
    releases: [Release!]!
    release(id: ID!): Release
  }

  type Mutation {
    createRelease(
      name: String!
      date: String!
      additionalInfo: String
    ): Release!

    updateRelease(
      id: ID!
      completedSteps: [String!]
      additionalInfo: String
    ): Release!

    deleteRelease(id: ID!): Boolean!
  }
`;

