/**
 * Authentik API Client for headless authentication
 *
 * Uses Authentik's Flow Executor API for proper headless authentication.
 * This handles multi-stage authentication flows (identification -> password).
 */

export type AuthentikUser = {
  pk: number;
  username: string;
  name: string;
  email: string;
  is_active: boolean;
};

export type AuthenticateResult = {
  success: boolean;
  user?: AuthentikUser;
  error?: string;
};

export type CreateUserResult = {
  success: boolean;
  user?: AuthentikUser;
  error?: string;
};

export type PasswordResetResult = {
  success: boolean;
  error?: string;
};

// Extract base URL from issuer (remove /application/o/junea/)
function getAuthentikBaseUrl(): string {
  const issuer = process.env.AUTH_AUTHENTIK_ISSUER || '';
  const match = issuer.match(/^(https?:\/\/[^/]+)/);
  return match ? match[1] : 'http://localhost:9000';
}

// Timeout for individual fetch requests (10 seconds)
const FETCH_TIMEOUT_MS = 10000;

/**
 * Fetch with timeout using AbortController
 */
function fetchWithTimeout(
  url: string,
  options: RequestInit = {},
  timeoutMs: number = FETCH_TIMEOUT_MS
): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  return fetch(url, {
    ...options,
    signal: controller.signal,
  }).finally(() => clearTimeout(timeoutId));
}

const AUTHENTIK_BASE_URL = getAuthentikBaseUrl();
const AUTH_FLOW_SLUG = process.env.AUTH_AUTHENTIK_FLOW_SLUG || 'default-authentication-flow';

type FlowChallenge = {
  component: string;
  flow_info?: {
    title: string;
    background: string;
    cancel_url: string;
    layout: string;
  };
  pending_user?: string;
  pending_user_avatar?: string;
  response_errors?: Record<string, Array<{ code: string; string: string }>>;
  [key: string]: unknown;
};

/**
 * Authenticate user using Authentik's Flow Executor API
 * This handles the multi-stage authentication flow properly
 */
export async function authenticateUser(
  email: string,
  password: string
): Promise<AuthenticateResult> {
  try {
    // We need to maintain cookies between requests for session state
    let cookies: string[] = [];

    // Step 1: Initiate the authentication flow
    const initResponse = await fetchWithTimeout(
      `${AUTHENTIK_BASE_URL}/api/v3/flows/executor/${AUTH_FLOW_SLUG}/`,
      {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        },
      }
    );

    if (!initResponse.ok) {
      console.error('Flow init failed:', initResponse.status);
      return { success: false, error: 'Authentication failed' };
    }

    // Collect cookies from the response
    const setCookies = initResponse.headers.getSetCookie?.() || [];
    cookies = setCookies.map(c => c.split(';')[0]);

    const initData: FlowChallenge = await initResponse.json();

    // Step 2: Handle identification stage (submit username/email)
    if (initData.component === 'ak-stage-identification') {
      const identResponse = await fetchWithTimeout(
        `${AUTHENTIK_BASE_URL}/api/v3/flows/executor/${AUTH_FLOW_SLUG}/`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'Cookie': cookies.join('; '),
          },
          body: JSON.stringify({
            uid_field: email,
          }),
        }
      );

      if (!identResponse.ok) {
        const errorData = await identResponse.json().catch(() => ({}));
        if (errorData.response_errors) {
          return { success: false, error: 'Invalid credentials' };
        }
        return { success: false, error: 'Authentication failed' };
      }

      // Update cookies
      const newCookies = identResponse.headers.getSetCookie?.() || [];
      if (newCookies.length > 0) {
        cookies = newCookies.map(c => c.split(';')[0]);
      }

      const identData: FlowChallenge = await identResponse.json();

      // Step 3: Handle password stage
      if (identData.component === 'ak-stage-password') {
        const passwordResponse = await fetchWithTimeout(
          `${AUTHENTIK_BASE_URL}/api/v3/flows/executor/${AUTH_FLOW_SLUG}/`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json',
              'Cookie': cookies.join('; '),
            },
            body: JSON.stringify({
              password: password,
            }),
          }
        );

        if (!passwordResponse.ok) {
          const errorData = await passwordResponse.json().catch(() => ({}));
          if (errorData.response_errors) {
            return { success: false, error: 'Invalid credentials' };
          }
          return { success: false, error: 'Authentication failed' };
        }

        const passwordData: FlowChallenge = await passwordResponse.json();

        // Check for success (redirect component)
        if (passwordData.component === 'xak-flow-redirect') {
          // Authentication successful - now get user info
          const userInfo = await getUserByEmail(email);
          if (userInfo) {
            return { success: true, user: userInfo };
          }
          // Fallback if we can't get user info
          return {
            success: true,
            user: {
              pk: 0,
              username: email,
              name: email.split('@')[0],
              email: email,
              is_active: true,
            },
          };
        }

        // Check for access denied
        if (passwordData.component === 'ak-stage-access-denied') {
          return { success: false, error: 'Invalid credentials' };
        }

        // Check for errors in response
        if (passwordData.response_errors) {
          return { success: false, error: 'Invalid credentials' };
        }
      }
    }

    return { success: false, error: 'Authentication failed' };
  } catch (error) {
    // Check for timeout/abort errors
    if (error instanceof Error && error.name === 'AbortError') {
      console.error('Authentication timeout - Authentik is not responding');
      return { success: false, error: 'Authentication service timeout' };
    }
    console.error('Authentication error:', error);
    return { success: false, error: 'Authentication failed' };
  }
}

/**
 * Get user info by email using the admin API
 */
