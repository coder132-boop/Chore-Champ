/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState, useEffect, useCallback } from 'react';
import { generateChoreReminderEmail, generateNewChoreSuggestionEmail } from './services/geminiService';
import Header from './components/Header';
import LoginScreen from './components/StartScreen'; // Re-using StartScreen as LoginScreen
import Dashboard from './components/CropPanel'; // Re-using CropPanel as Dashboard
import FamilySetup from './components/AddProductModal'; // Re-using AddProductModal as FamilySetup
import { Family, User, Chore, Role } from './types';

// --- Get Initial Data from localStorage ---
const getInitialFamilyData = (): Family | null => {
  try {
    const savedData = localStorage.getItem('choreChampFamily');
    return savedData ? JSON.parse(savedData) : null;
  } catch (error) {
    console.error("Failed to read family data from localStorage:", error);
    localStorage.removeItem('choreChampFamily'); // Clear corrupted data
    return null;
  }
};

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [familyData, setFamilyData] = useState<Family | null>(getInitialFamilyData);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // This effect re-hydrates the current user if a session exists,
    // ensuring they stay logged in on page refresh.
    const savedFamily = getInitialFamilyData();
    if(savedFamily) {
        setFamilyData(savedFamily);
        const loggedInUserId = sessionStorage.getItem('choreChampUser');
        if (loggedInUserId) {
            const user = savedFamily.members.find(m => m.id === loggedInUserId);
            if (user) {
                setCurrentUser(user);
            }
        }
    }
  }, []);

  const handleLogin = useCallback((user: User) => {
    setCurrentUser(user);
    sessionStorage.setItem('choreChampUser', user.id);
  }, []);

  const handleLogout = useCallback(() => {
    setCurrentUser(null);
    sessionStorage.removeItem('choreChampUser');
    // By not clearing familyData state or localStorage, the user is returned
    // to the login screen for the same family.
  }, []);

  const handleCreateFamily = useCallback((familyName: string, parentName: string) => {
    const familyCode = Math.floor(1000 + Math.random() * 9000).toString();
    const parentId = `user-${Date.now()}`;
    const newParent: User = { id: parentId, name: parentName, role: 'parent' };
    const newFamily: Family = {
      id: `family-${Date.now()}`,
      name: familyName,
      familyCode,
      members: [newParent],
      chores: [],
    };

    localStorage.setItem('choreChampFamily', JSON.stringify(newFamily));
    setFamilyData(newFamily);
    handleLogin(newParent);
    
    alert(`Family "${familyName}" created! Your family code is ${familyCode}. Share it with your children so they can log in.`);
  }, [handleLogin]);

  const handleCreateNewFamilyRequest = useCallback(() => {
    if (window.confirm("Are you sure? This will delete your current family and all its data, allowing you to create a new one.")) {
      localStorage.removeItem('choreChampFamily');
      sessionStorage.removeItem('choreChampUser');
      setFamilyData(null);
      setCurrentUser(null);
    }
  }, []);
  
  const handleUpdateChore = (updatedChore: Chore) => {
    if (!familyData) return;
    const newChores = familyData.chores.map(c => c.id === updatedChore.id ? updatedChore : c);
    const newFamilyData = { ...familyData, chores: newChores };
    setFamilyData(newFamilyData);
    localStorage.setItem('choreChampFamily', JSON.stringify(newFamilyData));
  };

  const handleAddChore = (newChore: Omit<Chore, 'id'>) => {
    if (!familyData) return;
    const choreWithId: Chore = { ...newChore, id: `chore-${Date.now()}` };
    const newFamilyData = { ...familyData, chores: [...familyData.chores, choreWithId] };
    setFamilyData(newFamilyData);
    localStorage.setItem('choreChampFamily', JSON.stringify(newFamilyData));
    
    // Simulated Push Notification
    const assignedChild = familyData.members.find(m => m.id === newChore.assignedTo);
    if(assignedChild) {
      console.log(`[PUSH NOTIFICATION to ${assignedChild.name}]: You have a new chore: '${newChore.title}'`);
    }
  };

  const handleAddMember = (name: string, role: Role) => {
    if (!familyData) return;
    if (familyData.members.some(m => m.name.toLowerCase() === name.toLowerCase())) {
      alert(`A family member with the name "${name}" already exists.`);
      return;
    }
    const newMember: User = {
        id: `user-${Date.now()}`,
        name,
        role,
    };
    const newFamilyData = {
        ...familyData,
        members: [...familyData.members, newMember],
    };
    setFamilyData(newFamilyData);
    localStorage.setItem('choreChampFamily', JSON.stringify(newFamilyData));
    alert(`Successfully added ${name} to the family!`);
  };

  const handleSendReminders = async () => {
      if (!familyData || !currentUser || currentUser.role !== 'parent') return;
      
      const overdueChores = familyData.chores.filter(chore => 
          chore.status === 'todo' && new Date(chore.dueDate) < new Date()
      );
      
      if (overdueChores.length === 0) {
          alert("No overdue chores to send reminders for!");
          return;
      }
      
      setIsLoading(true);
      setError(null);
      console.log(`--- Sending ${overdueChores.length} Chore Reminders ---`);

      try {
          for (const chore of overdueChores) {
              const child = familyData.members.find(m => m.id === chore.assignedTo);
              if (child) {
                  const emailBody = await generateChoreReminderEmail(chore.title, child.name);
                  console.log(`\n📧 Email to ${child.name} <${child.name.toLowerCase()}@example.com>
Subject: Friendly Reminder: Your Chore is Due!
--------------------------------------------------
${emailBody}
--------------------------------------------------`);
              }
          }
          alert("Overdue chore reminders have been generated in the console!");
      } catch (err) {
          const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
          setError(`Failed to generate reminders. ${errorMessage}`);
          console.error(err);
      } finally {
          setIsLoading(false);
      }
  };

  const handleGetSuggestions = async () => {
    if (!familyData || !currentUser || currentUser.role !== 'parent') return;
    
    setIsLoading(true);
    setError(null);
    console.log(`--- Generating New Chore Suggestions ---`);

    try {
        const existingChoreTitles = familyData.chores.map(c => c.title);
        const emailBody = await generateNewChoreSuggestionEmail(currentUser.name, existingChoreTitles);
        console.log(`\n📧 Email to ${currentUser.name} <${currentUser.name.toLowerCase()}@example.com>
Subject: Fresh Ideas for Your Family's Chores!
--------------------------------------------------
${emailBody}
--------------------------------------------------`);
        alert("New chore suggestions have been generated in the console!");
    } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
        setError(`Failed to generate suggestions. ${errorMessage}`);
        console.error(err);
    } finally {
        setIsLoading(false);
    }
};


  return (
    <div className="min-h-screen text-gray-100 flex flex-col bg-gray-900">
      <Header user={currentUser} onLogout={handleLogout} />
      <main className="flex-grow w-full max-w-7xl mx-auto p-4 md:p-8 flex flex-col">
        {error && (
          <div className="bg-red-500/20 border border-red-500/30 p-4 rounded-lg mb-4 text-center">
            <p className="font-bold text-red-300">An Error Occurred</p>
            <p className="text-red-400">{error}</p>
            <button onClick={() => setError(null)} className="mt-2 text-sm text-white underline">Dismiss</button>
          </div>
        )}
        
        {!familyData ? (
          <FamilySetup onCreateFamily={handleCreateFamily} />
        ) : !currentUser ? (
          <LoginScreen 
            onLogin={handleLogin} 
            familyData={familyData}
            onCreateNewFamily={handleCreateNewFamilyRequest}
          />
        ) : (
          <Dashboard 
            user={currentUser} 
            familyData={familyData} 
            onUpdateChore={handleUpdateChore}
            onAddChore={handleAddChore}
            onAddMember={handleAddMember}
            onSendReminders={handleSendReminders}
            onGetSuggestions={handleGetSuggestions}
            isLoading={isLoading}
          />
        )}
      </main>
    </div>
  );
};

export default App;