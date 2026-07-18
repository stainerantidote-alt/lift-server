# Lift Media Server

A secure digital media storage and cloud backup platform.

## Features implemented
- **Homepage:** Landing page with branding and access points.
- **Login Portal:** Uses usernames and passwords to securely direct users to appropriate roles (Admin vs Member).
- **Guest Upload:** A dedicated portal for guests to drag-and-drop files without accessing the system.
- **Admin Dashboard:** Includes an exclusive "Review Bucket" (Inbox) for sorting new guest content, a functional "User Management" module for viewing/editing user credentials, and a "Cloud Backup" module with simulated Gmail connection.
- **Member Dashboard:** Members can access, browse, and download approved content, and manage their own account settings.
- **Dynamic Content:** Shelves and User accounts can be actively created and deleted within the prototype (persisted via Local Storage). Default initial setup contains only an admin account for `gabriel`.

## Tech Stack
- Frontend: React 18, TailwindCSS
- Icons: Lucide

*Note: As this is a frontend prototype, authentication, file storage, and database features are simulated visually.*