class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) { return { hasError: true, error }; }
  componentDidCatch(error, errorInfo) { console.error('ErrorBoundary caught an error:', error, errorInfo.componentStack); }
  render() {
    if (this.state.hasError) return (<div>Login Error.</div>);
    return this.props.children;
  }
}

function Login() {
    const [username, setUsername] = React.useState('');
    const [password, setPassword] = React.useState('');
    const [error, setError] = React.useState('');

    // Initialize default admin if no users exist
    React.useEffect(() => {
        const storedUsers = localStorage.getItem('lift_users');
        if (!storedUsers) {
            localStorage.setItem('lift_users', JSON.stringify([
                { id: 1, username: 'gabriel', role: 'admin', password: '@gabu005' }
            ]));
        }
    }, []);

    const handleLogin = (e) => {
        e.preventDefault();
        setError('');
        
        const users = JSON.parse(localStorage.getItem('lift_users') || '[]');
        const user = users.find(u => u.username === username && u.password === password);

        if (user) {
            localStorage.setItem('lift_role', user.role);
            localStorage.setItem('lift_username', user.username);
            window.location.href = 'dashboard.html';
        } else {
            setError('Invalid username or password');
        }
    };

    return (
        <div className="min-h-screen flex flex-col bg-gray-50" data-name="Login" data-file="login.js">
            <Navbar />
            <div className="flex-grow flex items-center justify-center p-4">
                <div className="max-w-md w-full bg-white rounded-xl shadow-sm border border-gray-200 p-8">
                    <div className="text-center mb-8">
                        <img src="https://app.trickle.so/storage/public/images/usr_16d7714760000001/ea7aa59c-1239-4095-9dc3-2ee4726a0278.jpeg" alt="Lift Media Team Logo" className="w-20 mx-auto mb-4 rounded-xl shadow-sm" />
                        <h2 className="text-2xl font-bold text-gray-900">Welcome Back</h2>
                        <p className="text-gray-500 mt-2">Sign in to your Lift Media Server account</p>
                    </div>

                    <form className="space-y-4" onSubmit={handleLogin}>
                        {error && (
                            <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-md text-sm">
                                {error}
                            </div>
                        )}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
                            <input 
                                type="text" 
                                placeholder="Enter your username" 
                                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-[var(--primary)] focus:border-[var(--primary)] outline-none" 
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                            <input 
                                type="password" 
                                placeholder="••••••••" 
                                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-[var(--primary)] focus:border-[var(--primary)] outline-none" 
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>

                        <div className="pt-4">
                            <button 
                                type="submit"
                                className="w-full btn btn-primary flex items-center justify-center py-2.5"
                            >
                                Login
                            </button>
                        </div>
                    </form>
                </div>
            </div>
            <Footer />
        </div>
    );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<ErrorBoundary><Login /></ErrorBoundary>);