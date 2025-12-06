// Google OAuth utility functions using Google Identity Services
export interface GoogleUser {
  email: string;
  name: string;
  picture?: string;
  id?: string;
}

// Get Google OAuth configuration from environment variables
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

// Declare Google Identity Services types
declare global {
  interface Window {
    google: {
      accounts: {
        id: {
          initialize: (config: any) => void;
          prompt: (callback?: (notification: any) => void) => void;
          renderButton: (element: HTMLElement, config: any) => void;
          disableAutoSelect: () => void;
        };
        oauth2?: {
          initTokenClient: (config: any) => {
            requestAccessToken: (opts?: any) => void;
          };
        };
      };
    };
  }
}

// Check if Google OAuth is configured
export const isGoogleOAuthConfigured = () => {
  return !!GOOGLE_CLIENT_ID && GOOGLE_CLIENT_ID !== 'your_google_client_id_here';
};

// Initialize Google OAuth with Google Identity Services
export const initializeGoogleAuth = () => {
  if (!isGoogleOAuthConfigured()) {
    console.warn('Google OAuth not configured. Using mock authentication.');
    return;
  }

  // Load Google Identity Services script if not already loaded
  if (!window.google) {
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    document.head.appendChild(script);

    script.onload = () => {
      console.log('Google Identity Services script loaded');
      initializeGoogleIdentity();
    };

    script.onerror = () => {
      console.error('Failed to load Google Identity Services script');
    };
  } else {
    initializeGoogleIdentity();
  }
};

const initializeGoogleIdentity = () => {
  if (!window.google?.accounts?.id) {
    console.error('Google Identity Services not loaded');
    return;
  }

  try {
    window.google.accounts.id.initialize({
      client_id: GOOGLE_CLIENT_ID,
      callback: handleCredentialResponse,
      auto_select: false,
      cancel_on_tap_outside: true,
    });

    console.log('Google Identity Services initialized with client ID:', GOOGLE_CLIENT_ID);
  } catch (error) {
    console.error('Error initializing Google Identity Services:', error);
  }
};

// Handle Google OAuth response
let googleAuthCallback: ((user: GoogleUser | null, error?: string) => void) | null = null;

const handleCredentialResponse = (response: any) => {
  try {
    // Decode JWT token
    const payload = JSON.parse(atob(response.credential.split('.')[1]));
    
    const googleUser: GoogleUser = {
      email: payload.email,
      name: payload.name,
      picture: payload.picture,
      id: payload.sub,
    };

    console.log('Google authentication successful:', googleUser);
    
    if (googleAuthCallback) {
      googleAuthCallback(googleUser);
    }
    // Dispatch a cross-window event so the app can listen and react (e.g., navigate)
    try {
      window.dispatchEvent(new CustomEvent('herday:google-login', { detail: googleUser }));
    } catch (e) {
      // ignore
    }
  } catch (error) {
    console.error('Error processing Google OAuth response:', error);
    if (googleAuthCallback) {
      googleAuthCallback(null, 'Failed to process Google authentication');
    }
  }
};

// Google OAuth popup implementation
const openGooglePopup = (): Promise<GoogleUser> => {
  return new Promise((resolve, reject) => {
    console.log('Opening Google OAuth popup (demo fallback)...');

    // If Google's oauth2 token client is available, use it to open a real popup
    if (window.google?.accounts?.oauth2?.initTokenClient) {
      try {
        const tokenClient = window.google.accounts.oauth2.initTokenClient({
          client_id: GOOGLE_CLIENT_ID,
          scope: 'openid email profile',
          callback: async (tokenResponse: any) => {
            try {
              if (!tokenResponse || !tokenResponse.access_token) {
                reject(new Error('No access token received from Google'));
                return;
              }

              const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
                headers: {
                  Authorization: `Bearer ${tokenResponse.access_token}`,
                },
              });

              if (!res.ok) {
                reject(new Error('Failed to fetch Google user info'));
                return;
              }

              const profile = await res.json();
              const googleUser: GoogleUser = {
                email: profile.email,
                name: profile.name,
                picture: profile.picture,
                id: profile.sub,
              };

              console.log('Google popup login successful:', googleUser);
              resolve(googleUser);
            } catch (err) {
              reject(err instanceof Error ? err : new Error(String(err)));
            }
          },
        });

        // Request access token which opens a popup window
        tokenClient.requestAccessToken({ prompt: 'consent' });
      } catch (err) {
        console.error('Error opening Google OAuth popup:', err);
        reject(err instanceof Error ? err : new Error(String(err)));
      }

      return;
    }

    // Fallback: demo confirmation (keeps existing behavior for non-configured/demo setups)
    const userConfirmed = window.confirm(
      'Google Login Demo\n\n' +
        'In a real application, this would open a Google OAuth popup window.\n\n' +
        'Click OK to simulate successful Google login and proceed to dashboard.\n\n' +
        'Continue with demo authentication?'
    );

    if (userConfirmed) {
      console.log('User confirmed Google login, creating mock user...');
      // Simulate successful Google login
      setTimeout(() => {
        const mockGoogleUser: GoogleUser = {
          email: 'user@gmail.com',
          name: 'Google User',
          picture: 'https://via.placeholder.com/150/4285F4/FFFFFF?text=G',
          id: 'google_user_123',
        };
        console.log('Mock Google user created:', mockGoogleUser);
        resolve(mockGoogleUser);
      }, 800);
    } else {
      console.log('User cancelled Google login');
      reject(new Error('Authentication cancelled by user'));
    }
  });
};

