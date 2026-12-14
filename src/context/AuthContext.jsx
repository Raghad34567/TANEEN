
import { useState, useEffect } from 'react';
import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    updateProfile,
    updatePassword,
    EmailAuthProvider,
    reauthenticateWithCredential,
    setPersistence,
    browserLocalPersistence,
    browserSessionPersistence
} from 'firebase/auth';

import { auth } from '../services/firebase.js';
import { AuthContext } from './authContext.js';

// Get user information
function getUserData(firebaseUser) {
    if (!firebaseUser) {
        return null;
    }

    return {
        uid: firebaseUser.uid,
        name: firebaseUser.displayName,
        email: firebaseUser.email
    };
}

// Get a clear error message
function getErrorMessage(error) {
    switch (error.code) {
        case 'auth/email-already-in-use':
            return 'البريد الإلكتروني مستخدم بالفعل.';

        case 'auth/invalid-email':
            return 'البريد الإلكتروني غير صحيح.';

        case 'auth/weak-password':
        case 'auth/password-does-not-meet-requirements':
            return 'كلمة المرور ضعيفة.';

        case 'auth/invalid-credential':
        case 'auth/user-not-found':
        case 'auth/wrong-password':
            return 'البريد الإلكتروني أو كلمة المرور غير صحيحة.';

        case 'auth/network-request-failed':
            return 'تحقق من اتصالك بالإنترنت.';

        case 'auth/too-many-requests':
            return 'محاولات كثيرة، حاول مرة أخرى لاحقًا.';

        case 'auth/requires-recent-login':
            return 'يرجى تسجيل الدخول مرة أخرى.';

        default:
            return 'حدث خطأ، حاول مرة أخرى.';
    }
}

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Check the current authentication state
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
            setUser(getUserData(firebaseUser));
            setLoading(false);
        });

        return unsubscribe;
    }, []);

    // Create a new account
    async function register(name, email, password) {
        try {
            await setPersistence(auth, browserLocalPersistence);

            const result = await createUserWithEmailAndPassword(
                auth,
                email,
                password
            );

            await updateProfile(result.user, {
                displayName: name
            });

            setUser(getUserData(result.user));

            return null;
        } catch (error) {
            console.error('Registration error:', error.code);
            return getErrorMessage(error);
        }
    }

    // Sign in with email and password
    async function login(email, password, remember) {
        try {
            await setPersistence(
                auth,
                remember
                    ? browserLocalPersistence
                    : browserSessionPersistence
            );

            const result = await signInWithEmailAndPassword(
                auth,
                email,
                password
            );

            setUser(getUserData(result.user));

            return null;
        } catch (error) {
            console.error('Login error:', error.code);
            return getErrorMessage(error);
        }
    }

    // Sign out the current user
    async function logout() {
        await signOut(auth);
        setUser(null);
    }

    // Update the user's name
    async function updateName(name) {
        const currentUser = auth.currentUser;
        const newName = name.trim();

        if (!currentUser) {
            return 'يرجى تسجيل الدخول أولًا.';
        }

        if (newName.length < 2) {
            return 'أدخل اسمًا صحيحًا.';
        }

        try {
            await updateProfile(currentUser, {
                displayName: newName
            });

            setUser(getUserData(currentUser));

            return null;
        } catch (error) {
            return getErrorMessage(error);
        }
    }

    // Change the user's password
    async function changePassword(currentPassword, newPassword) {
        const currentUser = auth.currentUser;

        if (!currentUser) {
            return 'يرجى تسجيل الدخول أولًا.';
        }

        if (newPassword.length < 6) {
            return 'يجب أن تتكون كلمة المرور من ٦ أحرف على الأقل.';
        }

        try {
            // Verify the current password
            const credential = EmailAuthProvider.credential(
                currentUser.email,
                currentPassword
            );

            await reauthenticateWithCredential(
                currentUser,
                credential
            );

            // Save the new password
            await updatePassword(currentUser, newPassword);

            return null;
        } catch (error) {
            return getErrorMessage(error);
        }
    }

    // Share authentication data
    const value = {
        user,
        loading,
        register,
        login,
        logout,
        updateName,
        changePassword
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}
