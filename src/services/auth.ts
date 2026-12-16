import { pb } from './pocketbase.js';
import type { RecordAuthResponse, RecordModel } from 'pocketbase';

async function register(
    email: string,
    password: string,
    passwordConfirm: string
): Promise<RecordAuthResponse<RecordModel>> {
    try {
        await pb.collection('users').create({
            email,
            password,
            passwordConfirm,
        });
        return await pb.collection('users').authWithPassword(email, password);
    } catch (err) {
        console.error('PocketBase register error:', err);
        throw err;
    }
}

async function login(
    email: string,
    password: string
): Promise<RecordAuthResponse<RecordModel>> {
    try {
        return await pb.collection('users').authWithPassword(email, password);
    } catch (err) {
        console.error('PocketBase login error:', err);
        throw err;
    }
}

function logout(): void {
    pb.authStore.clear();
}

function isAuthenticated(): boolean {
    return pb.authStore.isValid;
}

function getAuth(): RecordModel | null {
    return pb.authStore.record;
}

export { register, login, logout, isAuthenticated, getAuth };