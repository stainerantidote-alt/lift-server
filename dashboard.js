class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) { return { hasError: true, error }; }
  componentDidCatch(error, errorInfo) { console.error('ErrorBoundary caught an error:', error, errorInfo.componentStack); }
  render() {
    if (this.state.hasError) return (<div>Dashboard Error.</div>);
    return this.props.children;
  }
}

function Dashboard() {
    const role = localStorage.getItem('lift_role') || 'member';
    const loggedInUser = localStorage.getItem('lift_username') || 'User';
    const [currentView, setCurrentView] = React.useState(role === 'admin' ? 'bucket' : 'library');
    
    // State management
    const [users, setUsers] = React.useState([]);
    const [shelves, setShelves] = React.useState([]);
    const [bucketItems, setBucketItems] = React.useState([]);
    const [libraryItems, setLibraryItems] = React.useState([]);
    const [gmailLinked, setGmailLinked] = React.useState(localStorage.getItem('lift_gmail_linked') === 'true');
    const [isLinking, setIsLinking] = React.useState(false);
    
    // New states for specific features
    const [activeShelfId, setActiveShelfId] = React.useState(null);
    const [selectedBucketIds, setSelectedBucketIds] = React.useState([]);
    const [previewItem, setPreviewItem] = React.useState(null);

    // Initialization
    React.useEffect(() => {
        const storedUsers = JSON.parse(localStorage.getItem('lift_users') || '[]');
        if (storedUsers.length === 0) {
            const defaultUsers = [{ id: 1, username: 'gabriel', role: 'admin', password: '@gabu005' }];
            localStorage.setItem('lift_users', JSON.stringify(defaultUsers));
            setUsers(defaultUsers);
        } else {
            setUsers(storedUsers);
        }

        const storedShelves = JSON.parse(localStorage.getItem('lift_shelves') || '[]');
        setShelves(storedShelves);

        // Initialize dummy items if empty
        const storedBucket = JSON.parse(localStorage.getItem('lift_bucket_items') || '[]');
        setBucketItems(storedBucket);

        const storedLibrary = JSON.parse(localStorage.getItem('lift_library_items') || '[]');
        setLibraryItems(storedLibrary);
    }, []);

    const saveUsers = (newUsers) => {
        setUsers(newUsers);
        localStorage.setItem('lift_users', JSON.stringify(newUsers));
    };

    const saveShelves = (newShelves) => {
        setShelves(newShelves);
        localStorage.setItem('lift_shelves', JSON.stringify(newShelves));
    };

    const handleLogout = () => {
        localStorage.removeItem('lift_role');
        localStorage.removeItem('lift_username');
        window.location.href = 'index.html';
    };

    // User Management Functions
    const handleAddUser = () => {
        const username = prompt("Enter new username:");
        if (!username) return;
        const password = prompt("Enter new password:");
        if (!password) return;
        const userRole = prompt("Enter role (admin or member):", "member");
        if (!userRole) return;

        const newUser = {
            id: Date.now(),
            username,
            password,
            role: userRole.toLowerCase() === 'admin' ? 'admin' : 'member'
        };
        saveUsers([...users, newUser]);
    };

    const handleDeleteUser = (id) => {
        if (confirm("Are you sure you want to delete this user?")) {
            saveUsers(users.filter(u => u.id !== id));
        }
    };

    const handleEditUser = (id) => {
        const user = users.find(u => u.id === id);
        const newPassword = prompt(`Enter new password for ${user.username}:`, user.password);
        if (newPassword) {
            saveUsers(users.map(u => u.id === id ? { ...u, password: newPassword } : u));
        }
    };

    // Shelf Functions
    const handleAddShelf = () => {
        const name = prompt("Enter new shelf name:");
        if (name) {
            saveShelves([...shelves, { id: Date.now(), name }]);
        }
    };

    const handleDeleteShelf = (id) => {
        if (confirm("Delete this shelf? All items inside will remain in the main Library but won't be in a shelf anymore.")) {
            saveShelves(shelves.filter(s => s.id !== id));
            // Remove shelf association from items
            const updatedLibrary = libraryItems.map(item => item.shelfId === id ? { ...item, shelfId: null } : item);
            setLibraryItems(updatedLibrary);
            localStorage.setItem('lift_library_items', JSON.stringify(updatedLibrary));
            if (activeShelfId === id) setActiveShelfId(null);
        }
    };

    // Gmail Integration
    const handleLinkGmail = () => {
        setIsLinking(true);
        setTimeout(() => {
            setGmailLinked(true);
            setIsLinking(false);
            localStorage.setItem('lift_gmail_linked', 'true');
            alert("Successfully linked to Gmail for cloud backups!");
        }, 1500);
    };

    const handleUnlinkGmail = () => {
        if (confirm("Are you sure you want to unlink your Gmail account? Cloud backups will stop.")) {
            setGmailLinked(false);
            localStorage.setItem('lift_gmail_linked', 'false');
        }
    };

    // Media Functions
    const handleAdminUpload = (e) => {
        const file = e.target.files?.[0];
        if (file) {
            const newItem = {
                id: Date.now(),
                name: file.name,
                type: file.type.includes('video') ? 'video' : 'image',
                shelfId: activeShelfId // if uploaded while in a shelf, add to it
            };
            const updatedLibrary = [newItem, ...libraryItems];
            setLibraryItems(updatedLibrary);
            localStorage.setItem('lift_library_items', JSON.stringify(updatedLibrary));
            alert(`${file.name} uploaded successfully!`);
        }
    };

    const handleMoveToShelf = (itemIds, targetShelfId) => {
        if (!targetShelfId) {
            alert("Please select a shelf first.");
            return;
        }

        // Find items from bucket
        const itemsToMove = bucketItems.filter(b => itemIds.includes(b.id));
        
        // Remove from bucket
        const updatedBucket = bucketItems.filter(b => !itemIds.includes(b.id));
        setBucketItems(updatedBucket);
        localStorage.setItem('lift_bucket_items', JSON.stringify(updatedBucket));
        setSelectedBucketIds([]);

        // Add to library with shelfId
        const newLibraryItems = itemsToMove.map(item => ({
            id: Date.now() + Math.random(),
            name: item.name,
            type: item.name.includes('.mp4') ? 'video' : 'image',
            shelfId: targetShelfId
        }));
        
        const updatedLibrary = [...newLibraryItems, ...libraryItems];
        setLibraryItems(updatedLibrary);
        localStorage.setItem('lift_library_items', JSON.stringify(updatedLibrary));

        const shelfName = shelves.find(s => s.id === targetShelfId)?.name || 'Shelf';
        alert(`Moved ${itemsToMove.length} item(s) to ${shelfName}.`);
    };

    const handleBulkMoveToShelf = () => {
        if (selectedBucketIds.length === 0) return;
        if (shelves.length === 0) {
            alert("Please create a shelf first.");
            return;
        }
        
        // Simple prompt to pick a shelf if multiple exist, or just use first one
        let targetShelfId = shelves[0].id;
        if (shelves.length > 1) {
            const shelfNames = shelves.map((s, i) => `${i + 1}: ${s.name}`).join('\n');
            const choice = prompt(`Select a shelf by number:\n${shelfNames}`, "1");
            const index = parseInt(choice) - 1;
            if (shelves[index]) {
                targetShelfId = shelves[index].id;
            } else {
                return; // invalid choice
            }
        }
        
        handleMoveToShelf(selectedBucketIds, targetShelfId);
    };

    const handleDeleteBucketItem = (id) => {
        if(confirm("Delete this guest upload permanently?")) {
            const updated = bucketItems.filter(b => b.id !== id);
            setBucketItems(updated);
            localStorage.setItem('lift_bucket_items', JSON.stringify(updated));
            setSelectedBucketIds(prev => prev.filter(selectedId => selectedId !== id));
        }
    };

    const handleDeleteLibraryItem = (id) => {
        if(confirm("Delete this media?")) {
            const updated = libraryItems.filter(l => l.id !== id);
            setLibraryItems(updated);
            localStorage.setItem('lift_library_items', JSON.stringify(updated));
        }
    };

    const handleDownload = (name) => {
        // Simulate a file download prompt
        const dummyElement = document.createElement('a');
        dummyElement.href = '#'; 
        dummyElement.download = name;
        document.body.appendChild(dummyElement);
        dummyElement.click();
        document.body.removeChild(dummyElement);
        alert(`Downloading ${name} to your device...`);
    };

    const handleUpdatePassword = (e) => {
        e.preventDefault();
        const currentPass = e.target.currentPass.value;
        const newPass = e.target.newPass.value;
        
        const userIndex = users.findIndex(u => u.username === loggedInUser && u.password === currentPass);
        if(userIndex >= 0) {
            const updatedUsers = [...users];
            updatedUsers[userIndex].password = newPass;
            saveUsers(updatedUsers);
            alert("Password updated successfully!");
            e.target.reset();
        } else {
            alert("Incorrect current password.");
        }
    };

    const toggleBucketSelection = (id) => {
        setSelectedBucketIds(prev => 
            prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
        );
    };

    const toggleSelectAllBucket = () => {
        if (selectedBucketIds.length === bucketItems.length) {
            setSelectedBucketIds([]);
        } else {
            setSelectedBucketIds(bucketItems.map(b => b.id));
        }
    };

    return (
        <div className="h-screen flex bg-gray-50" data-name="Dashboard" data-file="dashboard.js">
            {/* Media Preview Modal */}
            {previewItem && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-90 p-4 sm:p-8" onClick={() => setPreviewItem(null)}>
                    <button className="absolute top-4 right-4 text-white hover:text-gray-300 transition-colors p-2" onClick={() => setPreviewItem(null)}>
                        <div className="icon-x text-3xl"></div>
                    </button>
                    
                    <div className="relative max-w-5xl w-full max-h-full flex flex-col items-center justify-center bg-black rounded-lg overflow-hidden" onClick={e => e.stopPropagation()}>
                        {previewItem.type === 'video' ? (
                            <video 
                                src="https://www.w3schools.com/html/mov_bbb.mp4" 
                                controls 
                                autoPlay 
                                className="max-w-full max-h-[80vh] object-contain"
                            >
                                Your browser does not support HTML video.
                            </video>
                        ) : (
                            <img 
                                src="https://images.unsplash.com/photo-1611162617474-5b21e879e113?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80" 
                                alt={previewItem.name} 
                                className="max-w-full max-h-[80vh] object-contain"
                            />
                        )}
                        <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black to-transparent p-4">
                            <h3 className="text-white font-medium text-lg">{previewItem.name}</h3>
                            <p className="text-gray-300 text-sm">Preview only - Simulated content</p>
                        </div>
                    </div>
                </div>
            )}

            {/* Sidebar */}
            <aside className="w-[var(--sidebar-width)] bg-white border-r border-gray-200 flex flex-col">
                <div className="h-16 flex items-center px-6 border-b border-gray-200">
                    <div className="flex items-center gap-2">
                        <img src="https://app.trickle.so/storage/public/images/usr_16d7714760000001/ea7aa59c-1239-4095-9dc3-2ee4726a0278.jpeg" alt="Lift Media Team Logo" className="h-8 object-contain rounded-md" />
                        <span className="font-bold text-lg text-[var(--secondary)]">LIFT</span>
                        <span className="font-bold text-lg text-[var(--primary)]">MEDIA</span>
                    </div>
                </div>

                <div className="p-4 border-b border-gray-100 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[var(--primary)] bg-opacity-10 flex items-center justify-center text-[var(--primary)] font-bold">
                        {loggedInUser.charAt(0).toUpperCase()}
                    </div>
                    <div>
                        <p className="text-sm font-semibold text-gray-900">{loggedInUser}</p>
                        <p className="text-xs text-gray-500 capitalize">{role} Account</p>
                    </div>
                </div>

                <div className="p-4 flex-grow overflow-y-auto">
                    <nav className="space-y-1">
                        {role === 'admin' && (
                            <button onClick={() => {setCurrentView('bucket'); setActiveShelfId(null);}} className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${currentView === 'bucket' ? 'bg-[var(--primary)] text-white shadow-sm' : 'text-gray-700 hover:bg-gray-100'}`}>
                                <div className="icon-inbox text-lg"></div> Needs Review Bucket
                                {bucketItems.length > 0 && (
                                    <span className={`ml-auto py-0.5 px-2 rounded-full text-xs font-bold ${currentView === 'bucket' ? 'bg-white bg-opacity-20 text-white' : 'bg-[var(--secondary)] bg-opacity-10 text-[var(--secondary)]'}`}>{bucketItems.length}</span>
                                )}
                            </button>
                        )}
                        <button onClick={() => {setCurrentView('library'); setActiveShelfId(null);}} className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${currentView === 'library' && !activeShelfId ? 'bg-[var(--primary)] text-white shadow-sm' : 'text-gray-700 hover:bg-gray-100'}`}>
                            <div className="icon-image text-lg"></div> Media Library
                        </button>
                        <button onClick={() => setCurrentView('shelves')} className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${currentView === 'shelves' || activeShelfId ? 'bg-[var(--primary)] text-white shadow-sm' : 'text-gray-700 hover:bg-gray-100'}`}>
                            <div className="icon-library text-lg"></div> Shelves & Folders
                        </button>
                        {role === 'admin' && (
                            <button onClick={() => {setCurrentView('backup'); setActiveShelfId(null);}} className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${currentView === 'backup' ? 'bg-[var(--primary)] text-white shadow-sm' : 'text-gray-700 hover:bg-gray-100'}`}>
                                <div className="icon-cloud-upload text-lg"></div> Cloud Backup
                            </button>
                        )}
                        
                        <div className="pt-4 mt-4 border-t border-gray-100">
                            {role === 'admin' && (
                                <button onClick={() => {setCurrentView('users'); setActiveShelfId(null);}} className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${currentView === 'users' ? 'bg-[var(--primary)] text-white shadow-sm' : 'text-gray-700 hover:bg-gray-100'}`}>
                                    <div className="icon-users text-lg"></div> User Management
                                </button>
                            )}
                            <button onClick={() => {setCurrentView('settings'); setActiveShelfId(null);}} className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${currentView === 'settings' ? 'bg-[var(--primary)] text-white shadow-sm' : 'text-gray-700 hover:bg-gray-100'}`}>
                                <div className="icon-settings text-lg"></div> Account Settings
                            </button>
                        </div>
                    </nav>
                </div>

                <div className="p-4 border-t border-gray-200">
                    <button className="flex items-center gap-3 px-3 py-2 w-full text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-md" onClick={handleLogout}>
                        <div className="icon-log-out"></div> Log out
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col overflow-hidden">
                <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6">
                    <div className="flex-1 max-w-lg">
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <div className="icon-search text-gray-400"></div>
                            </div>
                            <input type="text" placeholder="Search media, folders, dates..." className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-gray-50 placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:border-[var(--primary)] focus:ring-1 focus:ring-[var(--primary)] sm:text-sm" />
                        </div>
                    </div>
                    <div className="flex items-center gap-4 ml-4">
                        {role === 'admin' && (
                            <div>
                                <input type="file" id="adminUpload" className="hidden" onChange={handleAdminUpload} />
                                <label htmlFor="adminUpload" className="btn btn-primary text-sm cursor-pointer">
                                    <div className="icon-plus mr-2"></div> Upload
                                </label>
                            </div>
                        )}
                    </div>
                </header>

                <div className="flex-1 overflow-y-auto p-6">
                    {/* Admin Inbox / Bucket View */}
                    {currentView === 'bucket' && role === 'admin' && (
                        <div>
                            <div className="flex items-center justify-between mb-6">
                                <div>
                                    <h2 className="text-2xl font-bold text-gray-900">Review Bucket</h2>
                                    <p className="text-gray-500">New files uploaded by guests. Select items to move them to shelves.</p>
                                </div>
                                {selectedBucketIds.length > 0 && (
                                    <button className="btn btn-primary text-sm" onClick={handleBulkMoveToShelf}>
                                        <div className="icon-folder-plus mr-2"></div> Move {selectedBucketIds.length} to Shelf
                                    </button>
                                )}
                            </div>
                            
                            {bucketItems.length === 0 ? (
                                <div className="text-center py-12 bg-white border border-dashed border-gray-300 rounded-xl">
                                    <div className="icon-inbox text-4xl text-gray-300 mb-3 mx-auto"></div>
                                    <p className="text-gray-500">Review bucket is empty.</p>
                                </div>
                            ) : (
                                <div>
                                    <div className="mb-4 flex items-center gap-2 px-4">
                                        <input 
                                            type="checkbox" 
                                            className="w-4 h-4 text-[var(--primary)] rounded border-gray-300 cursor-pointer"
                                            checked={selectedBucketIds.length === bucketItems.length && bucketItems.length > 0}
                                            onChange={toggleSelectAllBucket}
                                        />
                                        <span className="text-sm font-medium text-gray-700">Select All</span>
                                    </div>
                                    <div className="space-y-4">
                                        {bucketItems.map((item) => (
                                            <div key={item.id} className={`flex items-center justify-between bg-white border p-4 rounded-lg shadow-sm transition-colors ${selectedBucketIds.includes(item.id) ? 'border-[var(--primary)] ring-1 ring-[var(--primary)]' : 'border-gray-200'}`}>
                                                <div className="flex items-center gap-4">
                                                    <input 
                                                        type="checkbox" 
                                                        className="w-4 h-4 text-[var(--primary)] rounded border-gray-300 cursor-pointer"
                                                        checked={selectedBucketIds.includes(item.id)}
                                                        onChange={() => toggleBucketSelection(item.id)}
                                                    />
                                                    <div className="w-16 h-16 bg-gray-200 rounded flex items-center justify-center flex-shrink-0 cursor-pointer" onClick={() => toggleBucketSelection(item.id)}>
                                                        <div className={item.name.includes('.mp4') ? "icon-video text-2xl text-gray-400" : "icon-image text-2xl text-gray-400"}></div>
                                                    </div>
                                                    <div className="cursor-pointer" onClick={() => toggleBucketSelection(item.id)}>
                                                        <h4 className="font-semibold text-gray-900">{item.name}</h4>
                                                        <p className="text-sm text-gray-500">{item.date} • {item.size}</p>
                                                    </div>
                                                </div>
                                                <div className="flex gap-2">
                                                    <button className="px-3 py-1.5 text-sm font-medium border border-gray-300 rounded text-gray-700 hover:bg-gray-50" onClick={() => {
                                                        if (shelves.length === 0) {
                                                            alert("Please create a shelf first.");
                                                            return;
                                                        }
                                                        let targetShelfId = shelves[0].id;
                                                        if (shelves.length > 1) {
                                                            const shelfNames = shelves.map((s, i) => `${i + 1}: ${s.name}`).join('\n');
                                                            const choice = prompt(`Select a shelf by number:\n${shelfNames}`, "1");
                                                            const index = parseInt(choice) - 1;
                                                            if (shelves[index]) targetShelfId = shelves[index].id;
                                                        }
                                                        handleMoveToShelf([item.id], targetShelfId);
                                                    }}>
                                                        <div className="icon-folder-plus inline-block mr-1"></div> Move
                                                    </button>
                                                    <button className="px-3 py-1.5 text-sm font-medium border border-red-200 rounded text-red-600 hover:bg-red-50" onClick={() => handleDeleteBucketItem(item.id)}>
                                                        <div className="icon-trash-2 inline-block mr-1"></div>
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Library View OR Active Shelf View */}
                    {(currentView === 'library' || activeShelfId) && (
                        <div>
                            <div className="flex items-center justify-between mb-6">
                                <div>
                                    {activeShelfId ? (
                                        <div className="flex items-center gap-3">
                                            <button className="p-2 -ml-2 rounded-full hover:bg-gray-200 text-gray-600 transition-colors" onClick={() => setActiveShelfId(null)}>
                                                <div className="icon-arrow-left text-xl"></div>
                                            </button>
                                            <h2 className="text-2xl font-bold text-gray-900">
                                                {shelves.find(s => s.id === activeShelfId)?.name || 'Shelf'}
                                            </h2>
                                        </div>
                                    ) : (
                                        <h2 className="text-2xl font-bold text-gray-900">Recent Media</h2>
                                    )}
                                    {role === 'member' && !activeShelfId && <p className="text-gray-500 text-sm">Browse and download available media.</p>}
                                </div>
                            </div>
                            
                            {(() => {
                                const itemsToDisplay = activeShelfId 
                                    ? libraryItems.filter(item => item.shelfId === activeShelfId)
                                    : libraryItems;

                                return itemsToDisplay.length === 0 ? (
                                    <div className="text-center py-16 bg-white border border-dashed border-gray-300 rounded-xl">
                                        <div className="icon-image text-4xl text-gray-300 mb-3 mx-auto"></div>
                                        <p className="text-gray-500">No media found here.</p>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                                        {itemsToDisplay.map((item) => (
                                            <div key={item.id} className="group relative aspect-square bg-gray-200 rounded-lg overflow-hidden border border-gray-200 cursor-pointer" onClick={() => setPreviewItem(item)}>
                                                <div className="absolute inset-0 bg-gray-300 flex items-center justify-center">
                                                    <div className={item.type === 'video' ? "icon-video text-4xl text-gray-400" : "icon-image text-4xl text-gray-400"}></div>
                                                </div>
                                                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-all flex flex-col justify-between p-3 opacity-0 group-hover:opacity-100">
                                                    <div className="flex justify-end gap-2">
                                                        <button className="text-white hover:text-blue-400 bg-black bg-opacity-50 p-1.5 rounded-full transition-colors" title="Download" onClick={(e) => {e.stopPropagation(); handleDownload(item.name);}}>
                                                            <div className="icon-download text-sm"></div>
                                                        </button>
                                                        {role === 'admin' && (
                                                            <button className="text-white hover:text-red-400 bg-black bg-opacity-50 p-1.5 rounded-full transition-colors" title="Delete" onClick={(e) => {e.stopPropagation(); handleDeleteLibraryItem(item.id);}}>
                                                                <div className="icon-trash-2 text-sm"></div>
                                                            </button>
                                                        )}
                                                    </div>
                                                    <div className="text-white text-xs font-medium truncate">{item.name}</div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                );
                            })()}
                        </div>
                    )}
                    
                    {/* Shelves View List */}
                    {currentView === 'shelves' && !activeShelfId && (
                        <div>
                            <div className="flex items-center justify-between mb-6">
                                <div>
                                    <h2 className="text-2xl font-bold text-gray-900">Shelves & Folders</h2>
                                    <p className="text-gray-500">Organize your media into collections.</p>
                                </div>
                                {role === 'admin' && (
                                    <button className="btn btn-outline text-sm" onClick={handleAddShelf}>
                                        <div className="icon-folder-plus mr-2"></div> New Shelf
                                    </button>
                                )}
                            </div>
                            
                            {shelves.length === 0 ? (
                                <div className="text-center py-16 bg-white border border-dashed border-gray-300 rounded-xl">
                                    <div className="icon-library text-4xl text-gray-300 mb-3 mx-auto"></div>
                                    <p className="text-gray-500">No shelves created yet.</p>
                                    {role === 'admin' && (
                                        <button className="mt-4 text-[var(--primary)] font-medium hover:underline" onClick={handleAddShelf}>
                                            Create your first shelf
                                        </button>
                                    )}
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    {shelves.map((shelf) => {
                                        const itemCount = libraryItems.filter(item => item.shelfId === shelf.id).length;
                                        return (
                                            <div key={shelf.id} onClick={() => setActiveShelfId(shelf.id)} className="bg-white border border-gray-200 rounded-lg p-5 hover:shadow-md transition-shadow cursor-pointer">
                                                <div className="flex items-center justify-between mb-4">
                                                    <div className="w-10 h-10 rounded-lg bg-[var(--primary)] bg-opacity-10 flex items-center justify-center">
                                                        <div className="icon-folder text-[var(--primary)] text-xl"></div>
                                                    </div>
                                                    <div className="flex gap-2">
                                                        {role === 'admin' && (
                                                            <button className="text-gray-400 hover:text-red-600 p-1 rounded hover:bg-red-50" onClick={(e) => {e.stopPropagation(); handleDeleteShelf(shelf.id);}}>
                                                                <div className="icon-trash-2"></div>
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                                <h3 className="font-semibold text-gray-900">{shelf.name}</h3>
                                                <p className="text-sm text-gray-500 mt-1">{itemCount} items</p>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Admin Cloud Backup View */}
                    {currentView === 'backup' && role === 'admin' && (
                        <div className="max-w-3xl">
                            <div className="mb-6">
                                <h2 className="text-2xl font-bold text-gray-900">Cloud Backup Integration</h2>
                                <p className="text-gray-500">Securely sync your media vault to a Google account for offsite redundancy.</p>
                            </div>
                            
                            <div className="bg-white shadow-sm rounded-lg border border-gray-200 overflow-hidden">
                                <div className="p-6">
                                    <div className="flex items-center justify-between mb-6">
                                        <div className="flex items-center gap-4">
                                            <div className={`w-12 h-12 rounded-full flex items-center justify-center ${gmailLinked ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-500'}`}>
                                                <div className="icon-mail text-2xl"></div>
                                            </div>
                                            <div>
                                                <h3 className="text-lg font-bold text-gray-900">Google Drive Account</h3>
                                                <p className="text-sm text-gray-500">
                                                    {gmailLinked ? 'Currently syncing to connected account.' : 'Not connected'}
                                                </p>
                                            </div>
                                        </div>
                                        <div>
                                            {gmailLinked ? (
                                                <button className="btn btn-outline border-red-200 text-red-600 hover:bg-red-50" onClick={handleUnlinkGmail}>
                                                    Disconnect
                                                </button>
                                            ) : (
                                                <button className="btn btn-primary" onClick={handleLinkGmail} disabled={isLinking}>
                                                    {isLinking ? (
                                                        <><div className="icon-loader animate-spin mr-2"></div> Connecting...</>
                                                    ) : (
                                                        'Connect Gmail'
                                                    )}
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    {gmailLinked && (
                                        <div className="bg-gray-50 rounded-lg p-4 border border-gray-100">
                                            <div className="flex justify-between text-sm mb-2">
                                                <span className="font-medium text-gray-700">Sync Status</span>
                                                <span className="text-green-600 font-medium">Up to date</span>
                                            </div>
                                            <p className="text-xs text-gray-500">Last backup: Today at 03:45 AM</p>
                                            <div className="mt-4">
                                                <div className="w-full bg-gray-200 rounded-full h-1.5">
                                                    <div className="bg-green-500 h-1.5 rounded-full" style={{width: '100%'}}></div>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Admin User Management View */}
                    {currentView === 'users' && role === 'admin' && (
                        <div>
                            <div className="flex items-center justify-between mb-6">
                                <div>
                                    <h2 className="text-2xl font-bold text-gray-900">User Management</h2>
                                    <p className="text-gray-500">Manage member accounts and view credentials.</p>
                                </div>
                                <button className="btn btn-primary text-sm" onClick={handleAddUser}>
                                    <div className="icon-user-plus mr-2"></div> Add User
                                </button>
                            </div>
                            
                            <div className="bg-white shadow-sm rounded-lg border border-gray-200 overflow-hidden">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Username</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Password</th>
                                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {users.map((user) => (
                                            <tr key={user.id}>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex items-center">
                                                        <div className="flex-shrink-0 h-8 w-8 bg-[var(--primary)] bg-opacity-10 rounded-full flex items-center justify-center text-[var(--primary)] font-bold">
                                                            {user.username.charAt(0).toUpperCase()}
                                                        </div>
                                                        <div className="ml-4">
                                                            <div className="text-sm font-medium text-gray-900">{user.username}</div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${user.role === 'admin' ? 'bg-[var(--secondary)] bg-opacity-10 text-[var(--secondary)]' : 'bg-green-100 text-green-800'}`}>
                                                        {user.role}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-mono">
                                                    {user.password}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                    <button className="text-[var(--primary)] hover:underline mr-4" onClick={() => handleEditUser(user.id)}>Edit Password</button>
                                                    {user.username !== 'gabriel' && (
                                                        <button className="text-red-600 hover:text-red-900 hover:underline" onClick={() => handleDeleteUser(user.id)}>Delete</button>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* Account Settings View */}
                    {currentView === 'settings' && (
                        <div className="max-w-2xl">
                            <div className="mb-6">
                                <h2 className="text-2xl font-bold text-gray-900">Account Settings</h2>
                                <p className="text-gray-500">Update your account credentials here.</p>
                            </div>
                            
                            <div className="bg-white shadow-sm rounded-lg border border-gray-200 p-6">
                                <h3 className="text-lg font-medium text-gray-900 mb-4">Change Password</h3>
                                <form className="space-y-4" onSubmit={handleUpdatePassword}>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Current Password</label>
                                        <input type="password" name="currentPass" placeholder="••••••••" className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-[var(--primary)] focus:border-[var(--primary)] outline-none" required />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
                                        <input type="password" name="newPass" placeholder="••••••••" className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-[var(--primary)] focus:border-[var(--primary)] outline-none" required />
                                    </div>
                                    <div className="pt-2">
                                        <button type="submit" className="btn btn-primary">
                                            Save Password
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<ErrorBoundary><Dashboard /></ErrorBoundary>);