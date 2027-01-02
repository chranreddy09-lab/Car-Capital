export function validateAdminUsername(username: string): string | null {
  const trimmed = username.trim();
  if (trimmed.length < 4 || trimmed.length > 40) {
    return 'Username must be between 4 and 40 characters.';
  }
  if (!/^[a-zA-Z0-9._-]+$/.test(trimmed)) {
    return 'Username may only contain letters, numbers, dots, underscores, or hyphens.';
  }
  return null;
}

export function validateAdminPassword(password: string): string | null {
  if (password.length < 6) {
    return 'Password must be at least 6 characters long.';
  }
  if (password.length > 128) {
    return 'Password must be 128 characters or fewer.';
  }
  return null;
}

export function validateAdminSetupForm(
  username: string,
  password: string,
  confirmPassword: string
): string | null {
  const userErr = validateAdminUsername(username);
  if (userErr) return userErr;
  const passErr = validateAdminPassword(password);
  if (passErr) return passErr;
  if (password !== confirmPassword) {
    return 'Passwords do not match.';
  }
  return null;
}
