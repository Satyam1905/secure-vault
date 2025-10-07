'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useSession } from '@/lib/SessionProvider';
import { encryptData, decryptData } from '@/lib/crypto';
import PasswordGenerator from '@/components/PasswordGenerator'; // Assuming you put it here

// Define the structure of a decrypted item
interface DecryptedItem {
    _id: string;
    title: string;
    username: string;
    password: string;
    url: string;
    notes: string;
}

export default function VaultPage() {
    const { token, encryptionKey, logout } = useSession();
    const [items, setItems] = useState<DecryptedItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Form state
    const [currentItem, setCurrentItem] = useState<Partial<DecryptedItem>>({});
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);

    const fetchItems = useCallback(async () => {
        if (!token || !encryptionKey) return;
        setIsLoading(true);
        try {
            const res = await fetch('/api/vault', {
                headers: { 'Authorization': `Bearer ${token}` },
            });
            if (!res.ok) throw new Error('Failed to fetch vault items.');

            const encryptedItems = await res.json();
            
            // Decrypt each item
            const decryptedItems = encryptedItems.map((item: any) => ({
                _id: item._id,
                title: decryptData(item.encryptedTitle, encryptionKey),
                username: decryptData(item.encryptedUsername, encryptionKey),
                password: decryptData(item.encryptedPassword, encryptionKey),
                url: decryptData(item.encryptedUrl, encryptionKey),
                notes: decryptData(item.encryptedNotes, encryptionKey),
            }));
            setItems(decryptedItems);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    }, [token, encryptionKey]);

    useEffect(() => {
        fetchItems();
    }, [fetchItems]);

    const handleFormSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!encryptionKey || !token) return;

        // Encrypt data before sending
        const encryptedPayload = {
            encryptedTitle: encryptData(currentItem.title || '', encryptionKey),
            encryptedUsername: encryptData(currentItem.username || '', encryptionKey),
            encryptedPassword: encryptData(currentItem.password || '', encryptionKey),
            encryptedUrl: encryptData(currentItem.url || '', encryptionKey),
            encryptedNotes: encryptData(currentItem.notes || '', encryptionKey),
        };

        const url = isEditing ? `/api/vault/${currentItem._id}` : '/api/vault';
        const method = isEditing ? 'PUT' : 'POST';

        try {
            const res = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(encryptedPayload)
            });

            if (res.ok) {
                closeModal();
                fetchItems(); // Refresh the list
            } else {
                const data = await res.json();
                setError(data.message || 'Failed to save item.');
            }
        } catch (err) {
            setError('An error occurred.');
        }
    };

    const handleDelete = async (id: string) => {
        if (!token || !confirm('Are you sure you want to delete this item?')) return;
        
        try {
            const res = await fetch(`/api/vault/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (res.ok) {
                fetchItems(); // Refresh
            } else {
                 setError('Failed to delete item.');
            }
        } catch (err) {
            setError('An error occurred.');
        }
    };
    
    const openModalForNew = () => {
        setIsEditing(false);
        setCurrentItem({});
        setIsModalOpen(true);
    };

    const openModalForEdit = (item: DecryptedItem) => {
        setIsEditing(true);
        setCurrentItem(item);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
    };

    if (isLoading) return <p className="text-center mt-10">Loading your vault...</p>;
    if (error) return <p className="text-center mt-10 text-red-500">{error}</p>;

    return (
        <div className="container mx-auto p-4">
            <header className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold">My Vault</h1>
                <button onClick={logout} className="px-4 py-2 text-white bg-red-600 rounded-md hover:bg-red-700">Logout</button>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="md:col-span-2">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-2xl font-semibold">Saved Items ({items.length})</h2>
                         <button onClick={openModalForNew} className="px-4 py-2 text-white bg-blue-600 rounded-md hover:bg-blue-700">
                           + Add New Item
                        </button>
                    </div>
                    <div className="space-y-4">
                        {items.length > 0 ? items.map(item => (
                            <div key={item._id} className="p-4 bg-white rounded-lg shadow">
                                <h3 className="font-bold text-lg">{item.title}</h3>
                                <p className="text-gray-600">{item.username}</p>
                                <div className="mt-2 space-x-2">
                                    <button onClick={() => openModalForEdit(item)} className="text-sm text-blue-500">Edit</button>
                                    <button onClick={() => handleDelete(item._id)} className="text-sm text-red-500">Delete</button>
                                </div>
                            </div>
                        )) : <p>Your vault is empty. Add a new item to get started.</p>}
                    </div>
                </div>

                <div>
                    <PasswordGenerator />
                </div>
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center">
                    <div className="bg-white p-8 rounded-lg w-full max-w-lg">
                        <h2 className="text-2xl font-bold mb-4">{isEditing ? 'Edit Item' : 'Add New Item'}</h2>
                        <form onSubmit={handleFormSubmit} className="space-y-4">
                           <input type="text" placeholder="Title" value={currentItem.title || ''} onChange={e => setCurrentItem({...currentItem, title: e.target.value})} className="w-full p-2 border rounded"/>
                           <input type="text" placeholder="Username" value={currentItem.username || ''} onChange={e => setCurrentItem({...currentItem, username: e.target.value})} className="w-full p-2 border rounded"/>
                           <input type="password" placeholder="Password" value={currentItem.password || ''} onChange={e => setCurrentItem({...currentItem, password: e.target.value})} className="w-full p-2 border rounded"/>
                           <input type="text" placeholder="URL" value={currentItem.url || ''} onChange={e => setCurrentItem({...currentItem, url: e.target.value})} className="w-full p-2 border rounded"/>
                           <textarea placeholder="Notes" value={currentItem.notes || ''} onChange={e => setCurrentItem({...currentItem, notes: e.target.value})} className="w-full p-2 border rounded"/>
                           <div className="flex justify-end space-x-4">
                               <button type="button" onClick={closeModal} className="px-4 py-2 bg-gray-200 rounded">Cancel</button>
                               <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded">Save</button>
                           </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}