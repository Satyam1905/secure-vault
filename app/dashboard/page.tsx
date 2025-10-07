'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useSession } from '@/lib/SessionProvider';
import { encryptData, decryptData } from '@/lib/crypto';

// Dummy type for vault items
interface VaultItem {
  _id: string;
  encryptedTitle: string;
  encryptedUsername: string;
  encryptedPassword: string;
  encryptedUrl: string;
  encryptedNotes: string;
}

// Decrypted version for UI state
interface DecryptedVaultItem {
  _id: string;
  title: string;
  username: string;
  password: string;
  url: string;
  notes: string;
}


const DashboardPage = () => {
  const { token, encryptionKey, logout } = useSession();
  const [items, setItems] = useState<VaultItem[]>([]);
  const [decryptedTitles, setDecryptedTitles] = useState<{[key: string]: string}>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // You would expand this to a full form for adding/editing items
  const [newItemTitle, setNewItemTitle] = useState('');


  const fetchItems = useCallback(async () => {
    if (!token) return;
    try {
      setIsLoading(true);
      const response = await fetch('/api/vault/items', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) throw new Error('Failed to fetch items');
      const data: VaultItem[] = await response.json();
      setItems(data);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);
  
  // Decrypt titles for display whenever items or the key changes
  useEffect(() => {
    if (items.length > 0 && encryptionKey) {
      const titles: {[key: string]: string} = {};
      items.forEach(item => {
        titles[item._id] = decryptData(item.encryptedTitle, encryptionKey);
      });
      setDecryptedTitles(titles);
    }
  }, [items, encryptionKey]);
  
  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!encryptionKey || !token || !newItemTitle) return;

    // In a real app, you'd get all fields from a form
    const newItem = {
      encryptedTitle: encryptData(newItemTitle, encryptionKey),
      encryptedUsername: encryptData("sample_user", encryptionKey),
      encryptedPassword: encryptData("sample_password_123", encryptionKey),
      encryptedUrl: encryptData("https://example.com", encryptionKey),
      encryptedNotes: encryptData("These are some notes.", encryptionKey),
    };

    try {
        const response = await fetch('/api/vault/items', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(newItem)
        });
        if (!response.ok) throw new Error('Failed to add item');
        setNewItemTitle('');
        fetchItems(); // Refresh list
    } catch (err) {
        setError((err as Error).message);
    }
  };
  
  const handleDeleteItem = async (itemId: string) => {
    if (!token) return;
    try {
        const response = await fetch(`/api/vault/items/${itemId}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!response.ok) throw new Error('Failed to delete item');
        fetchItems(); // Refresh list
    } catch (err) {
        setError((err as Error).message);
    }
  };


  if (!token || !encryptionKey) {
    // You'd typically have a router redirecting to /login
    return <div className="p-8">Please log in to view your vault.</div>;
  }
  
  if (isLoading) return <div className="p-8">Loading your secure vault...</div>;
  if (error) return <div className="p-8 text-red-500">Error: {error}</div>;

  return (
    <div className="container mx-auto p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">My Vault</h1>
        <button onClick={logout} className="px-4 py-2 font-semibold text-white bg-red-600 rounded-md hover:bg-red-700">Logout</button>
      </div>

      {/* Add Item Form */}
      <form onSubmit={handleAddItem} className="mb-8 p-4 bg-white rounded shadow">
        <h2 className="text-xl mb-2">Add New Item</h2>
        <div className="flex gap-2">
            <input 
                type="text" 
                value={newItemTitle}
                onChange={e => setNewItemTitle(e.target.value)}
                placeholder="Enter item title (e.g., Google)"
                className="flex-grow p-2 border rounded"
            />
            <button type="submit" className="px-4 py-2 font-semibold text-white bg-blue-600 rounded hover:bg-blue-700">Add Item</button>
        </div>
      </form>


      {/* Vault Items List */}
      <div className="bg-white rounded shadow">
        <ul className="divide-y divide-gray-200">
            {items.length > 0 ? items.map(item => (
                <li key={item._id} className="p-4 flex justify-between items-center">
                    <span className="font-semibold">{decryptedTitles[item._id] || 'Decrypting...'}</span>
                    <button onClick={() => handleDeleteItem(item._id)} className="text-sm text-red-500 hover:underline">
                        Delete
                    </button>
                </li>
            )) : (
                <li className="p-4 text-center text-gray-500">Your vault is empty.</li>
            )}
        </ul>
      </div>
    </div>
  );
};

export default DashboardPage;
