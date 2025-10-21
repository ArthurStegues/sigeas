// Sistema de autenticação
const auth = {
    currentUser: null,
    
    // Fazer login
    login: function(username, password) {
        const user = dataUtils.findUser(username, password);
        
        if (user) {
            this.currentUser = user;
            localStorage.setItem('currentUser', JSON.stringify(user));
            return { success: true, user: user };
        } else {
            return { success: false, message: 'Usuário ou senha inválidos' };
        }
    },
    
    // Fazer logout
    logout: function() {
        this.currentUser = null;
        localStorage.removeItem('currentUser');
        this.showLoginScreen();
    },
    
    // Verificar se está logado
    isLoggedIn: function() {
        return this.currentUser !== null;
    },
    
    // Carregar usuário do localStorage
    loadUserFromStorage: function() {
        const storedUser = localStorage.getItem('currentUser');
        if (storedUser) {
            this.currentUser = JSON.parse(storedUser);
            return true;
        }
        return false;
    },
    
    // Mostrar tela de login
    showLoginScreen: function() {
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        document.getElementById('login-screen').classList.add('active');
    },
    
    // Redirecionar para o painel correto baseado no role
    redirectToPanel: function() {
        if (!this.currentUser) {
            this.showLoginScreen();
            return;
        }
        
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        
        switch (this.currentUser.role) {
            case 'admin':
                document.getElementById('admin-screen').classList.add('active');
                document.getElementById('admin-username').textContent = this.currentUser.name;
                if (window.adminPanel) {
                    adminPanel.init();
                }
                break;
                
            case 'teacher':
                document.getElementById('teacher-screen').classList.add('active');
                document.getElementById('teacher-username').textContent = this.currentUser.name;
                if (window.teacherPanel) {
                    teacherPanel.init();
                }
                break;
                
            case 'student':
                document.getElementById('student-screen').classList.add('active');
                document.getElementById('student-username').textContent = this.currentUser.name;
                if (window.studentPanel) {
                    studentPanel.init();
                }
                break;
                
            default:
                this.showLoginScreen();
        }
    },
    
    // Inicializar sistema de autenticação
    init: function() {
        // Verificar se há usuário logado no localStorage
        if (this.loadUserFromStorage()) {
            this.redirectToPanel();
        } else {
            this.showLoginScreen();
        }
        
        // Event listener para o formulário de login
        const loginForm = document.getElementById('login-form');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                
                const username = document.getElementById('username').value;
                const password = document.getElementById('password').value;
                const errorDiv = document.getElementById('login-error');
                
                const result = this.login(username, password);
                
                if (result.success) {
                    errorDiv.style.display = 'none';
                    this.redirectToPanel();
                } else {
                    errorDiv.textContent = result.message;
                    errorDiv.style.display = 'block';
                }
            });
        }
        
        // Event listeners para botões de logout
        const logoutButtons = [
            'logout-btn',
            'teacher-logout-btn', 
            'student-logout-btn'
        ];
        
        logoutButtons.forEach(buttonId => {
            const button = document.getElementById(buttonId);
            if (button) {
                button.addEventListener('click', () => {
                    this.logout();
                });
            }
        });
    }
};

// Expor auth globalmente
window.auth = auth;