// Simplified Google OAuth implementation
export const signInWithGoogle = (): Promise<GoogleUser> => {
  return new Promise(async (resolve, reject) => {
    console.log('Starting Google login process...');

    if (!isGoogleOAuthConfigured()) {
      console.log('Google OAuth not configured, using mock data...');
      // Use mock data if not configured
      setTimeout(() => {
        const mockGoogleUser: GoogleUser = {
          email: 'demo@gmail.com',
          name: 'Demo User',
          picture: 'https://via.placeholder.com/150/FF69B4/FFFFFF?text=Demo',
        };
        console.log('Mock Google user created:', mockGoogleUser);
        resolve(mockGoogleUser);
      }, 500);
      return;
    }

    // If oauth2 token client is available, open a real popup and fetch profile
    if (window.google?.accounts?.oauth2?.initTokenClient) {
      try {
        const tokenClient = window.google.accounts.oauth2.initTokenClient({
          client_id: GOOGLE_CLIENT_ID,
          scope: 'openid email profile',
          callback: async (tokenResponse: any) => {
            try {
              if (!tokenResponse || !tokenResponse.access_token) {
                reject(new Error('No access token received from Google'));
                return;
              }

              const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
                headers: {
                  Authorization: `Bearer ${tokenResponse.access_token}`,
                },
              });

              if (!res.ok) {
                reject(new Error('Failed to fetch Google user info'));
                return;
              }

              const profile = await res.json();
              const googleUser: GoogleUser = {
                email: profile.email,
                name: profile.name,
                picture: profile.picture,
                id: profile.sub,
              };

              resolve(googleUser);
            } catch (err) {
              reject(err instanceof Error ? err : new Error(String(err)));
            }
          },
        });

        // Request access token which opens a popup window
        tokenClient.requestAccessToken({ prompt: 'consent' });
      } catch (err) {
        reject(err instanceof Error ? err : new Error(String(err)));
      }

      return;
    }

    // Fallback to the demo popup if oauth2 token client not available
    try {
      const user = await openGooglePopup();
      resolve(user);
    } catch (err) {
      reject(err instanceof Error ? err : new Error(String(err)));
    }
  });
};

// Render Google Sign-In button
export const renderGoogleButton = (element: HTMLElement) => {
  if (!isGoogleOAuthConfigured() || !window.google?.accounts?.id) {
    return;
  }

  window.google.accounts.id.renderButton(element, {
    theme: 'outline',
    size: 'large',
    type: 'standard',
    shape: 'rectangular',
    text: 'continue_with',
    width: '100%',
  });
};

// Real Google OAuth implementation (commented out for demo)
/*
import { OAuth2Client } from 'google-auth-library';

const client = new OAuth2Client(
  process.env.REACT_APP_GOOGLE_CLIENT_ID,
  process.env.REACT_APP_GOOGLE_CLIENT_SECRET,
  'postmessage'
);

export const signInWithGoogle = async (): Promise<GoogleUser> => {
  try {
    const { tokens } = await client.getToken(code);
    client.setCredentials(tokens);
    
    const response = await client.request({
      url: 'https://www.googleapis.com/oauth2/v2/userinfo',
    });
    
    const googleUser = response.data as any;
    return {
      email: googleUser.email,
      name: googleUser.name,
      picture: googleUser.picture,
    };
  } catch (error) {
    throw new Error('Google authentication failed');
  }
};
*/
