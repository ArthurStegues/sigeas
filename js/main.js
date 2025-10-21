// Arquivo principal da aplicação
const app = {
    // Inicializar aplicação
    init: function() {
        // Aguardar carregamento completo do DOM
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                this.setup();
            });
        } else {
            this.setup();
        }
    },
    
    // Configurar aplicação
    setup: function() {
        // Inicializar sistema de autenticação
        auth.init();
        
        // Configurar navegação dos painéis
        this.setupNavigation();
        
        // Configurar modal
        this.setupModal();
        
        // Configurar responsividade mobile
        this.setupMobileNavigation();
    },
    
    // Configurar navegação entre seções dos painéis
    setupNavigation: function() {
        // Navegação do painel admin
        const adminNavLinks = document.querySelectorAll('#admin-screen .nav-link');
        adminNavLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                this.switchSection('admin-screen', link.dataset.section, link);
            });
        });
        
        // Navegação do painel professor
        const teacherNavLinks = document.querySelectorAll('#teacher-screen .nav-link');
        teacherNavLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                this.switchSection('teacher-screen', link.dataset.section, link);
            });
        });
        
        // Navegação do painel aluno
        const studentNavLinks = document.querySelectorAll('#student-screen .nav-link');
        studentNavLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                this.switchSection('student-screen', link.dataset.section, link);
            });
        });
    },
    
    // Trocar seção ativa
    switchSection: function(screenId, sectionName, activeLink) {
        const screen = document.getElementById(screenId);
        
        // Remover classe active de todas as seções
        screen.querySelectorAll('.content-section').forEach(section => {
            section.classList.remove('active');
        });
        
        // Remover classe active de todos os links
        screen.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });
        
        // Ativar seção e link correspondentes
        const targetSection = document.getElementById(sectionName + '-section');
        if (targetSection) {
            targetSection.classList.add('active');
        }
        
        if (activeLink) {
            activeLink.classList.add('active');
        }
        
        // Chamar função específica da seção se existir
        this.handleSectionSwitch(screenId, sectionName);
    },
    
    // Lidar com mudanças específicas de seção
    handleSectionSwitch: function(screenId, sectionName) {
        switch (screenId) {
            case 'admin-screen':
                if (window.adminPanel) {
                    switch (sectionName) {
                        case 'turmas':
                            adminPanel.loadTurmas();
                            break;
                        case 'professores':
                            adminPanel.loadProfessores();
                            break;
                        case 'alunos':
                            adminPanel.loadAlunos();
                            break;
                    }
                }
                break;
                
            case 'teacher-screen':
                if (window.teacherPanel) {
                    switch (sectionName) {
                        case 'minhas-turmas':
                            teacherPanel.loadMinhasTurmas();
                            break;
                        case 'chamada':
                            teacherPanel.loadChamada();
                            break;
                        case 'notas':
                            teacherPanel.loadNotas();
                            break;
                    }
                }
                break;
                
            case 'student-screen':
                if (window.studentPanel) {
                    switch (sectionName) {
                        case 'minha-turma':
                            studentPanel.loadMinhaTurma();
                            break;
                        case 'presencas':
                            studentPanel.loadPresencas();
                            break;
                        case 'minhas-notas':
                            studentPanel.loadMinhasNotas();
                            break;
                    }
                }
                break;
        }
    },
    
    // Configurar modal
    setupModal: function() {
        const modal = document.getElementById('modal');
        const closeBtn = modal.querySelector('.close');
        
        // Fechar modal ao clicar no X
        closeBtn.addEventListener('click', () => {
            this.closeModal();
        });
        
        // Fechar modal ao clicar fora dele
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                this.closeModal();
            }
        });
        
        // Fechar modal com ESC
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal.classList.contains('active')) {
                this.closeModal();
            }
        });
    },
    
    // Abrir modal
    openModal: function(content) {
        const modal = document.getElementById('modal');
        const modalBody = document.getElementById('modal-body');
        
        modalBody.innerHTML = content;
        modal.classList.add('active');
        
        // Focar no primeiro input se existir
        const firstInput = modalBody.querySelector('input, select, textarea');
        if (firstInput) {
            setTimeout(() => firstInput.focus(), 100);
        }
    },
    
    // Fechar modal
    closeModal: function() {
        const modal = document.getElementById('modal');
        modal.classList.remove('active');
    },
    
    // Configurar navegação mobile
    setupMobileNavigation: function() {
        // Adicionar botão de menu mobile se necessário
        if (window.innerWidth <= 768) {
            this.addMobileMenuButton();
        }
        
        // Listener para mudanças de tamanho da tela
        window.addEventListener('resize', () => {
            if (window.innerWidth <= 768) {
                this.addMobileMenuButton();
            } else {
                this.removeMobileMenuButton();
            }
        });
    },
    
    // Adicionar botão de menu mobile
    addMobileMenuButton: function() {
        const headers = document.querySelectorAll('.header-content');
        
        headers.forEach(header => {
            if (!header.querySelector('.mobile-menu-btn')) {
                const menuBtn = document.createElement('button');
                menuBtn.className = 'mobile-menu-btn btn btn-secondary';
                menuBtn.innerHTML = '☰';
                menuBtn.style.display = 'block';
                
                menuBtn.addEventListener('click', () => {
                    const sidebar = header.closest('.screen').querySelector('.sidebar');
                    sidebar.classList.toggle('mobile-open');
                });
                
                header.insertBefore(menuBtn, header.firstChild);
            }
        });
    },
    
    // Remover botão de menu mobile
    removeMobileMenuButton: function() {
        const menuBtns = document.querySelectorAll('.mobile-menu-btn');
        menuBtns.forEach(btn => btn.remove());
        
        const sidebars = document.querySelectorAll('.sidebar');
        sidebars.forEach(sidebar => sidebar.classList.remove('mobile-open'));
    },
    
    // Utilitários
    utils: {
        // Formatar data para exibição
        formatDate: function(dateString) {
            const date = new Date(dateString);
            return date.toLocaleDateString('pt-BR');
        },
        
        // Formatar data para input
        formatDateForInput: function(dateString) {
            const date = new Date(dateString);
            return date.toISOString().split('T')[0];
        },
        
        // Mostrar notificação
        showNotification: function(message, type = 'success') {
            // Criar elemento de notificação
            const notification = document.createElement('div');
            notification.className = `notification notification-${type}`;
            notification.textContent = message;
            
            // Estilos inline para a notificação
            Object.assign(notification.style, {
                position: 'fixed',
                top: '20px',
                right: '20px',
                padding: '12px 20px',
                borderRadius: '8px',
                color: 'white',
                fontWeight: '500',
                zIndex: '3000',
                transform: 'translateX(100%)',
                transition: 'transform 0.3s ease',
                backgroundColor: type === 'success' ? '#10B981' : '#EF4444'
            });
            
            document.body.appendChild(notification);
            
            // Animar entrada
            setTimeout(() => {
                notification.style.transform = 'translateX(0)';
            }, 100);
            
            // Remover após 3 segundos
            setTimeout(() => {
                notification.style.transform = 'translateX(100%)';
                setTimeout(() => {
                    if (notification.parentNode) {
                        notification.parentNode.removeChild(notification);
                    }
                }, 300);
            }, 3000);
        },
        
        // Confirmar ação
        confirm: function(message, callback) {
            const confirmed = window.confirm(message);
            if (confirmed && callback) {
                callback();
            }
            return confirmed;
        }
    }
};

// Expor app globalmente
window.app = app;

// Inicializar aplicação
app.init();
