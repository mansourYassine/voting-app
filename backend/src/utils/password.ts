import { randomBytes, scrypt } from 'node:crypto';

const SALT_BYTES = 16;
const KEY_BYTES = 64;

/**
 * Hashes a password with scrypt using a random salt.
 * Stored format: `scrypt:<salt-hex>:<derived-key-hex>`.
 */
export function hashPassword(password: string): Promise<string> {
    const salt = randomBytes(SALT_BYTES).toString('hex');

    return new Promise((resolve, reject) => {
        scrypt(password, salt, KEY_BYTES, (error, derivedKey) => {
            if (error) {
                reject(error);
                return;
            }

            resolve(`scrypt:${salt}:${derivedKey.toString('hex')}`);
        });
    });
}
