
import { gql } from "@apollo/client";

export const GET_RELEASES = gql`
  query GetReleases {
    releases {
      id
      name
      date
      status
      additionalInfo
      completedSteps
      progress
      steps {
        id
        title
        completed
      }
    }
  }
`;

export const CREATE_RELEASE = gql`
  mutation CreateRelease(
    $name: String!
    $date: String!
    $additionalInfo: String
  ) {
    createRelease(
      name: $name
      date: $date
      additionalInfo: $additionalInfo
    ) {
      id
      name
      date
      status
      additionalInfo
      completedSteps
      progress
      steps {
        id
        title
        completed
      }
    }
  }
`;

export const UPDATE_RELEASE = gql`
  mutation UpdateRelease(
    $id: ID!
    $completedSteps: [String!]
    $additionalInfo: String
  ) {
    updateRelease(
      id: $id
      completedSteps: $completedSteps
      additionalInfo: $additionalInfo
    ) {
      id
      name
      date
      status
      additionalInfo
      completedSteps
      progress
      steps {
        id
        title
        completed
      }
    }
  }
`;

export const DELETE_RELEASE = gql`
  mutation DeleteRelease($id: ID!) {
    deleteRelease(id: $id)
  }
`;

