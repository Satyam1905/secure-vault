import CryptoJS from "crypto-js";

export function deriveKey(password:string, salt:string): string {
    const key = CryptoJS.PBKDF2(password, salt, {
        keySize: 256/32,
        iterations: 100000
    });
    return key.toString(CryptoJS.enc.Hex);
}

export function encryptData(data: string, key: string): string {
    const iv = CryptoJS.lib.WordArray.random(16);
    const encrypted = CryptoJS.AES.encrypt(data, CryptoJS.enc.Hex.parse(key), {
        iv: iv,
        padding: CryptoJS.pad.Pkcs7,
        mode: CryptoJS.mode.CBC
    });

  return iv.toString(CryptoJS.enc.Hex) + ':' + encrypted.toString();
}

export function decryptData(encryptedData: string, key:string): string {
  try {
    const parts = encryptedData.split(':');
    const iv = CryptoJS.enc.Hex.parse(parts[0]);
    const ciphertext = parts[1];

    const decrypted = CryptoJS.AES.decrypt(ciphertext, CryptoJS.enc.Hex.parse(key), {
      iv: iv,
      padding: CryptoJS.pad.Pkcs7,
      mode: CryptoJS.mode.CBC
    });
    
    return decrypted.toString(CryptoJS.enc.Utf8);
  } catch (e) {
    console.error("Decryption failed", e);
    return "";
  }
}