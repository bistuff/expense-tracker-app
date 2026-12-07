function handleSignUp(e) {
    if (e) e.preventDefault();

    const usernameOrEmail = elements.authEmail ? elements.authEmail.value.trim() : '';
    const password = elements.authPassword ? elements.authPassword.value : '';

    const { user, error } = registerLocalUser(usernameOrEmail, password);
    if (error) {
        showToast(elements.toastContainer, error);
        return;
    }

    if (elements.authPassword) {
        elements.authPassword.value = '';
    }
    setAuthenticatedUI(user);
    showToast(elements.toastContainer, 'Ο τοπικός λογαριασμός δημιουργήθηκε.');
}
