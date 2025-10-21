// Painel do Administrador
const adminPanel = {
    // Inicializar painel
    init: function() {
        this.setupEventListeners();
        this.loadTurmas(); // Carregar turmas por padrão
    },
    
    // Configurar event listeners
    setupEventListeners: function() {
        // Botões de adicionar
        document.getElementById('add-turma-btn')?.addEventListener('click', () => {
            this.showTurmaForm();
        });
        
        document.getElementById('add-professor-btn')?.addEventListener('click', () => {
            this.showProfessorForm();
        });
        
        document.getElementById('add-aluno-btn')?.addEventListener('click', () => {
            this.showAlunoForm();
        });
    },
    
    // === GERENCIAMENTO DE TURMAS ===
    loadTurmas: function() {
        const container = document.getElementById('turmas-list');
        if (!container) return;
        
        const turmas = mockData.turmas;
        
        if (turmas.length === 0) {
            container.innerHTML = '<p class="text-secondary">Nenhuma turma cadastrada.</p>';
            return;
        }
        
        container.innerHTML = turmas.map(turma => {
            const professor = dataUtils.getUserById(turma.professorId);
            const professorNome = professor ? professor.name : 'Não atribuído';
            
            return `
                <div class="data-card">
                    <div class="card-header">
                        <div>
                            <h3 class="card-title">${turma.nome}</h3>
                            <p class="card-content">Código: ${turma.codigo}</p>
                        </div>
                        <div class="card-actions">
                            <button class="btn btn-small btn-secondary" onclick="adminPanel.editTurma(${turma.id})">
                                Editar
                            </button>
                            <button class="btn btn-small btn-danger" onclick="adminPanel.deleteTurma(${turma.id})">
                                Excluir
                            </button>
                        </div>
                    </div>
                    <div class="card-content">
                        <p><strong>Descrição:</strong> ${turma.descricao}</p>
                        <p><strong>Professor:</strong> ${professorNome}</p>
                        <p><strong>Período:</strong> ${app.utils.formatDate(turma.dataInicio)} - ${app.utils.formatDate(turma.dataFim)}</p>
                        <p><strong>Status:</strong> 
                            <span class="status-badge ${turma.ativa ? 'status-presente' : 'status-ausente'}">
                                ${turma.ativa ? 'Ativa' : 'Inativa'}
                            </span>
                        </p>
                    </div>
                </div>
            `;
        }).join('');
    },
    
    showTurmaForm: function(turma = null) {
        const isEdit = turma !== null;
        const professores = mockData.users.filter(user => user.role === 'teacher');
        
        const formContent = `
            <form class="modal-form" id="turma-form">
                <h3>${isEdit ? 'Editar' : 'Adicionar'} Turma</h3>
                
                <div class="form-group">
                    <label for="turma-nome">Nome da Turma</label>
                    <input type="text" id="turma-nome" name="nome" value="${turma?.nome || ''}" required>
                </div>
                
                <div class="form-group">
                    <label for="turma-codigo">Código</label>
                    <input type="text" id="turma-codigo" name="codigo" value="${turma?.codigo || ''}" required>
                </div>
                
                <div class="form-group">
                    <label for="turma-descricao">Descrição</label>
                    <textarea id="turma-descricao" name="descricao" rows="3">${turma?.descricao || ''}</textarea>
                </div>
                
                <div class="form-group">
                    <label for="turma-professor">Professor</label>
                    <select id="turma-professor" name="professorId">
                        <option value="">Selecione um professor</option>
                        ${professores.map(prof => `
                            <option value="${prof.id}" ${turma?.professorId === prof.id ? 'selected' : ''}>
                                ${prof.name}
                            </option>
                        `).join('')}
                    </select>
                </div>
                
                <div class="form-group">
                    <label for="turma-data-inicio">Data de Início</label>
                    <input type="date" id="turma-data-inicio" name="dataInicio" 
                           value="${turma ? app.utils.formatDateForInput(turma.dataInicio) : ''}" required>
                </div>
                
                <div class="form-group">
                    <label for="turma-data-fim">Data de Fim</label>
                    <input type="date" id="turma-data-fim" name="dataFim" 
                           value="${turma ? app.utils.formatDateForInput(turma.dataFim) : ''}" required>
                </div>
                
                <div class="form-group">
                    <label>
                        <input type="checkbox" id="turma-ativa" name="ativa" ${turma?.ativa !== false ? 'checked' : ''}>
                        Turma Ativa
                    </label>
                </div>
                
                <div class="form-group" style="display: flex; gap: 12px; margin-top: 24px;">
                    <button type="submit" class="btn btn-primary" style="flex: 1;">
                        ${isEdit ? 'Atualizar' : 'Criar'} Turma
                    </button>
                    <button type="button" class="btn btn-secondary" onclick="app.closeModal()" style="flex: 1;">
                        Cancelar
                    </button>
                </div>
            </form>
        `;
        
        app.openModal(formContent);
        
        // Event listener para o formulário
        document.getElementById('turma-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveTurma(turma?.id);
        });
    },
    
    saveTurma: function(turmaId = null) {
        const form = document.getElementById('turma-form');
        const formData = new FormData(form);
        
        const turmaData = {
            nome: formData.get('nome'),
            codigo: formData.get('codigo'),
            descricao: formData.get('descricao'),
            professorId: parseInt(formData.get('professorId')) || null,
            dataInicio: formData.get('dataInicio'),
            dataFim: formData.get('dataFim'),
            ativa: formData.has('ativa')
        };
        
        if (turmaId) {
            dataUtils.updateTurma(turmaId, turmaData);
            app.utils.showNotification('Turma atualizada com sucesso!');
        } else {
            dataUtils.addTurma(turmaData);
            app.utils.showNotification('Turma criada com sucesso!');
        }
        
        app.closeModal();
        this.loadTurmas();
    },
    
    editTurma: function(turmaId) {
        const turma = dataUtils.getTurmaById(turmaId);
        if (turma) {
            this.showTurmaForm(turma);
        }
    },
    
    deleteTurma: function(turmaId) {
        const turma = dataUtils.getTurmaById(turmaId);
        if (!turma) return;
        
        app.utils.confirm(`Tem certeza que deseja excluir a turma "${turma.nome}"?`, () => {
            dataUtils.deleteTurma(turmaId);
            app.utils.showNotification('Turma excluída com sucesso!');
            this.loadTurmas();
        });
    },
    
    // === GERENCIAMENTO DE PROFESSORES ===
    loadProfessores: function() {
        const container = document.getElementById('professores-list');
        if (!container) return;
        
        const professores = mockData.users.filter(user => user.role === 'teacher');
        
        if (professores.length === 0) {
            container.innerHTML = '<p class="text-secondary">Nenhum professor cadastrado.</p>';
            return;
        }
        
        container.innerHTML = professores.map(professor => {
            const professorData = mockData.professores.find(p => p.id === professor.id);
            const turmasCount = professorData?.turmasIds?.length || 0;
            
            return `
                <div class="data-card">
                    <div class="card-header">
                        <div>
                            <h3 class="card-title">${professor.name}</h3>
                            <p class="card-content">${professor.email}</p>
                        </div>
                        <div class="card-actions">
                            <button class="btn btn-small btn-secondary" onclick="adminPanel.editProfessor(${professor.id})">
                                Editar
                            </button>
                            <button class="btn btn-small btn-danger" onclick="adminPanel.deleteProfessor(${professor.id})">
                                Excluir
                            </button>
                        </div>
                    </div>
                    <div class="card-content">
                        <p><strong>Especialidade:</strong> ${professorData?.especialidade || 'Não informado'}</p>
                        <p><strong>Formação:</strong> ${professorData?.formacao || 'Não informado'}</p>
                        <p><strong>Experiência:</strong> ${professorData?.experiencia || 'Não informado'}</p>
                        <p><strong>Turmas:</strong> ${turmasCount} turma(s)</p>
                    </div>
                </div>
            `;
        }).join('');
    },
    
    showProfessorForm: function(professor = null) {
        const isEdit = professor !== null;
        const professorData = professor ? mockData.professores.find(p => p.id === professor.id) : null;
        
        const formContent = `
            <form class="modal-form" id="professor-form">
                <h3>${isEdit ? 'Editar' : 'Adicionar'} Professor</h3>
                
                <div class="form-group">
                    <label for="professor-name">Nome Completo</label>
                    <input type="text" id="professor-name" name="name" value="${professor?.name || ''}" required>
                </div>
                
                <div class="form-group">
                    <label for="professor-email">Email</label>
                    <input type="email" id="professor-email" name="email" value="${professor?.email || ''}" required>
                </div>
                
                <div class="form-group">
                    <label for="professor-username">Usuário</label>
                    <input type="text" id="professor-username" name="username" value="${professor?.username || ''}" required>
                </div>
                
                <div class="form-group">
                    <label for="professor-password">Senha</label>
                    <input type="password" id="professor-password" name="password" 
                           value="${professor?.password || ''}" ${isEdit ? '' : 'required'}>
                    ${isEdit ? '<small>Deixe em branco para manter a senha atual</small>' : ''}
                </div>
                
                <div class="form-group">
                    <label for="professor-especialidade">Especialidade</label>
                    <input type="text" id="professor-especialidade" name="especialidade" 
                           value="${professorData?.especialidade || ''}">
                </div>
                
                <div class="form-group">
                    <label for="professor-formacao">Formação</label>
                    <input type="text" id="professor-formacao" name="formacao" 
                           value="${professorData?.formacao || ''}">
                </div>
                
                <div class="form-group">
                    <label for="professor-experiencia">Experiência</label>
                    <input type="text" id="professor-experiencia" name="experiencia" 
                           value="${professorData?.experiencia || ''}">
                </div>
                
                <div class="form-group" style="display: flex; gap: 12px; margin-top: 24px;">
                    <button type="submit" class="btn btn-primary" style="flex: 1;">
                        ${isEdit ? 'Atualizar' : 'Criar'} Professor
                    </button>
                    <button type="button" class="btn btn-secondary" onclick="app.closeModal()" style="flex: 1;">
                        Cancelar
                    </button>
                </div>
            </form>
        `;
        
        app.openModal(formContent);
        
        // Event listener para o formulário
        document.getElementById('professor-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveProfessor(professor?.id);
        });
    },
    
    saveProfessor: function(professorId = null) {
        const form = document.getElementById('professor-form');
        const formData = new FormData(form);
        
        const userData = {
            name: formData.get('name'),
            email: formData.get('email'),
            username: formData.get('username')
        };
        
        const password = formData.get('password');
        if (password || !professorId) {
            userData.password = password;
        }
        
        const professorData = {
            especialidade: formData.get('especialidade'),
            formacao: formData.get('formacao'),
            experiencia: formData.get('experiencia')
        };
        
        if (professorId) {
            dataUtils.updateProfessor(professorId, userData, professorData);
            app.utils.showNotification('Professor atualizado com sucesso!');
        } else {
            dataUtils.addProfessor(userData, professorData);
            app.utils.showNotification('Professor criado com sucesso!');
        }
        
        app.closeModal();
        this.loadProfessores();
    },
    
    editProfessor: function(professorId) {
        const professor = dataUtils.getUserById(professorId);
        if (professor) {
            this.showProfessorForm(professor);
        }
    },
    
    deleteProfessor: function(professorId) {
        const professor = dataUtils.getUserById(professorId);
        if (!professor) return;
        
        app.utils.confirm(`Tem certeza que deseja excluir o professor "${professor.name}"?`, () => {
            dataUtils.deleteProfessor(professorId);
            app.utils.showNotification('Professor excluído com sucesso!');
            this.loadProfessores();
        });
    },
    
    // === GERENCIAMENTO DE ALUNOS ===
    loadAlunos: function() {
        const container = document.getElementById('alunos-list');
        if (!container) return;
        
        const alunos = mockData.users.filter(user => user.role === 'student');
        
        if (alunos.length === 0) {
            container.innerHTML = '<p class="text-secondary">Nenhum aluno cadastrado.</p>';
            return;
        }
        
        container.innerHTML = alunos.map(aluno => {
            const alunoData = mockData.alunos.find(a => a.id === aluno.id);
            const turma = alunoData ? dataUtils.getTurmaById(alunoData.turmaId) : null;
            
            return `
                <div class="data-card">
                    <div class="card-header">
                        <div>
                            <h3 class="card-title">${aluno.name}</h3>
                            <p class="card-content">${aluno.email}</p>
                        </div>
                        <div class="card-actions">
                            <button class="btn btn-small btn-secondary" onclick="adminPanel.editAluno(${aluno.id})">
                                Editar
                            </button>
                            <button class="btn btn-small btn-danger" onclick="adminPanel.deleteAluno(${aluno.id})">
                                Excluir
                            </button>
                        </div>
                    </div>
                    <div class="card-content">
                        <p><strong>Matrícula:</strong> ${alunoData?.matricula || 'Não informado'}</p>
                        <p><strong>Turma:</strong> ${turma?.nome || 'Não matriculado'}</p>
                        <p><strong>Data de Matrícula:</strong> ${alunoData?.dataMatricula ? app.utils.formatDate(alunoData.dataMatricula) : 'Não informado'}</p>
                        <p><strong>Status:</strong> 
                            <span class="status-badge ${alunoData?.status === 'ativo' ? 'status-presente' : 'status-ausente'}">
                                ${alunoData?.status || 'Indefinido'}
                            </span>
                        </p>
                    </div>
                </div>
            `;
        }).join('');
    },
    
    showAlunoForm: function(aluno = null) {
        const isEdit = aluno !== null;
        const alunoData = aluno ? mockData.alunos.find(a => a.id === aluno.id) : null;
        const turmas = mockData.turmas.filter(t => t.ativa);
        
        const formContent = `
            <form class="modal-form" id="aluno-form">
                <h3>${isEdit ? 'Editar' : 'Adicionar'} Aluno</h3>
                
                <div class="form-group">
                    <label for="aluno-name">Nome Completo</label>
                    <input type="text" id="aluno-name" name="name" value="${aluno?.name || ''}" required>
                </div>
                
                <div class="form-group">
                    <label for="aluno-email">Email</label>
                    <input type="email" id="aluno-email" name="email" value="${aluno?.email || ''}" required>
                </div>
                
                <div class="form-group">
                    <label for="aluno-username">Usuário</label>
                    <input type="text" id="aluno-username" name="username" value="${aluno?.username || ''}" required>
                </div>
                
                <div class="form-group">
                    <label for="aluno-password">Senha</label>
                    <input type="password" id="aluno-password" name="password" 
                           value="${aluno?.password || ''}" ${isEdit ? '' : 'required'}>
                    ${isEdit ? '<small>Deixe em branco para manter a senha atual</small>' : ''}
                </div>
                
                <div class="form-group">
                    <label for="aluno-matricula">Matrícula</label>
                    <input type="text" id="aluno-matricula" name="matricula" 
                           value="${alunoData?.matricula || ''}" required>
                </div>
                
                <div class="form-group">
                    <label for="aluno-turma">Turma</label>
                    <select id="aluno-turma" name="turmaId" required>
                        <option value="">Selecione uma turma</option>
                        ${turmas.map(turma => `
                            <option value="${turma.id}" ${alunoData?.turmaId === turma.id ? 'selected' : ''}>
                                ${turma.nome} (${turma.codigo})
                            </option>
                        `).join('')}
                    </select>
                </div>
                
                <div class="form-group" style="display: flex; gap: 12px; margin-top: 24px;">
                    <button type="submit" class="btn btn-primary" style="flex: 1;">
                        ${isEdit ? 'Atualizar' : 'Criar'} Aluno
                    </button>
                    <button type="button" class="btn btn-secondary" onclick="app.closeModal()" style="flex: 1;">
                        Cancelar
                    </button>
                </div>
            </form>
        `;
        
        app.openModal(formContent);
        
        // Event listener para o formulário
        document.getElementById('aluno-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveAluno(aluno?.id);
        });
    },
    
    saveAluno: function(alunoId = null) {
        const form = document.getElementById('aluno-form');
        const formData = new FormData(form);
        
        const userData = {
            name: formData.get('name'),
            email: formData.get('email'),
            username: formData.get('username')
        };
        
        const password = formData.get('password');
        if (password || !alunoId) {
            userData.password = password;
        }
        
        const alunoData = {
            matricula: formData.get('matricula'),
            turmaId: parseInt(formData.get('turmaId'))
        };
        
        if (alunoId) {
            dataUtils.updateAluno(alunoId, userData, alunoData);
            app.utils.showNotification('Aluno atualizado com sucesso!');
        } else {
            dataUtils.addAluno(userData, alunoData);
            app.utils.showNotification('Aluno criado com sucesso!');
        }
        
        app.closeModal();
        this.loadAlunos();
    },
    
    editAluno: function(alunoId) {
        const aluno = dataUtils.getUserById(alunoId);
        if (aluno) {
            this.showAlunoForm(aluno);
        }
    },
    
    deleteAluno: function(alunoId) {
        const aluno = dataUtils.getUserById(alunoId);
        if (!aluno) return;
        
        app.utils.confirm(`Tem certeza que deseja excluir o aluno "${aluno.name}"?`, () => {
            dataUtils.deleteAluno(alunoId);
            app.utils.showNotification('Aluno excluído com sucesso!');
            this.loadAlunos();
        });
    }
};

// Expor adminPanel globalmente
window.adminPanel = adminPanel;
