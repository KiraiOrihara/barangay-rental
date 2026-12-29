const navigation = document.querySelector('nav');
const loginLink = navigation.querySelector('a[href="login.html"]');

const showSignedInUser = (user) => {
  loginLink.hidden = true;

  const account = document.createElement('span');
  account.textContent = `Signed in as ${user.fullName}`;
  account.className = 'account-status profile-chip';

  const logoutButton = document.createElement('button');
  logoutButton.type = 'button';
  logoutButton.className = 'logout-button';
  logoutButton.textContent = 'Log out';
  logoutButton.addEventListener('click', async () => {
    logoutButton.disabled = true;
    try {
      const response = await fetch('/api/auth/logout', { method: 'POST' });
      if (!response.ok) {
        throw new Error(`Log out failed (HTTP ${response.status}).`);
      }
      window.location.assign('login.html');
    } catch (error) {
      if (!(error instanceof Error)) throw error;
      logoutButton.disabled = false;
      account.textContent = error.message;
    }
  });

  navigation.append(account, logoutButton);
};

const loadAccountStatus = async () => {
  try {
    const response = await fetch('/api/auth/me');
    if (!response.ok) {
      throw new Error(`Could not check sign-in status (HTTP ${response.status}).`);
    }

    const { user } = await response.json();
    if (user) showSignedInUser(user);
  } catch (error) {
    if (!(error instanceof Error)) throw error;
    const message = document.createElement('span');
    message.className = 'error';
    message.setAttribute('role', 'alert');
    message.textContent = error.message;
    navigation.append(message);
  }
};

loadAccountStatus();
