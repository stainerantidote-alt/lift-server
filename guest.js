class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) { return { hasError: true, error }; }
  componentDidCatch(error, errorInfo) { console.error('ErrorBoundary caught an error:', error, errorInfo.componentStack); }
  render() {
    if (this.state.hasError) return (<div>Error loading guest portal.</div>);
    return this.props.children;
  }
}

function GuestPortal() {
  const [dragActive, setDragActive] = React.useState(false);
  const [files, setFiles] = React.useState([]);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFiles(e.target.files);
    }
  };

  const handleFiles = (newFiles) => {
    const fileArray = Array.from(newFiles).map(file => ({
        name: file.name,
        size: (file.size / (1024 * 1024)).toFixed(2) + ' MB',
        type: file.type.split('/')[0],
        status: 'uploading'
    }));
    
    setFiles(prev => [...fileArray, ...prev]);
    
    // Simulate upload progress and push to admin bucket
    setTimeout(() => {
        setFiles(prev => prev.map(f => ({...f, status: 'completed'})));
        
        // Push to local storage for Admin bucket to read
        const existingBucket = JSON.parse(localStorage.getItem('lift_bucket_items') || '[]');
        const newBucketItems = fileArray.map(f => ({
            id: Date.now() + Math.random(),
            name: f.name,
            size: f.size,
            date: 'Just now'
        }));
        localStorage.setItem('lift_bucket_items', JSON.stringify([...newBucketItems, ...existingBucket]));
        
    }, 2000);
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50" data-name="GuestPortal" data-file="guest.js">
      <Navbar />
      <div className="flex-grow max-w-4xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
            <div className="text-center mb-8">
                <h1 className="text-2xl font-bold text-gray-900 mb-2">Guest Media Upload</h1>
                <p className="text-gray-500">Securely upload photos and videos to the Lift Media Server. Uploads are strictly private.</p>
            </div>

            <div 
                className={`border-2 border-dashed rounded-xl p-12 text-center transition-colors ${dragActive ? 'border-[var(--primary)] bg-[var(--primary)] bg-opacity-5' : 'border-gray-300 bg-gray-50 hover:bg-gray-100'}`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
            >
                <div className="icon-cloud-upload text-4xl text-[var(--primary)] mb-4 mx-auto"></div>
                <p className="text-gray-700 font-medium mb-1">Drag and drop your files here</p>
                <p className="text-gray-500 text-sm mb-4">Supports JPG, PNG, MP4, MOV up to 500MB</p>
                
                <input 
                    type="file" 
                    id="file-upload" 
                    multiple 
                    className="hidden" 
                    onChange={handleChange}
                    accept="image/*,video/*"
                />
                <label htmlFor="file-upload" className="btn btn-primary cursor-pointer">
                    Browse Files
                </label>
            </div>

            {files.length > 0 && (
                <div className="mt-8">
                    <h3 className="font-semibold text-gray-700 mb-4">Recent Uploads</h3>
                    <div className="space-y-3">
                        {files.map((file, i) => (
                            <div key={i} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-100">
                                <div className="flex items-center gap-3">
                                    <div className={`p-2 rounded ${file.type === 'image' ? 'bg-green-100 text-green-600' : 'bg-purple-100 text-purple-600'}`}>
                                        <div className={file.type === 'image' ? 'icon-image' : 'icon-video'}></div>
                                    </div>
                                    <div>
                                        <p className="font-medium text-gray-900 text-sm">{file.name}</p>
                                        <p className="text-xs text-gray-500">{file.size}</p>
                                    </div>
                                </div>
                                <div>
                                    {file.status === 'uploading' ? (
                                        <span className="text-blue-500 text-sm flex items-center gap-1">
                                            <div className="icon-loader animate-spin"></div> Uploading...
                                        </span>
                                    ) : (
                                        <span className="text-green-600 text-sm flex items-center gap-1">
                                            <div className="icon-circle-check"></div> Complete
                                        </span>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
      </div>
      <Footer />
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<ErrorBoundary><GuestPortal /></ErrorBoundary>);