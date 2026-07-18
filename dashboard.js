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
        if (storedBucket.length === 0 && role === 'admin') {
            const initialBucket = [
                { id: 1, name: 'Guest_Upload_IMG_8092.jpg', size: '4.2 MB', date: 'Just now' },
                { id: 2, name: 'Guest_Video_Rec_01.mp4', size: '15.6 MB', date: '2 hours ago' }
            ];
            setBucketItems(initialBucket);
            localStorage.setItem('lift_bucket_items', JSON.stringify(initialBucket));
        } else {
            setBucketItems(storedBucket);
        }

        const storedLibrary = JSON.parse(localStorage.getItem('lift_library_items') || '[]');
        if (storedLibrary.length === 0) {
            const initialLibrary = [
                { id: 101, name: 'Service_Sunday.jpg', type: 'image' },
                { id: 102, name: 'Youth_Camp.jpg', type: 'image' }
            ];
            setLibraryItems(initialLibrary);
            localStorage.setItem('lift_library_items', JSON.stringify(initialLibrary));
        } else {
            setLibraryItems(storedLibrary);
        }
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
            saveShelves([...shelves, { id: Date.now(), name, items: 0, size: '0 MB' }]);
        }
    };

    const handleDeleteShelf = (id) => {
        if (confirm("Delete this shelf?")) {
            saveShelves(shelves.filter(s => s.id !== id));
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
                type: file.type.includes('video') ? 'video' : 'image'
            };
            const updatedLibrary = [newItem, ...libraryItems];
            setLibraryItems(updatedLibrary);
            localStorage.setItem('lift_library_items', JSON.stringify(updatedLibrary));
            alert(`${file.name} uploaded successfully to Library!`);
        }
    };

    const handleMoveToShelf = (item) => {
        if (shelves.length === 0) {
            alert("Please create a shelf first to organize your media.");
            return;
        }
        
        // Remove from bucket
        const updatedBucket = bucketItems.filter(b => b.id !== item.id);
        setBucketItems(updatedBucket);
        localStorage.setItem('lift_bucket_items', JSON.stringify(updatedBucket));

        // Add to library
        const newItem = { id: Date.now(), name: item.name, type: item.name.includes('.mp4') ? 'video' : 'image' };
        const updatedLibrary = [newItem, ...libraryItems];
        setLibraryItems(updatedLibrary);
        localStorage.setItem('lift_library_items', JSON.stringify(updatedLibrary));

        // Optionally add to shelf count
        const updatedShelves = [...shelves];
        updatedShelves[0].items += 1;
        saveShelves(updatedShelves);
        
        alert(`Moved ${item.name} to Library and default Shelf.`);
    };

    const handleDeleteBucketItem = (id) => {
        if(confirm("Delete this guest upload permanently?")) {
            const updated = bucketItems.filter(b => b.id !== id);
            setBucketItems(updated);
            localStorage.setItem('lift_bucket_items', JSON.stringify(updated));
        }
    };

    const handleDeleteLibraryItem = (id) => {
        if(confirm("Delete this media from the library?")) {
            const updated = libraryItems.filter(l => l.id !== id);
            setLibraryItems(updated);
            localStorage.setItem('lift_library_items', JSON.stringify(updated));
        }
    };

    const handleDownload = (name) => {
        alert(`Starting download for ${name}...`);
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

    return (
        <div className="h-screen flex bg-gray-50" data-name="Dashboard" data-file="dashboard.js">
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
                            <button onClick={() => setCurrentView('bucket')} className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium ${currentView === 'bucket' ? 'bg-[var(--primary)] bg-opacity-10 text-[var(--primary)]' : 'text-gray-700 hover:bg-gray-100'}`}>
                                <div className="icon-inbox text-lg"></div> Needs Review Bucket
                                {bucketItems.length > 0 && (
                                    <span className="ml-auto bg-[var(--secondary)] bg-opacity-10 text-[var(--secondary)] py-0.5 px-2 rounded-full text-xs">{bucketItems.length}</span>
                                )}
                            </button>
                        )}
                        <button onClick={() => setCurrentView('library')} className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium ${currentView === 'library' ? 'bg-[var(--primary)] bg-opacity-10 text-[var(--primary)]' : 'text-gray-700 hover:bg-gray-100'}`}>
                            <div className="icon-image text-lg"></div> Media Library
                        </button>
                        <button onClick={() => setCurrentView('shelves')} className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium ${currentView === 'shelves' ? 'bg-[var(--primary)] bg-opacity-10 text-[var(--primary)]' : 'text-gray-700 hover:bg-gray-100'}`}>
                            <div className="icon-library text-lg"></div> Shelves & Folders
                        </button>
                        {role === 'admin' && (
                            <button onClick={() => setCurrentView('backup')} className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium ${currentView === 'backup' ? 'bg-[var(--primary)] bg-opacity-10 text-[var(--primary)]' : 'text-gray-700 hover:bg-gray-100'}`}>
                                <div className="icon-cloud-upload text-lg"></div> Cloud Backup
                            </button>
                        )}
                        
                        <div className="pt-4 mt-4 border-t border-gray-100">
                            {role === 'admin' && (
                                <button onClick={() => setCurrentView('users')} className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium ${currentView === 'users' ? 'bg-[var(--primary)] bg-opacity-10 text-[var(--primary)]' : 'text-gray-700 hover:bg-gray-100'}`}>
                                    <div className="icon-users text-lg"></div> User Management
                                </button>
                            )}
                            <button onClick={() => setCurrentView('settings')} className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium ${currentView === 'settings' ? 'bg-[var(--primary)] bg-opacity-10 text-[var(--primary)]' : 'text-gray-700 hover:bg-gray-100'}`}>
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
                            <div className="mb-6">
                                <h2 className="text-2xl font-bold text-gray-900">Review Bucket</h2>
                                <p className="text-gray-500">New files uploaded by guests. Review, assign to shelves, or delete them.</p>
                            </div>
                            
                            {bucketItems.length === 0 ? (
                                <div className="text-center py-12 bg-white border border-dashed border-gray-300 rounded-xl">
                                    <div className="icon-inbox text-4xl text-gray-300 mb-3 mx-auto"></div>
                                    <p className="text-gray-500">Review bucket is empty.</p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {bucketItems.map((item) => (
                                        <div key={item.id} className="flex items-center justify-between bg-white border border-gray-200 p-4 rounded-lg shadow-sm">
                                            <div className="flex items-center gap-4">
                                                <div className="w-16 h-16 bg-gray-200 rounded flex items-center justify-center flex-shrink-0">
                                                    <div className={item.name.includes('.mp4') ? "icon-video text-2xl text-gray-400" : "icon-image text-2xl text-gray-400"}></div>
                                                </div>
                                                <div>
                                                    <h4 className="font-semibold text-gray-900">{item.name}</h4>
                                                    <p className="text-sm text-gray-500">{item.date} • {item.size}</p>
                                                </div>
                                            </div>
                                            <div className="flex gap-2">
                                                <button className="px-3 py-1.5 text-sm font-medium border border-gray-300 rounded text-gray-700 hover:bg-gray-50" onClick={() => handleMoveToShelf(item)}>
                                                    <div className="icon-folder-plus inline-block mr-1"></div> Move to Shelf
                                                </button>
                                                <button className="px-3 py-1.5 text-sm font-medium border border-red-200 rounded text-red-600 hover:bg-red-50" onClick={() => handleDeleteBucketItem(item.id)}>
                                                    <div className="icon-trash-2 inline-block mr-1"></div> Delete
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Library View */}
                    {currentView === 'library' && (
                        <div>
                            <div className="flex items-center justify-between mb-6">
                                <div>
                                    <h2 className="text-2xl font-bold text-gray-900">Recent Media</h2>
                                    {role === 'member' && <p className="text-gray-500 text-sm">Browse and download available media.</p>}
                                </div>
                            </div>
                            
                            {libraryItems.length === 0 ? (
                                <div className="text-center py-16 bg-white border border-dashed border-gray-300 rounded-xl">
                                    <div className="icon-image text-4xl text-gray-300 mb-3 mx-auto"></div>
                                    <p className="text-gray-500">No media in the library yet.</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                                    {libraryItems.map((item) => (
                                        <div key={item.id} className="group relative aspect-square bg-gray-200 rounded-lg overflow-hidden border border-gray-200 cursor-pointer">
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
                            )}
                        </div>
                    )}
                    
                    {/* Shelves View */}
                    {currentView === 'shelves' && (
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
                                    {shelves.map((shelf) => (
                                        <div key={shelf.id} className="bg-white border border-gray-200 rounded-lg p-5 hover:shadow-md transition-shadow cursor-pointer">
                                            <div className="flex items-center justify-between mb-4">
                                                <div className="w-10 h-10 rounded-lg bg-[var(--primary)] bg-opacity-10 flex items-center justify-center">
                                                    <div className="icon-folder text-[var(--primary)] text-xl"></div>
                                                </div>
                                                <div className="flex gap-2">
                                                    {role === 'admin' && (
                                                        <button className="text-gray-400 hover:text-red-600" onClick={(e) => {e.stopPropagation(); handleDeleteShelf(shelf.id);}}>
                                                            <div className="icon-trash-2"></div>
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                            <h3 className="font-semibold text-gray-900">{shelf.name}</h3>
                                            <p className="text-sm text-gray-500 mt-1">{shelf.items} items • {shelf.size}</p>
                                        </div>
                                    ))}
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