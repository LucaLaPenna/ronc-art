// Only enable public indexing after the launch gates have been verified.
export const release = {
  publicSite: import.meta.env.PUBLIC_RELEASE_MODE === 'production',
  enquiries: import.meta.env.PUBLIC_ENQUIRIES_ENABLED === 'true',
};
