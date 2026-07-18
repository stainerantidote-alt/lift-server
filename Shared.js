const Navbar = () => {
    return (
        <nav className="bg-white border-b border-gray-200 sticky top-0 z-50" data-name="Navbar" data-file="components/Shared.js">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16">
                    <div className="flex items-center">
                        <a href="index.html" className="flex items-center gap-2">
                            <img src="https://app.trickle.so/storage/public/images/usr_16d7714760000001/ea7aa59c-1239-4095-9dc3-2ee4726a0278.jpeg" alt="Lift Media Team Logo" className="h-10 object-contain rounded-md" />
                            <span className="font-bold text-xl text-[var(--secondary)]">LIFT</span>
                            <span className="font-bold text-xl text-[var(--primary)]">MEDIA</span>
                        </a>
                    </div>
                    <div className="flex items-center gap-4">
                        <a href="guest.html" className="text-gray-600 hover:text-gray-900 font-medium">Guest Upload</a>
                        <a href="login.html" className="btn btn-primary">Member Login</a>
                    </div>
                </div>
            </div>
        </nav>
    );
};

const Footer = () => {
    return (
        <footer className="bg-white border-t border-gray-200 py-8 mt-auto" data-name="Footer" data-file="components/Shared.js">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-4">
                <div className="flex items-center gap-2">
                    <img src="https://app.trickle.so/storage/public/images/usr_16d7714760000001/ea7aa59c-1239-4095-9dc3-2ee4726a0278.jpeg" alt="Lift Media Team Logo" className="h-6 object-contain rounded-sm" />
                    <span className="font-bold text-gray-900">Lift Media Team</span>
                </div>
                <p className="text-gray-500 text-sm">© 2026 Lift Media Team. All rights reserved.</p>
            </div>
        </footer>
    );
};