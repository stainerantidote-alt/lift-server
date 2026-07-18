class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) { return { hasError: true, error }; }
  componentDidCatch(error, errorInfo) { console.error('ErrorBoundary caught an error:', error, errorInfo.componentStack); }
  render() {
    if (this.state.hasError) return (<div className="p-8 text-center"><h1 className="text-2xl text-red-600">Something went wrong</h1><button onClick={() => window.location.reload()} className="mt-4 btn btn-outline">Reload</button></div>);
    return this.props.children;
  }
}

function App() {
  try {
    return (
      <div className="min-h-screen flex flex-col" data-name="HomePage" data-file="app.js">
        <Navbar />
        
        <main className="flex-grow">
            {/* Hero Section */}
            <div className="bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
                    <div className="text-center max-w-3xl mx-auto">
                        <h1 className="text-4xl tracking-tight font-extrabold text-gray-900 sm:text-5xl md:text-6xl">
                            <span className="block">Secure Digital Vault for</span>
                            <span className="block text-[var(--primary)]">Your Precious Media</span>
                        </h1>
                        <p className="mt-3 max-w-md mx-auto text-base text-gray-500 sm:text-lg md:mt-5 md:text-xl md:max-w-3xl">
                            Store, organize, and protect your photos and videos. Complete with role-based access, cloud backups, and a dedicated portal for guest contributions.
                        </p>
                        <div className="mt-10 flex justify-center gap-4">
                            <a href="guest.html" className="btn btn-outline text-lg px-8 py-3">
                                <span className="icon-cloud-upload mr-2"></span> Upload as Guest
                            </a>
                            <a href="login.html" className="btn btn-primary text-lg px-8 py-3">
                                Member Access <span className="icon-arrow-right ml-2"></span>
                            </a>
                        </div>
                    </div>
                </div>
            </div>

            {/* Features */}
            <div className="bg-gray-50 py-16">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                            <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center mb-4">
                                <div className="icon-shield text-blue-600 text-xl"></div>
                            </div>
                            <h3 className="text-lg font-bold text-gray-900 mb-2">Secure Storage</h3>
                            <p className="text-gray-600">Encrypted storage with role-based permissions ensuring your media remains private and secure.</p>
                        </div>
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                            <div className="w-12 h-12 rounded-lg bg-green-100 flex items-center justify-center mb-4">
                                <div className="icon-folder-tree text-green-600 text-xl"></div>
                            </div>
                            <h3 className="text-lg font-bold text-gray-900 mb-2">Smart Organization</h3>
                            <p className="text-gray-600">Organize effortlessly with shelves and folders. Find what you need instantly with our powerful search.</p>
                        </div>
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                            <div className="w-12 h-12 rounded-lg bg-purple-100 flex items-center justify-center mb-4">
                                <div className="icon-cloud text-purple-600 text-xl"></div>
                            </div>
                            <h3 className="text-lg font-bold text-gray-900 mb-2">Cloud Backup</h3>
                            <p className="text-gray-600">Automatic synchronization with cloud storage prevents data loss from hardware failures.</p>
                        </div>
                    </div>
                </div>
            </div>
        </main>

        <Footer />
      </div>
    );
  } catch (error) {
    console.error('App component error:', error);
    return null;
  }
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<ErrorBoundary><App /></ErrorBoundary>);