import CryptoJS from "crypto-js";

// Generate a salt for PBKDF2
const generateSalt = () => {
  return CryptoJS.lib.WordArray.random(128 / 8).toString();
};

// Derive key from password using PBKDF2
const deriveKey = (password, salt) => {
  const key = CryptoJS.PBKDF2(password, salt, {
    keySize: 256 / 32,
    iterations: 10000
  });
  return key;
};

// Store salt with encrypted data (salt:encryptedData)
export const encryptData = (data, password) => {
  if (!password) {
    throw new Error("Password is required for encryption");
  }
  
  const salt = generateSalt();
  const key = deriveKey(password, salt);
  
  const encrypted = CryptoJS.AES.encrypt(JSON.stringify(data), key).toString();
  return salt + ':' + encrypted;
};

export const decryptData = (cipherText, password) => {
  if (!password) {
    throw new Error("Password is required for decryption");
  }
  
  try {
    const parts = cipherText.split(':');
    if (parts.length !== 2) {
      throw new Error("Invalid encrypted data format");
    }
    
    const salt = parts[0];
    const encrypted = parts[1];
    const key = deriveKey(password, salt);
    
    const bytes = CryptoJS.AES.decrypt(encrypted, key);
    const decrypted = bytes.toString(CryptoJS.enc.Utf8);
    
    if (!decrypted) {
      throw new Error("Wrong password or corrupted data");
    }
    
    return JSON.parse(decrypted);
  } catch (error) {
    if (error.message === "Wrong password or corrupted data") {
      throw error;
    }
    throw new Error("Wrong password or corrupted data");
  }
};

// Check if data is already encrypted (has the salt:encrypted format)
export const isEncrypted = (data) => {
  if (!data || typeof data !== 'string') return false;
  return data.includes(':') && data.split(':').length === 2;
};

