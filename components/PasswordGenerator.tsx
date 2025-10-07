'use client';

import React, { useState, useCallback } from 'react';

const CopyIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
  </svg>
);

const PasswordGenerator = () => {
  const [password, setPassword] = useState('');
  const [length, setLength] = useState(16);
  const [includeNumbers, setIncludeNumbers] = useState(true);
  const [includeSymbols, setIncludeSymbols] = useState(true);
  const [excludeLookAlikes, setExcludeLookAlikes] = useState(true);
  const [copyText, setCopyText] = useState('Copy');

  const generatePassword = useCallback(() => {
    let charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const numbers = '0123456789';
    const symbols = '!@#$%^&*()_+~`|}{[]:;?><,./-=';
    const lookAlikes = 'oO0lI1';

    let availableChars = charset;
    if (includeNumbers) availableChars += numbers;
    if (includeSymbols) availableChars += symbols;

    if (excludeLookAlikes) {
      availableChars = availableChars.split('').filter(char => !lookAlikes.includes(char)).join('');
    }

    let generatedPassword = '';
    for (let i = 0; i < length; i++) {
      const randomIndex = Math.floor(Math.random() * availableChars.length);
      generatedPassword += availableChars[randomIndex];
    }
    setPassword(generatedPassword);
    setCopyText('Copy');
  }, [length, includeNumbers, includeSymbols, excludeLookAlikes]);

const copyToClipboard = () => {
    if (!password) return;
    navigator.clipboard.writeText(password);
    setCopyText('Copied!');
    setTimeout(() => {
        setCopyText('Copy');
    }, 2000);
};

  React.useEffect(() => {
    generatePassword();
  }, [generatePassword]);


  return (
    <div className="w-full max-w-md p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-4 text-center">Password Generator</h2>
      
      <div className="relative mb-4">
        <input
          type="text"
          readOnly
          value={password}
          className="w-full p-3 pr-20 text-lg bg-gray-100 border rounded-md font-mono"
          placeholder="Your password will appear here"
        />
        <button onClick={copyToClipboard} className="absolute top-1/2 right-2 -translate-y-1/2 flex items-center gap-1 px-3 py-2 text-sm font-semibold text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors">
          <CopyIcon /> {copyText}
        </button>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <label htmlFor="length">Password Length: <span className="font-bold">{length}</span></label>
          <input
            id="length"
            type="range"
            min="8"
            max="64"
            value={length}
            onChange={(e) => setLength(parseInt(e.target.value, 10))}
            className="w-48"
          />
        </div>
        <div className="flex items-center justify-between">
          <label htmlFor="numbers">Include Numbers (e.g. 123)</label>
          <input id="numbers" type="checkbox" checked={includeNumbers} onChange={(e) => setIncludeNumbers(e.target.checked)} className="h-5 w-5 rounded" />
        </div>
        <div className="flex items-center justify-between">
          <label htmlFor="symbols">Include Symbols (e.g. @#$)</label>
          <input id="symbols" type="checkbox" checked={includeSymbols} onChange={(e) => setIncludeSymbols(e.target.checked)} className="h-5 w-5 rounded" />
        </div>
        <div className="flex items-center justify-between">
          <label htmlFor="lookalikes">Exclude Look-Alikes (o, 0, l, 1)</label>
          <input id="lookalikes" type="checkbox" checked={excludeLookAlikes} onChange={(e) => setExcludeLookAlikes(e.target.checked)} className="h-5 w-5 rounded" />
        </div>
      </div>

      <button onClick={generatePassword} className="w-full mt-6 py-3 text-lg font-bold text-white bg-green-600 rounded-md hover:bg-green-700 transition-colors">
        Generate New Password
      </button>
    </div>
  );
};

export default PasswordGenerator;