export async function getUserByEmail(email: string): Promise<AuthentikUser | null> {
  const token = process.env.AUTH_AUTHENTIK_API_TOKEN;
  if (!token) {
    return null;
  }

  try {
    const response = await fetchWithTimeout(
      `${AUTHENTIK_BASE_URL}/api/v3/core/users/?search=${encodeURIComponent(email)}`,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
        },
      }
    );

    if (!response.ok) {
      return null;
    }

    const data = await response.json();
    const users = data.results || [];
    const user = users.find(
      (u: AuthentikUser) => u.email.toLowerCase() === email.toLowerCase()
    );

    return user || null;
  } catch {
    return null;
  }
}

async function authentikFetch(
  endpoint: string,
  options: RequestInit = {}
): Promise<Response> {
  const token = process.env.AUTH_AUTHENTIK_API_TOKEN;

  if (!token) {
    throw new Error('AUTH_AUTHENTIK_API_TOKEN is not configured');
  }

  const url = `${AUTHENTIK_BASE_URL}/api/v3${endpoint}`;

  return fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
      ...options.headers,
    },
  });
}

/**
 * Create a new user in Authentik
 */
export async function createUser(data: {
  email: string;
  password: string;
}): Promise<CreateUserResult> {
  try {
    // Create user via API
    const response = await authentikFetch('/core/users/', {
      method: 'POST',
      body: JSON.stringify({
        username: data.email,
        email: data.email,
        name: data.email.split('@')[0],
        is_active: false,
        groups: [],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Authentik createUser failed:', {
        status: response.status,
        statusText: response.statusText,
        body: errorText.substring(0, 500),
      });

      // Try to parse as JSON for specific error handling
      let error: Record<string, unknown> = {};
      try {
        error = JSON.parse(errorText);
      } catch {
        // Not JSON, likely HTML error page
      }

      if (response.status === 400) {
        if (error.username || error.email) {
          return { success: false, error: 'Email already registered' };
        }
        return { success: false, error: (error.detail as string) || 'Registration failed' };
      }

      if (response.status === 403) {
        console.error('Authentik API token may be invalid or missing permissions');
        return { success: false, error: 'Registration service unavailable' };
      }

      return { success: false, error: 'Registration failed' };
    }

    const user = await response.json();

    // Set the user's password
    const passwordResponse = await authentikFetch(
      `/core/users/${user.pk}/set_password/`,
      {
        method: 'POST',
        body: JSON.stringify({
          password: data.password,
        }),
      }
    );

    if (!passwordResponse.ok) {
      const pwdErrorText = await passwordResponse.text();
      console.error('Authentik setPassword failed:', {
        status: passwordResponse.status,
        body: pwdErrorText.substring(0, 500),
      });
      // Rollback: delete the user if password setting fails
      await authentikFetch(`/core/users/${user.pk}/`, {
        method: 'DELETE',
      });
      return { success: false, error: 'Failed to set password' };
    }

    return {
      success: true,
      user: {
        pk: user.pk,
        username: user.username,
        name: user.name,
        email: user.email,
        is_active: user.is_active,
      },
    };
  } catch (error) {
    console.error('User creation error:', error);
    return { success: false, error: 'Registration failed' };
  }
}

/**
 * Initiate password reset - sends email via Authentik
 */
export async function initiatePasswordReset(
  email: string
): Promise<PasswordResetResult> {
  try {
    const user = await getUserByEmail(email);

    if (!user) {
      // Return success anyway to prevent email enumeration
      return { success: true };
    }

    // Trigger recovery email via Authentik
    await authentikFetch(
      `/core/users/${user.pk}/recovery_email/`,
      {
        method: 'POST',
        body: JSON.stringify({
          email_stage: 'default-recovery-email',
        }),
      }
    );

    return { success: true };
  } catch (error) {
    console.error('Password reset initiation error:', error);
    return { success: true }; // Return success to prevent email enumeration
  }
}

/**
 * Update a user's password
 */
export async function setUserPassword(pk: number, password: string): Promise<{ success: boolean }> {
  try {
    const response = await authentikFetch(`/core/users/${pk}/set_password/`, {
      method: 'POST',
      body: JSON.stringify({ password }),
    });
    return { success: response.ok };
  } catch {
    return { success: false };
  }
}

/**
 * Activate a user account (set is_active to true)
 */
export async function activateUser(pk: number): Promise<{ success: boolean; error?: string }> {
  try {
    const response = await authentikFetch(`/core/users/${pk}/`, {
      method: 'PATCH',
      body: JSON.stringify({ is_active: true }),
    });

    if (!response.ok) {
      console.error('Authentik activateUser failed:', response.status);
      return { success: false, error: 'Failed to activate account' };
    }

    return { success: true };
  } catch (error) {
    console.error('User activation error:', error);
    return { success: false, error: 'Failed to activate account' };
  }
}

/**
 * Get user info by PK using the admin API
 */
export async function getUserByPk(pk: number): Promise<AuthentikUser | null> {
  try {
    const response = await authentikFetch(`/core/users/${pk}/`);

    if (!response.ok) {
      return null;
    }

    const user = await response.json();
    return {
      pk: user.pk,
      username: user.username,
      name: user.name,
      email: user.email,
      is_active: user.is_active,
    };
  } catch {
    return null;
  }
}

/**
 * Complete password reset with token
 */
export async function resetPassword(
  _token: string,
  _newPassword: string
): Promise<PasswordResetResult> {
  // Password reset via token requires Authentik's recovery flow
  // Users should use the link from the recovery email which goes through Authentik
  return {
    success: false,
    error: 'Please use the link from your recovery email.',
  };
}
