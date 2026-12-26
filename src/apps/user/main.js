class UserProfile {
            constructor() {
                this.currentSection = 'profile';
                this.userData = this.loadUserData();
                this.sessionStart = Date.now();
                
                this.initializeElements();
                this.bindEvents();
                this.loadUserProfile();
                this.generateActivityLog();
                this.updateSessionTime();
                
                // Update session time every minute
                setInterval(() => this.updateSessionTime(), 60000);
            }
            
            initializeElements() {
                this.navItems = document.querySelectorAll('.nav-item');
                this.sections = document.querySelectorAll('.section');
                this.sectionTitle = document.getElementById('section-title');
                this.sectionDescription = document.getElementById('section-description');
                this.displayName = document.getElementById('display-name');
                this.memberSince = document.getElementById('member-since');
                this.lastLogin = document.getElementById('last-login');
                this.activityList = document.getElementById('activity-list');
            }
            
            bindEvents() {
                // Navigation
                this.navItems.forEach(item => {
                    item.addEventListener('click', () => {
                        const section = item.dataset.section;
                        this.switchSection(section);
                    });
                });
                
                // Form submissions
                document.getElementById('profile-form').addEventListener('submit', (e) => {
                    e.preventDefault();
                    this.saveProfile();
                });
                
                document.getElementById('password-form').addEventListener('submit', (e) => {
                    e.preventDefault();
                    this.changePassword();
                });
                
                document.getElementById('save-preferences').addEventListener('click', () => {
                    this.savePreferences();
                });
                
                document.getElementById('logout-btn').addEventListener('click', () => {
                    this.logout();
                });
            }
            
            switchSection(sectionName) {
                // Update navigation
                this.navItems.forEach(item => {
                    item.classList.remove('bg-blue-50', 'text-blue-700');
                    item.classList.add('text-gray-700');
                });
                
                const activeItem = document.querySelector(`[data-section="${sectionName}"]`);
                if (activeItem) {
                    activeItem.classList.remove('text-gray-700');
                    activeItem.classList.add('bg-blue-50', 'text-blue-700');
                }
                
                // Hide all sections
                this.sections.forEach(section => {
                    section.classList.add('hidden');
                });
                
                // Show active section
                const activeSection = document.getElementById(`${sectionName}-section`);
                if (activeSection) {
                    activeSection.classList.remove('hidden');
                }
                
                // Update header
                this.updateSectionHeader(sectionName);
                this.currentSection = sectionName;
            }
            
            updateSectionHeader(sectionName) {
                const headers = {
                    profile: {
                        title: 'Profile Information',
                        description: 'Manage your personal information and account details'
                    },
                    preferences: {
                        title: 'Preferences',
                        description: 'Customize your DeepBlueOS experience'
                    },
                    security: {
                        title: 'Security',
                        description: 'Manage your password and security settings'
                    },
                    activity: {
                        title: 'Activity Log',
                        description: 'View your recent activity and login history'
                    },
                    stats: {
                        title: 'Statistics',
                        description: 'Your usage statistics and analytics'
                    }
                };
                
                const header = headers[sectionName];
                if (header) {
                    this.sectionTitle.textContent = header.title;
                    this.sectionDescription.textContent = header.description;
                }
            }
            
            loadUserData() {
                const saved = localStorage.getItem('deepblue-user-data');
                if (saved) {
                    return JSON.parse(saved);
                }
                
                return {
                    name: 'User Name',
                    username: 'username',
                    email: 'user@deepblueos.com',
                    bio: 'DeepBlueOS user exploring the web-based operating system experience.',
                    memberSince: new Date().toLocaleDateString(),
                    lastLogin: new Date().toLocaleString(),
                    preferences: {
                        theme: 'light',
                        language: 'en',
                        emailNotifications: true,
                        desktopNotifications: true,
                        soundNotifications: false
                    },
                    stats: {
                        totalLogins: Math.floor(Math.random() * 50) + 20,
                        appsUsed: Math.floor(Math.random() * 10) + 5,
                        filesCreated: Math.floor(Math.random() * 30) + 10
                    },
                    activity: []
                };
            }
            
            saveUserData() {
                localStorage.setItem('deepblue-user-data', JSON.stringify(this.userData));
            }
            
            loadUserProfile() {
                // Load profile information
                document.getElementById('name-input').value = this.userData.name;
                document.getElementById('username-input').value = this.userData.username;
                document.getElementById('email-input').value = this.userData.email;
                document.getElementById('bio-input').value = this.userData.bio;
                
                // Update display elements
                this.displayName.textContent = this.userData.name;
                this.memberSince.textContent = this.userData.memberSince;
                this.lastLogin.textContent = this.userData.lastLogin;
                
                // Load preferences
                document.getElementById('theme-preference').value = this.userData.preferences.theme;
                document.getElementById('language-preference').value = this.userData.preferences.language;
                document.getElementById('email-notifications').checked = this.userData.preferences.emailNotifications;
                document.getElementById('desktop-notifications').checked = this.userData.preferences.desktopNotifications;
                document.getElementById('sound-notifications').checked = this.userData.preferences.soundNotifications;
                
                // Load statistics
                document.getElementById('total-logins').textContent = this.userData.stats.totalLogins;
                document.getElementById('../apps-used').textContent = this.userData.stats.appsUsed;
                document.getElementById('files-created').textContent = this.userData.stats.filesCreated;
            }
            
            saveProfile() {
                this.userData.name = document.getElementById('name-input').value;
                this.userData.username = document.getElementById('username-input').value;
                this.userData.email = document.getElementById('email-input').value;
                this.userData.bio = document.getElementById('bio-input').value;
                
                // Update display elements
                this.displayName.textContent = this.userData.name;
                
                this.saveUserData();
                this.showNotification('Profile updated successfully!', 'success');
                this.addActivity('Updated profile information');
            }
            
            savePreferences() {
                this.userData.preferences = {
                    theme: document.getElementById('theme-preference').value,
                    language: document.getElementById('language-preference').value,
                    emailNotifications: document.getElementById('email-notifications').checked,
                    desktopNotifications: document.getElementById('desktop-notifications').checked,
                    soundNotifications: document.getElementById('sound-notifications').checked
                };
                
                this.saveUserData();
                this.showNotification('Preferences saved successfully!', 'success');
                this.addActivity('Updated preferences');
            }
            
            changePassword() {
                // In a real application, this would validate the current password
                // and update it on the server
                this.showNotification('Password changed successfully!', 'success');
                this.addActivity('Changed password');
                
                // Clear password fields
                document.querySelectorAll('#password-form input[type="password"]').forEach(input => {
                    input.value = '';
                });
            }
            
            generateActivityLog() {
                const activities = [
                    'Logged into DeepBlueOS',
                    'Opened Calculator app',
                    'Created new note',
                    'Changed system theme',
                    'Opened File Manager',
                    'Updated profile picture',
                    'Opened Terminal',
                    'Created new folder',
                    'Opened Settings',
                    'Saved document'
                ];
                
                // Generate some random recent activities
                for (let i = 0; i < 5; i++) {
                    const activity = activities[Math.floor(Math.random() * activities.length)];
                    const time = new Date(Date.now() - Math.random() * 24 * 60 * 60 * 1000);
                    this.userData.activity.unshift({
                        action: activity,
                        timestamp: time.toISOString()
                    });
                }
                
                this.renderActivityLog();
                this.saveUserData();
            }
            
            renderActivityLog() {
                this.activityList.innerHTML = '';
                
                this.userData.activity.slice(0, 10).forEach(activity => {
                    const time = new Date(activity.timestamp);
                    const timeString = time.toLocaleString();
                    
                    const activityElement = document.createElement('div');
                    activityElement.className = 'flex items-center justify-between py-3 border-b border-gray-100 last:border-b-0';
                    activityElement.innerHTML = `
                        <div class="flex items-center">
                            <div class="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>
                            <span class="text-gray-900">${activity.action}</span>
                        </div>
                        <span class="text-gray-500 text-sm">${timeString}</span>
                    `;
                    
                    this.activityList.appendChild(activityElement);
                });
            }
            
            addActivity(action) {
                this.userData.activity.unshift({
                    action: action,
                    timestamp: new Date().toISOString()
                });
                
                // Keep only last 50 activities
                if (this.userData.activity.length > 50) {
                    this.userData.activity = this.userData.activity.slice(0, 50);
                }
                
                this.renderActivityLog();
                this.saveUserData();
            }
            
            updateSessionTime() {
                const elapsed = Date.now() - this.sessionStart;
                const hours = Math.floor(elapsed / (1000 * 60 * 60));
                const minutes = Math.floor((elapsed % (1000 * 60 * 60)) / (1000 * 60));
                
                const sessionTimeElement = document.getElementById('session-time');
                if (sessionTimeElement) {
                    sessionTimeElement.textContent = `${hours}h ${minutes}m`;
                }
            }
            
            showNotification(message, type = 'info') {
                // Create notification element
                const notification = document.createElement('div');
                notification.className = `fixed top-4 right-4 p-4 rounded-lg shadow-lg z-50 transition-all duration-300 ${
                    type === 'success' ? 'bg-green-500 text-white' : 
                    type === 'error' ? 'bg-red-500 text-white' : 
                    'bg-blue-500 text-white'
                }`;
                notification.textContent = message;
                
                document.body.appendChild(notification);
                
                // Remove notification after 3 seconds
                setTimeout(() => {
                    notification.style.opacity = '0';
                    notification.style.transform = 'translateX(100%)';
                    setTimeout(() => {
                        document.body.removeChild(notification);
                    }, 300);
                }, 3000);
            }
            
            logout() {
                if (confirm('Are you sure you want to logout?')) {
                    this.addActivity('Logged out of DeepBlueOS');
                    this.showNotification('Logging out...', 'info');
                    
                    setTimeout(() => {
                        // In a real app, this would redirect to login
                        window.parent.location.reload();
                    }, 1500);
                }
            }
        }
        
        // Initialize the user profile app
        const userProfile = new UserProfile();
        
        // Set active navigation item on load
        document.querySelector('[data-section="profile"]').classList.add('bg-blue-50', 'text-blue-700');
