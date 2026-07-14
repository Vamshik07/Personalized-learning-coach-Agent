// Mock authentication for development when Clerk is not configured
export const mockUser = {
  id: 'dev_user_123',
  emailAddresses: [{ emailAddress: 'dev@example.com' }],
  firstName: 'Dev',
  lastName: 'User',
  primaryEmailAddressId: 'email_123',
  fullName: 'Dev User',
};

export const mockAuth = {
  userId: 'dev_user_123',
  sessionId: 'dev_session_123',
  getToken: async () => 'dev_token',
};
